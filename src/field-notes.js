// Reading links explain the observation or process. Authorship and licensing
// of the actual plate remain bound to its own image ID in plateCredits.json.
export const fieldNotes = {
  C79: [
    ['S&B · Coriander seed', 'https://www.sbfoods.co.jp/sbsoken/jiten/search/detail/00022.html'],
    ['Gernot Katzer · Coriander', 'https://gernot-katzers-spice-pages.com/engl/Cori_sat.html'],
    ['FoodPrint · Cilantro', 'https://foodprint.org/real-food/cilantro/'],
    ['MOA · Coriandrum sativum', 'https://kmweb.moa.gov.tw/theme_data.php?id=94&theme=city_farming'],
  ],
  C77: [['Gernot Katzer · Lemon', 'https://gernot-katzers-spice-pages.com/engl/Citr_lim.html']],
  C73: [
    ['S&B · Red pepper', 'https://www.sbfoods.co.jp/sbsoken/jiten/search/detail/00036.html'],
    [
      'Iowa State University · Capsaicin',
      'https://yardandgarden.extension.iastate.edu/how-to/growing-peppers-home-garden',
    ],
  ],
  C85: [
    ['Gernot Katzer · Cardamom', 'https://gernot-katzers-spice-pages.com/engl/Elet_car.html'],
    ['NC State · Elettaria cardamomum', 'https://plants.ces.ncsu.edu/plants/elettaria-cardamomum/'],
  ],
  C91: [['Gernot Katzer · Nutmeg & mace', 'https://gernot-katzers-spice-pages.com/engl/Myri_fra.html']],
  K195: [
    ['University of Illinois · Achenes', 'https://www.life.illinois.edu/help/digitalflowers/Fruits/50.htm'],
    ['NC State · Fragaria × ananassa', 'https://plants.ces.ncsu.edu/plants/fragaria-x-ananassa/'],
  ],
  C104: [
    ['Kew · Cacao', 'https://www.kew.org/read-and-watch/kew-gardens-cacao-how-to-make-chocolate'],
    [
      'F_A · Natural & Dutch cocoa',
      'https://commons.wikimedia.org/wiki/File:Dutch_process_and_natural_cocoa.jpg',
    ],
  ],
  C78: [['NC State · Coffea arabica', 'https://plants.ces.ncsu.edu/plants/coffea-arabica/']],
  C80: [['Gernot Katzer · Saffron', 'https://gernot-katzers-spice-pages.com/engl/Croc_sat.html']],
  C72: [
    ['Japan Tea Association · Black tea', 'https://www.tea-a.gr.jp/knowledge/tea_production/'],
    ['MAFF · Matcha', 'https://www.maff.go.jp/j/heya/sodan/1404/01.html'],
  ],
  C93: [['Gernot Katzer · Basil', 'https://gernot-katzers-spice-pages.com/engl/Ocim_bas.html']],
  C95: [['Gernot Katzer · Perilla', 'https://gernot-katzers-spice-pages.com/engl/Peri_fru.html']],
  C70: [['Gernot Katzer · Dill', 'https://gernot-katzers-spice-pages.com/engl/Anet_gra.html']],
  K221: [['NC State · Brassica rapa', 'https://plants.ces.ncsu.edu/plants/brassica-rapa-chinensis-group/']],
  K233: [
    ['Cornell · Aunt Ruby’s German Green', 'https://www.vegvariety.cce.cornell.edu/variety?variety_id=1666'],
    [
      'SaatPilot · Cultivar record',
      'https://commons.wikimedia.org/wiki/File:Solanum_lycopersicum_%27Aunt_Ruby%27s_German_Green%27_(tomato)_(SaatPilot).jpg',
    ],
  ],
  P67: [['NC State · Cucurbita moschata', 'https://plants.ces.ncsu.edu/plants/cucurbita-moschata/']],
  C87: [
    [
      'North Dakota State University · Edamame',
      'https://www.ag.ndsu.edu/news/columns/prairie-fare/prairie-fare-have-you-ever-eaten-edamame',
    ],
  ],
  C109: [['Gernot Katzer · Ginger', 'https://gernot-katzers-spice-pages.com/engl/Zing_off.html']],
  C82: [['S&B · Turmeric', 'https://www.sbfoods.co.jp/sbsoken/jiten/search/detail/00031.html']],
  C103: [['Gernot Katzer · Cloves', 'https://gernot-katzers-spice-pages.com/engl/Syzy_aro.html']],
  C35: [['Fujian · Jasmine tea', 'https://wlt.fujian.gov.cn/hdjl/wdxd/202508/t20250819_6993372.htm']],
  C69: [
    [
      'UW–Madison · Garlic chives',
      'https://hort.extension.wisc.edu/articles/garlic-chives-allium-tuberosum/',
    ],
  ],
  G148: [
    [
      'Alabama Extension · Shiitake',
      'https://www.aces.edu/blog/topics/fruits-vegetables-urban/shiitake-mushroom-gardening/',
    ],
  ],
  M35: [['FAO · Kelp', 'https://www.fao.org/4/ab724e/AB724E01.htm']],
  C90: [['NC State · Mentha spicata', 'https://plants.ces.ncsu.edu/plants/mentha-spicata/']],
  C88: [['Gernot Katzer · Star anise', 'https://gernot-katzers-spice-pages.com/engl/Illi_ver.html']],
  C99: [
    ['S&B · Black pepper', 'https://www.sbfoods.co.jp/sbsoken/jiten/search/detail/00016.html'],
    ['S&B · White pepper', 'https://www.sbfoods.co.jp/sbsoken/jiten/search/detail/00017.html'],
  ],
  C71: [['Gernot Katzer · Celery', 'https://gernot-katzers-spice-pages.com/engl/Apiu_gra.html']],
  C108: [['YuPu · Sichuan pepper & chilli', 'https://mendiet.cn/xiangliao/jiaoma']],
}

// Only link a particular form to an illustrative molecule. A kitchen name
// alone would, for example, surface ripe-fruit linalool on a leaf plate.
export const fieldMolecules = {
  C79: { seed: 6549, whole: 6549, powder: 6549 },
  C77: { fruit: 311, fresh: 22311, prep: 22311 },
  C73: { fruit: 1548943, fresh: 1548943, dry: 1548943, powder: 1548943 },
  C85: { seed: 2758, dry: 2758, powder: 2758 },
  C91: { powder: 6654 },
  K195: { fruit: 19309, fresh: 19309 },
  C104: { powder: 31252 },
  C78: { seed: 2519, prep: 31252, powder: 2519 },
  C80: { dry: 61041 },
  C72: { leaf: 2519, fresh: 2519, dry: 2519, powder: 2519 },
  C93: { plant: 6549, fresh: 6549, dry: 3314 },
  C95: { leaf: 16441, fresh: 16441 },
  C70: { seed: 16724, fruit: 22311, whole: 16724 },
  K233: { fresh: 446925, cut: 33032 },
  P67: { fresh: 5280489 },
  C87: { fresh: 6184, powder: 6184 },
  C109: { fresh: 442793, dry: 5281794, powder: 5281794 },
  C82: { fresh: 969516, powder: 969516 },
  C103: { fresh: 3314, dry: 3314, powder: 3314 },
  G148: { fresh: 33032, dry: 135398631 },
  M35: { dry: 33032, prep: 33032 },
  C90: { plant: 439570, fresh: 439570 },
  C88: { dry: 637563, powder: 637563 },
  C99: { dry: 638024, whole: 638024, powder: 638024 },
  C108: { dry: 10084135, powder: 10084135 },
}
