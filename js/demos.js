/* Демо-заведения для галереи макетов: каждый шаблон показан на своём типе заведения. */
(function (root) {
  const D = {
    espresso: { name: 'Kafe Ruta', tagline: { en: 'Slow coffee and morning bakes' }, hours: 'Mon–Sat 8:00–18:00', texts: { en:
`## Coffee
Espresso | double shot, house blend | 2,60 | top
Flat white | oat or whole milk | 3,80
Filter of the week | ask for the origin | 3,40 | new
## Breakfast
Shakshuka | eggs, tomato, feta, sourdough | 9,50 | veg
Granola bowl | yoghurt, berries, honey | 7,20 | veg
## Cakes
Basque cheesecake | burnt top, soft middle | 4,90
Carrot cake | walnut, cream cheese | 4,50 | veg` } },
    sumi: { name: 'Sumi Ramen', tagline: { en: 'Broth simmered for 18 hours' }, hours: 'Tue–Sun 12:00–22:00', texts: { en:
`## Ramen
1. Tonkotsu | pork broth, chashu, egg | 14,50 | top
2. Spicy miso | miso, chili oil, corn | 14,00 | hot
3. Shoyu veg | soy broth, tofu, greens | 13,00 | vegan
## Rolls
11. Sake maki | salmon, rice, nori | 6,50
12. Kappa maki | cucumber | 4,80 | veg
13. Dragon roll | eel, avocado, tare | 12,90 | new
## Drinks
Ramune | Japanese lemonade | 3,90
Matcha | ceremonial grade | 4,20` } },
    smash: { name: 'Big Smash', tagline: { en: 'Smashed patties, potato buns' }, hours: 'Daily 11:30–23:00', texts: { en:
`## Burgers
Classic smash | two patties, cheese, pickles | 10,90 | top
Hot honey | crispy chicken, hot honey | 11,50 | hot
Shroom | portobello, swiss, truffle mayo | 10,50 | veg
## Sides
Fries | sea salt | 3,90 | vegan
Cheese fries | cheddar sauce, jalapeño | 5,50 | hot
## Shakes
Vanilla | Madagascar vanilla | 5,20
Salted caramel | caramel, sea salt | 5,50 | new` } },
    maison: { name: 'Maison Verde', tagline: { en: 'Seasonal tasting menu' }, hours: 'Wed–Sat from 18:30', texts: { en:
`## To start
Oyster | green apple, shallot | 4,50
Beetroot | goat cheese, hazelnut | 14,00 | veg
## Main
Turbot | beurre blanc, leek | 38,00 | top
Lamb | aubergine, jus | 36,00
Celeriac | black truffle, brown butter | 28,00 | veg
## Dessert
Chocolate | sea buckthorn, sorrel | 14,00
Cheese | three from the cave | 16,00` } },
    tonic: { name: 'Tonic Bar', tagline: { en: 'Cocktails until late' }, hours: 'Thu–Sat 19:00–03:00', texts: { en:
`## Signatures
Green hour | gin, basil, lime | 11,00 | top
Smoke & honey | mezcal, honey, lemon | 12,00 | new
Garden spritz | aperitivo, rhubarb, soda | 10,00
## Classics
Negroni | gin, campari, vermouth | 10,50
Old fashioned | bourbon, bitters | 11,00
## No alcohol
Cucumber fizz | cucumber, mint, tonic | 6,50 | vegan
Ginger beer | house brewed | 5,00 | vegan` } },
    crumb: { name: 'Crumb', tagline: { en: 'Baked here before sunrise' }, hours: 'Daily 7:00–15:00', texts: { en:
`## Bread
Country sourdough | 36 hour ferment | 6,20 | top
Rye seed loaf | sunflower, flax | 5,80 | vegan
## Pastry
Croissant | French butter | 2,90 | veg
Cardamom bun | knotted, sugar crust | 3,40 | new
Pain au chocolat | dark chocolate | 3,20 | veg
## Coffee
Cappuccino | | 3,40
Hot chocolate | 70% cocoa | 3,80` } }
  };
  const base = D.espresso;
  D.classic = { ...D.maison, name: 'Trattoria Nonna', tagline: { en: 'Family recipes since 1987' } };
  D.night = { ...D.tonic, name: 'Nocturne' }; D.garden = { ...D.crumb, name: 'Green Bowl' }; D.sea = { ...D.sumi, name: 'Harbour Fish' };
  function demoProject(theme) {
    const d = D[theme] || base;
    return { name: d.name, tagline: d.tagline, hours: d.hours, address: 'Old Town', langs: ['en'], primary: 'en', theme, texts: d.texts, currency: '€', whatsapp: '0000000000' };
  }
  root.QRDemos = { demoProject };
})(window);
