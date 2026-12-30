#!/usr/bin/env python3
"""Build the JADY v2 site (AR + EN) from one template per page.

  src/v2/partials/*.html   shared blocks, included with {{> name}}
  src/v2/pages/<page>.html page template (every template here is built)
  src/v2/i18n/common.json  shared copy   {"key": {"ar": "...", "en": "..."}}
  src/v2/i18n/<page>.json  page copy (optional)

Placeholders:
  {{key}}        copy (page json first, then common)
  ⟦عربي|English⟧ inline copy, for one-off strings
  {{@page}}      link to a page in the current language
  {{lang}} {{dir}} {{other}} (same page, other language) {{self}} (this file)
Also writes the old mobile files (m-*.html) as redirects to their responsive page.
Run: python3 tools/build_v2.py   (fails on any missing key)
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "v2"

FILES = {
    "home": ("index.html", "01-home-en.html"),
    "catalog": ("02-catalog.html", "02-catalog-en.html"),
    "product": ("03-product.html", "03-product-en.html"),
    "auth": ("04-auth.html", "04-auth-en.html"),
    "questionnaire": ("05-questionnaire.html", "05-questionnaire-en.html"),
    "result": ("06-result.html", "06-result-en.html"),
    "cart": ("07-cart.html", "07-cart-en.html"),
    "checkout": ("08-checkout.html", "08-checkout-en.html"),
    "consultations": ("09-consultations.html", "09-consultations-en.html"),
    "subscription": ("10-subscription.html", "10-subscription-en.html"),
    "profile": ("11-profile.html", "11-profile-en.html"),
    "favorites": ("12-favorites.html", "12-favorites-en.html"),
    "order": ("13-order.html", "13-order-en.html"),
    "help": ("14-help.html", "14-help-en.html"),
    "loyalty": ("15-loyalty.html", "15-loyalty-en.html"),
    "coaching": ("16-coaching.html", "16-coaching-en.html"),
    "agent": ("17-agent.html", "17-agent-en.html"),
    "wellness": ("18-wellness.html", "18-wellness-en.html"),
    "admin": ("admin-01-dashboard.html", "admin-01-dashboard-en.html"),
    "admin-products": ("admin-02-products.html", "admin-02-products-en.html"),
    "admin-product-edit": ("admin-03-product-edit.html", "admin-03-product-edit-en.html"),
    "admin-orders": ("admin-04-orders.html", "admin-04-orders-en.html"),
    "admin-customers": ("admin-05-customers.html", "admin-05-customers-en.html"),
    "admin-discounts": ("admin-06-discounts.html", "admin-06-discounts-en.html"),
    "admin-subscriptions": ("admin-07-subscriptions.html", "admin-07-subscriptions-en.html"),
    "admin-ai": ("admin-08-ai.html", "admin-08-ai-en.html"),
    "admin-publish": ("admin-09-publish.html", "admin-09-publish-en.html"),
    "admin-content": ("admin-10-content.html", "admin-10-content-en.html"),
    "admin-settings": ("admin-11-settings.html", "admin-11-settings-en.html"),
    "admin-loyalty": ("admin-12-loyalty.html", "admin-12-loyalty-en.html"),
    "admin-coaching": ("admin-13-coaching.html", "admin-13-coaching-en.html"),
    "admin-agent": ("admin-14-agent.html", "admin-14-agent-en.html"),
    "admin-pharmacies": ("admin-15-pharmacies.html", "admin-15-pharmacies-en.html"),
    "admin-camera": ("admin-16-camera.html", "admin-16-camera-en.html"),
    "admin-reviews": ("admin-17-reviews.html", "admin-17-reviews-en.html"),
    "admin-wellness": ("admin-18-wellness.html", "admin-18-wellness-en.html"),
    "pharmacy": ("pharmacy-01-portal.html", "pharmacy-01-portal-en.html"),
}
LANGS = ("ar", "en")
# old mobile mock-ups -> responsive page
MOBILE = {"m-admin-12-more": "admin", "m-admin-13-loyalty": "admin-loyalty", "m-admin-14-coaching": "admin-coaching", "m-admin-15-agent": "admin-agent"}


def load(name):
    p = SRC / "i18n" / f"{name}.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def render(page, lang):
    common, own = load("common"), load(page)
    src = (SRC / "pages" / f"{page}.html").read_text(encoding="utf-8")
    for _ in range(3):
        src = re.sub(r"\{\{>\s*([\w-]+)\s*\}\}", lambda m: (SRC / "partials" / f"{m.group(1)}.html").read_text(encoding="utf-8"), src)
    i = LANGS.index(lang)
    src = re.sub(r"⟦(.*?)\|(.*?)⟧", lambda m: m.group(1 + i), src, flags=re.S)
    fixed = {"lang": lang, "dir": "rtl" if lang == "ar" else "ltr", "other": FILES[page][1 - i], "self": FILES[page][i]}
    missing = []

    def sub(m):
        k = m.group(1)
        if k.startswith("@"):
            if k[1:] not in FILES:
                missing.append(k); return m.group(0)
            return FILES[k[1:]][i]
        if k in fixed:
            return fixed[k]
        for d in (own, common):
            if k in d:
                return d[k][lang]
        missing.append(k); return m.group(0)

    out = re.sub(r"\{\{\s*([@\w.-]+)\s*\}\}", sub, src)
    if "⟦" in out or missing:
        sys.exit(f"{page}/{lang}: missing {sorted(set(missing))}" + (" (unclosed ⟦)" if "⟦" in out else ""))
    return out


def redirect(target, lang):
    return (f'<!DOCTYPE html>\n<html lang="{lang}"><head><meta charset="UTF-8">'
            f'<meta http-equiv="refresh" content="0; url={target}"><link rel="canonical" href="{target}">'
            f'<title>JADY</title></head><body><a href="{target}">JADY</a></body></html>\n')


def main():
    pages = sorted(p.stem for p in (SRC / "pages").glob("*.html"))
    for page in pages:
        for i, lang in enumerate(LANGS):
            (ROOT / FILES[page][i]).write_text(render(page, lang), encoding="utf-8")
        print(f"built {page}")
    built = set(pages)
    n = 0
    for f in sorted(ROOT.glob("m-*.html")):
        stem = f.stem; en = stem.endswith("-en"); base = stem[:-3] if en else stem
        target = MOBILE.get(base)
        if not target:
            desktop = base[2:]  # drop "m-"
            target = next((k for k, v in FILES.items() if v[0][:-5] == desktop), None)
            if desktop == "01-home":
                target = "home"
        if target in built:
            f.write_text(redirect(FILES[target][1 if en else 0], "en" if en else "ar"), encoding="utf-8"); n += 1
    print(f"mobile redirects: {n}")


if __name__ == "__main__":
    main()
