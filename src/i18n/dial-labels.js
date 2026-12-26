// Short labels for the engraving only. The full translations remain on the
// selected branch, in the photo index and in the accessible descriptions.
const labels = {
  en: {
    花果: 'Flower\n& fruit', 甜酸: 'Sweet\n& tart', 清爽: 'Cool',
    微涩: 'Drying', 微苦: 'Bitter', 清甜: 'Delicate', 发酵: 'Ferment', 硫香: 'Sulfur', 酸甜: 'Tangy',
    辣椒: 'Chili', 罗勒: 'Basil', 花椒: 'Huajiao', 肉桂: 'Cinnamon', 绿豆蔻: 'Cardamom',
    咖啡: 'Coffee', 甘草: 'Licorice', 山楂: 'Hawthorn', 山药: 'Yam', 白蘑菇: 'Champignon',
    酵母: 'Yeast', 黑种草籽: 'Nigella', 芥菜: 'Mustard', 瑞士甜菜: 'Chard',
    空心菜: 'Kangkong',
  },
  ja: {
    清爽: '涼味', 花果: '花と\n果実', 辛麻: '辛味と\nしびれ', 木质: '木質', 青草: '青草', 草本: 'ハーブ', 花香: '花の香',
    果香: '果実香', 清甜: '淡い甘味', 酸甜: '甘酸味', 辛香: '香辛料', 硫香: '硫黄',
    木香: '木の香', 松木: '松の香', 泥土: '土の香', 坚果: 'ナッツ', 谷香: '穀物香',
    豆香: '豆の香', 发酵: '発酵香', 微涩: '渋み', 香草荚: 'バニラ', 绿豆蔻: 'カルダモン',
    微苦: 'ほろ苦', 菠菜: 'ほうれん草', 辣椒: '唐辛子', 留兰香: 'ミント',
  },
  ko: {
    青绿: '초록 향', 清爽: '청량', 花果: '꽃과\n과일', 甜酸: '새콤\n달콤', 辛麻: '매운맛', 清甜: '옅은 단맛',
    微涩: '떫은맛', 青草: '풀향', 清新: '산뜻함', 辛香: '알싸함', 温暖: '온기',
  },
}

export function dialLabel(element, source, code, full) {
  const enlarged = element.closest('.detailRings')
  let word = labels[code]?.[source] || full
  if (enlarged) {
    if (code === 'en' || code === 'ko') word = full.replace(/ (?=\S+$)/, '\n')
    if (code === 'ja' && source === '角叉菜') word = 'アイリッシュ\nモス'
  }
  // Estimate line length in em. The CSS cap is relative to each wedge,
  // independent of translation length, viewport size or zoom level.
  const length = line => [...line].reduce((em, c) => {
    if (/[doyug]/.test(c)) return em + .615
    if (/[iljItf. ’]/.test(c)) return em + .32
    if (/[mwMW&]/.test(c)) return em + .87
    if (/[A-Z]/.test(c)) return em + .72
    return em + (/[a-z-]/.test(c) ? .57 : 1)
  }, 0)
  element.style.setProperty('--advance', Math.max(...word.split('\n').map(length)).toFixed(2))
  return word
}
