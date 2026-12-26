/* 3D product models for the live viewer and the image renders.
   Packs are neutral samples: product type only, no third-party brand marks, until brand approvals arrive.
   ids match catalog-data.js. */
export const PROD = {
1:{b:"Sample",n:"Baume",sub:"Moisturising balm",sz:"40 ml",ty:"tube",g:"#F8F3EB",c:"#ECD5B8",lb:"#795D4F"},
2:{b:"Sample",n:"Cleanser",sub:"Hydrating cleanser",sz:"200 ml",ty:"pump",g:"#F6EFE5",c:"#C59061",lb:"#795D4F"},
3:{b:"Sample",n:"Sunscreen",sub:"Fluid SPF50+",sz:"50 ml",ty:"tube",g:"#FBF6EF",c:"#C59061",lb:"#A06A3C"},
4:{b:"Sample",n:"Serum",sub:"Dark spot serum",sz:"30 ml",ty:"drop",g:"#F4F1EC",liq:"#F4EEE1",att:"#ffffff",c:"#2B1F19",capBlack:1,lb:"#6B4A2E"},
5:{b:"Sample",n:"Booster",sub:"Hydrating booster",sz:"50 ml",ty:"drop",g:"#EEF2F3",liq:"#EDF3F5",att:"#ffffff",c:"#2B1F19",capBlack:1,lb:"#5E463B"},
6:{b:"Sample",n:"Cream",sub:"Protective cream",sz:"40 ml",ty:"tube",g:"#F5F3EF",c:"#F2EFEA",lb:"#7F6552"},
7:{b:"Sample",n:"Cream",sub:"Moisturising cream",sz:"340 g",ty:"jar",g:"#F8F4ED",c:"#795D4F",lb:"#795D4F"},
8:{b:"Sample",n:"Water",sub:"Micellar water",sz:"250 ml",ty:"bottle",clear:1,g:"#F7ECEA",liq:"#F5E4DE",att:"#EFD3C8",c:"#D9B7A8",lb:"#8A5A4A"},
9:{b:"Sample",n:"Serum",sub:"Clarifying serum",sz:"30 ml",ty:"drop",g:"#F2F5F0",liq:"#F1F5EE",att:"#ffffff",c:"#2B1F19",capBlack:1,lb:"#5B6A55"},
10:{b:"Sample",n:"Cleanser",sub:"Foaming cleanser",sz:"236 ml",ty:"pump",g:"#F3EDE6",c:"#795D4F",lb:"#795D4F"},
11:{b:"Sample",n:"Serum",sub:"Hyaluronic serum",sz:"30 ml",ty:"drop",g:"#F3F1EB",liq:"#F2EEE5",att:"#ffffff",c:"#2B1F19",capBlack:1,lb:"#5E463B"},
12:{b:"Sample",n:"Serum",sub:"Retinol serum",sz:"30 ml",ty:"drop",g:"#C8894A",att:"#8A4E1A",ad:.9,liq:"#E8BD80",c:"#2B1F19",capBlack:1,lb:"#6B4A2E"},
13:{b:"Sample",n:"Oil",sub:"Multi-purpose dry oil",sz:"100 ml",ty:"spray",g:"#F6E9C4",att:"#D9A440",ad:.8,liq:"#E2B356",metalCap:"#C59061",lb:"#8A5A2E"},
14:{b:"Sample",n:"Shampoo",sub:"Flaky scalp",sz:"200 ml",ty:"pump",g:"#F2EAE0",c:"#4A362C",lb:"#4A362C"},
15:{b:"Sample",n:"Shampoo",sub:"Hydrating shampoo",sz:"250 ml",ty:"pump",g:"#E4DCE4",c:"#CFC2CF",lb:"#6A566A"},
16:{b:"Sample",n:"Oil",sub:"Beautifying hair oil",sz:"100 ml",ty:"drop",g:"#EDC879",att:"#C98A20",ad:.7,liq:"#E0A23A",metalCap:"#C59061",lb:"#6A4A1A"},
17:{b:"Sample",n:"Baume",sub:"Body balm",sz:"500 ml",ty:"pump",g:"#F6EFE5",c:"#ECD5B8",lb:"#795D4F"},
18:{b:"Sample",n:"Mist",sub:"Soothing water",sz:"150 ml",ty:"spray",g:"#F1EEE8",lb:"#7F6552"},
serum:{id:'serum',b:"Sample",n:"Serum",sub:"The hydration ritual",sz:"30 ml",ty:"drop",g:"#C98A47",att:"#7A4415",ad:.9,liq:"#E5B06C",metalCap:"#C59061",lb:"#795D4F",paper:"#FBF6EF"},
creme:{id:'creme',b:"Sample",n:"Cream",sub:"Barrier cream",sz:"50 ml",ty:"jar",g:"#F2EDE3",c:"#C59061",metalLid:1,metalCap:"#C59061",lb:"#795D4F"},
};
Object.keys(PROD).forEach(k=>{if(!PROD[k].id)PROD[k].id=+k});
