import { herbs } from './data'

export const topics = {
  spice: '香辛料',
  fruit: '水果',
  vegetable: '蔬菜',
  grain: '谷物',
  protein: '蛋白来源',
  ingredients: '食品辅料',
  med: '药食同源',
}

export const topicFor = {
  香辛料: 'spice',
  香草: 'spice',
  蔬菜: 'vegetable',
  水果: 'fruit',
  谷豆: 'grain',
  菌藻: 'vegetable',
  动物食材: 'protein',
  辅料: 'ingredients',
  药食同源: 'med',
}

export function topicLinks(current = '') {
  return `<nav class="topicLinks" aria-label="按食材主题查名录">
    <a class="topicIndex" data-act="go:pantry" href="#pantry">总索引</a>
    ${Object.entries(topics)
      .map(
        ([id, title]) => `<a
       href="#${id === 'med' ? 'atlas/med' : 'pantry/' + id}" data-act="topic:${id}"
       ${id === current ? 'aria-current="page"' : ''}>${title}${id === 'med' ? ' <small>' + herbs.length + '</small>' : ''}</a>`,
      )
      .join('')}
  </nav>`
}
