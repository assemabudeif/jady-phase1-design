#!/usr/bin/env python3
"""Build the JADY v2 pilot pages (AR + EN) from one template per page.

  src/v2/partials/*.html   shared blocks, included with {{> name}}
  src/v2/pages/<page>.html page template
  src/v2/i18n/common.json  shared copy   {"key": {"ar": "...", "en": "..."}}
  src/v2/i18n/<page>.json  page copy

Placeholders: {{key}} copy (page first, then common), {{@page}} link to a page in the
current language, {{lang}} {{dir}} {{other}} (same page in the other language),
{{self}} (this file). Run: python3 tools/build_v2.py   (fails on any missing key)
"""
import json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "v2"

# page id -> output file per language; links to pages outside the pilot still resolve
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
    "help": ("14-help.html", "14-help-en.html"),
    "loyalty": ("15-loyalty.html", "15-loyalty-en.html"),
    "coaching": ("16-coaching.html", "16-coaching-en.html"),
    "agent": ("17-agent.html", "17-agent-en.html"),
    "admin": ("admin-01-dashboard.html", "admin-01-dashboard-en.html"),
    "admin-products": ("admin-02-products.html", "admin-02-products-en.html"),
    "admin-orders": ("admin-04-orders.html", "admin-04-orders-en.html"),
    "admin-customers": ("admin-05-customers.html", "admin-05-customers-en.html"),
    "admin-ai": ("admin-08-ai.html", "admin-08-ai-en.html"),
    "admin-publish": ("admin-09-publish.html", "admin-09-publish-en.html"),
    "admin-settings": ("admin-11-settings.html", "admin-11-settings-en.html"),
}
PILOT = ["home", "product", "auth", "questionnaire", "result", "checkout", "admin"]
LANGS = ("ar", "en")


def load(name):
    p = SRC / "i18n" / f"{name}.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def render(page, lang):
    common, own = load("common"), load(page)
    src = (SRC / "pages" / f"{page}.html").read_text(encoding="utf-8")
    for _ in range(3):  # partials may include partials
        src = re.sub(r"\{\{>\s*([\w-]+)\s*\}\}", lambda m: (SRC / "partials" / f"{m.group(1)}.html").read_text(encoding="utf-8"), src)
    i = LANGS.index(lang)
    fixed = {"lang": lang, "dir": "rtl" if lang == "ar" else "ltr",
             "other": FILES[page][1 - i], "self": FILES[page][i]}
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
    if missing:
        sys.exit(f"{page}/{lang}: missing {sorted(set(missing))}")
    return out


def main():
    for page in PILOT:
        if not (SRC / "pages" / f"{page}.html").exists():
            print(f"skip {page} (no template yet)"); continue
        for i, lang in enumerate(LANGS):
            out = ROOT / FILES[page][i]
            out.write_text(render(page, lang), encoding="utf-8")
            print(f"wrote {out.name}")


if __name__ == "__main__":
    main()
