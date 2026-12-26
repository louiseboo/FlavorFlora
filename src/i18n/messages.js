import { lookup, locales } from './catalog'

// Parts in brackets belong to variables, not HTML. Keep authored names,
// record IDs, scientific notation, numbers and units intact.
const patterns = [
  [/^读(.+)详卡$/, 'Open $1', '$1 상세 보기', '$1の詳録'],
  [/^成分表 (\d+)$/, 'Composition table $1', '성분표 $1', '成分表 $1'],
  [/^(.{1,32})比(.{1,32})长$/, '$1 is longer than $2 by', '$1 · $2 길이 차이', '$1は$2より長く、差は'],
  [/^图中标注 ([\d×,、]+)$/, 'Magnifications $1', '배율 $1', '倍率 $1'],
  [/^(\d+–\d+) 页$/, 'pp. $1', '$1쪽', '$1頁'],
  [/^长 ([\d.]+) ± ([\d.]+)，宽 ([\d.]+) ± ([\d.]+)。$/, 'Length $1 ± $2, width $3 ± $4.', '길이 $1 ± $2, 너비 $3 ± $4.', '長さ $1 ± $2、幅 $3 ± $4。'],
  [/^([a-zA-Z]+) 授权$/, '$1 license', '$1 라이선스', '$1 ライセンス'],
  [/^表 ([AB]\.\d+)$/, 'Table $1', '표 $1', '表 $1'],
  [/^序 (\d+)$/, 'No. $1', '번호 $1', '番号 $1'],
  [/^(\d{4})年第(\d+)号$/, '$1 no. $2', '$1년 제$2호', '$1年第$2号'],
  [/^附件第 (\d+) 页$/, 'Annex p. $1', '첨부 $1쪽', '別紙 $1頁'],
  [/^第 (\d+) 页$/, 'p. $1', '$1쪽', '$1頁'],
  [/^在全球名录继续查“(.+)”$/, 'Look up “$1” in the index', '세계 목록에서 “$1” 검색', '世界の目録で「$1」を検索'],
  [/^柔光占 (\d+%)$/, 'Soft light $1', '부드러운 빛 $1', 'ソフト光 $1'],
  [/^第 ([\d,]+) 至 ([\d,]+) 条$/, '$1–$2', '$1–$2', '$1〜$2件目'],
  [/^([0-9-]+) 共 ([\d,]+) 条记录匹配到原图、馆藏、论文、数据集或项目说明。其余记录可在上方按核对范围筛选。$/, 'As of $1, $2 records matched an image, collection, paper, dataset or project note. Filter by verification above.', '$1 기준 $2건이 원본 이미지, 소장품, 논문, 데이터셋, 프로젝트 설명과 일치합니다. 위에서 확인 범위로 거를 수 있습니다.', '$1時点で$2件が原画像、所蔵記録、論文、データセット、プロジェクト説明に対応しました。上の確認範囲で絞り込めます。'],
  [/^收录时 (.+)$/, 'At inclusion · $1', '수록 당시 · $1', '収録時・$1'],
  [/^现行 (.+)$/, 'Current · $1', '현재 · $1', '現行・$1'],
  [/^「(.+?)」与文件列名一致。$/, '$1 matches the listed name.', '$1 항목은 공고의 등재명과 일치합니다.', '「$1」は掲載名と一致します。'],
  [/^文件把「(.+?)」列在「(.+?)」中，合计为一项。$/, '$1 is included in the single entry for $2.', '$1 명칭은 $2 항목에 포함됩니다.', '「$1」は「$2」に含まれる一項目です。'],
  [/^本站选录未以「(.+)」单独列名。$/, 'No separate entry for “$1” in this selection.', '이 자료에는 “$1” 단독 항목이 없습니다.', '本選録に「$1」の独立した項目はありません。'],
  [/^查「(.+)」原料公告$/, 'Read notice · $1', '$1 원료 공고 보기', '「$1」の原料公告を見る'],
  [/^([0-9-]+) 公开的答复（(\d+) 项）$/, 'Public response, $1 ($2 entries)', '$1 공개 답변($2건)', '$1 公表の回答（$2項目）'],
  [/^(\d{4}) 年官方说明$/, 'Official guidance, $1', '$1년 공식 해설', '$1年の公式解説'],
  [/^关联详卡「(.+?)」　(.+)。$/, 'Linked profile · $1 — $2', '연결 항목 · $1 · $2', '関連図鑑・$1・$2'],
  [/^查本站选录 (\d+) 项$/, 'Browse $1 entries', '수록 항목 $1건 보기', '収録$1件を見る'],
  [/^([\d,]+) 个地区$/, '$1 regions', '$1개 지역', '$1地域'],
  [/^(\d+) 张结构图$/, '$1 structures', '구조식 $1개', '構造図$1点'],
  [/^(\d+(?: \/ \d+)?) 份样本$/, '$1 samples', '시료 $1건', '試料 $1件'],
  [/^每 ([\d.]+) 克$/, 'Per $1 g', '$1 g당', '$1 g当たり'],
  [/^(\d+) 份样本 · 每 ([\d.]+) 克$/, '$1 samples per $2 g', '시료 $1건 · $2 g당', '試料 $1件・$2 g当たり'],
  [/^我的收藏 (\d+)$/, 'Favorites $1', '즐겨찾기 $1', 'お気に入り $1'],
  [/^按形态选图，(\d+) 幅资料图、(\d+) 幅示意图$/, 'Choose from $1 source images and $2 illustrations', '자료 사진 $1장과 그림 $2장 중 선택', '資料画像$1枚と模式図$2枚から選ぶ'],
  [/^按形态选图，(\d+) 幅资料图$/, 'Choose from $1 source images', '자료 사진 $1장 중 선택', '資料画像$1枚から選ぶ'],
  [/^(.+)，共 (\d+) 幅$/, '$1 · $2 views', '$1 · 총 $2장', '$1・全$2枚'],
  [/^(.{1,10})（(.{1,10})）$/, '$1 ($2)', '$1 ($2)', '$1（$2）'],
  [/^细看(.{1,12})$/, 'Detail · $1', '자세히 · $1', '拡大・$1'],
  [/^对照(.+)示意图$/, 'Compare the $1 illustration', '$1 그림 비교', '$1の図を比較'],
  [/^再看 (\d+) 条$/, 'Show $1 more', '$1건 더 보기', 'さらに$1件を見る'],
  [/^(\d+) 个上级$/, '$1 broader', '상위 $1개', '上位$1件'],
  [/^(\d+) 个下级$/, '$1 narrower', '하위 $1개', '下位$1件'],
  [/^(\d+) 份标本$/, '$1 specimens', '표본 $1점', '標本$1点'],
  [/^(\d+) 组$/, '$1 groups', '$1그룹', '$1組'],
  [/^长 ([\d.]+) mm$/, 'Length $1 mm', '길이 $1 mm', '長さ $1 mm'],
  [/^宽 ([\d.]+) mm$/, 'Width $1 mm', '너비 $1 mm', '幅 $1 mm'],
  [/^(\d{4}) 年$/, '$1', '$1년', '$1年'],
  [/^(\d{4}) 年文件$/, '$1 notice', '$1년 문서', '$1年文書'],
  [/^(\d{4}) 年第 (\d+) 号公告$/, '$1 notice no. $2', '$1년 제$2호 공고', '$1年第$2号公告'],
  [/^核对至 ([0-9-]+)$/, 'Checked through $1', '확인일 $1', '確認日 $1'],
  [/^下载本站选录 (\d+) 项$/, 'Download $1 entries', '수록 항목 $1건 받기', '収録$1件を取得'],
  [/^核对「(.+)」$/, 'Check $1', '$1 확인', '$1を確認'],
  [/^按部位看成分$/, 'Compounds by part', '부위별 성분', '部位別の成分'],
  [/^同时按 “(.+)” 检索$/, 'Also searching “$1”', '“$1”도 검색', '「$1」でも検索'],
  [/^答对 (\d+) 题$/, '$1 correct', '$1개 정답', '$1 問正解'],
  [/^选择(.+)进行对比$/, 'Compare $1', '비교할 재료로 $1 선택', '比較に$1を選択'],
  [/^看(.+)图鉴$/, 'View $1', '$1 도감 보기', '$1の図鑑を見る'],
  [/^(.+)的图版顺序$/, 'Plate sequence for $1', '$1 도판 순서', '$1の図版の順番'],
  [/^全部 (\d+) 幅图版$/, 'All $1 plates', '전체 도판 $1장', '全 $1 枚の図版'],
  [/^(.+)二维结构式$/, '$1 · 2D structure', '$1 구조식', '$1の二次元構造式'],
  [/^([\d,]+) 个分子$/, '$1 molecules', '분자 $1개', '分子 $1 種'],
  [/^风味轮探索(.+)$/, 'Explore $1 on the wheel', '풍미 휠에서 $1 보기', '風味の輪で$1を見る'],
  [/^厨房里的(.+)$/, 'In the kitchen · $1', '요리에 쓰는 부위 · $1', '台所で使う部分・$1'],
  [/^也叫 (.+)$/, 'Also known as $1', '다른 이름 · $1', '別名・$1'],
  [/^([^。，“”]{1,36})和([^。，“”]{1,36})同属([^。，“”]{1,36})。$/, '$1 and $2 belong to the same family ($3).', '$1 · $2 모두 $3 식물입니다.', '$1と$2はどちらも$3です。'],
  [/^(.+?)和(.+?)来自不同的科。$/, '$1 and $2 come from different plant families.', '$1 · $2의 과가 서로 다릅니다.', '$1と$2は異なる科の植物です。'],
  [/^(.+?)和(.+?)的原料来源不同。$/, '$1 and $2 have different origins.', '$1 · $2의 기원이 다릅니다.', '$1と$2の原料の由来は異なります。'],
  [/^共同风味是(.+)。$/, 'Shared notes · $1.', '공통 풍미 · $1.', '共通の風味は$1です。'],
  [/^都能与(.+)搭配。$/, 'Both pair well with $1.', '둘 다 $1에 잘 어울립니다.', 'どちらも$1とよく合います。'],
  [/^检索(.+)$/, 'Search $1', '$1 검색', '$1を検索'],
  [/^正在整理 (.+) …$/, 'Loading $1…', '$1 불러오는 중…', '$1を読み込み中…'],
  [/^([\d,]+) 条植物分类记录$/, '$1 plant records', '식물 분류 기록 $1건', '植物分類 $1件'],
  [/^([\d,]+) 条成分样本$/, '$1 nutrient samples', '성분 시료 $1건', '成分試料 $1件'],
  [/^全库 ([\d,]+) 条记录，另有 ([\d,]+) 张图文详卡。$/, '$1 records and $2 illustrated profiles.', '전체 기록 $1건과 그림이 있는 상세 항목 $2개.', '収録記録 $1 件、写真付きの詳細 $2 件。'],
  [/^其中 ([\d,]+) 份成分样本可在 ([\d,]+) 张卡里按地区、部位和做法对照。$/, 'Compare $1 samples across $2 profiles by region, part and preparation.', '지역, 부위, 조리법에 따라 $2개 항목에서 성분 시료 $1건을 비교할 수 있습니다.', '$2 件の詳細で、成分試料 $1 件を地域・部位・調理法から比較できます。'],
  [/^浏览 (\d+) 个资料库$/, 'Explore $1 collections', '자료 $1종 보기', '$1 の資料集を見る'],
  [/^([\d,]+) 条记录$/, '$1 records', '$1건', '$1件'],
  [/^(.+)　查看署名$/, '$1 · Show credits', '$1 · 출처 보기', '$1・出典を見る'],
  [/^共 ([\d,]+) 条$/, '$1 records', '총 $1건', '全 $1 件'],
  [/^“(.+)”$/, '“$1”', '“$1”', '「$1」'],
  [/^· (.*)$/, '· $1', '· $1', '· $1'],
  [/^(.+)，按图像形态浏览$/, 'Browse by form · $1', '형태별 보기 · $1', '形態から探す・$1'],
  [/^原图，放大查看(.+)$/, 'Enlarge the original · $1', '원본 확대 · $1', '原画像を拡大・$1'],
  [/^食药物质选录 ([\d,]+) 项$/, '$1 dual-use entries in China', '중국 식약물질 $1건', '中国の食薬物質 $1件'],
  [/^核对 (\d+) 项与公告$/, 'Check $1 entries and notices', '$1건 및 공고 보기', '$1件の項目と公告を見る'],
  [/^按中位数折算，约为 (.+) 倍$/, 'Median mass ratio ≈ $1', '중앙값 기준 약 $1배', '中央値で約 $1 倍'],
  [/^每千粒 (.+) g$/, '1,000 seeds · $1 g', '천 알 무게 $1 g', '千粒重 $1 g'],
  [/^([\d,]+) 条，范围 (.+)$/, '$1 records, range $2', '기록 $1건, 범위 $2', '$1件、範囲 $2'],
  [/^1 粒$/, '1 seed', '1알', '1粒'],
  [/^第 (\d+) \/ (\d+) 题$/, 'Question $1 of $2', '$1 / $2 문제', '第 $1 問 ／ $2 問'],
  [/^答案是(.+)。$/, 'Answer · $1', '정답 · $1', '正解は「$1」です。'],
  [/^认出了 (\d+) \/ (\d+) 种食材$/, 'You identified $1 of $2', '$2개 중 $1개를 맞혔어요', '$2 問中 $1 問正解'],
  [/^本机最佳 (\d+) \/ 5$/, 'Personal best $1 / 5', '최고 기록 $1 / 5', '最高記録 $1 / 5'],
  [/^(.+)的一生$/, 'Life cycle', '한살이', '一生を見る'],
  [/^从(.+)看起$/, 'Start with $1', '$1부터 보기', '$1から見る'],
  [/^正在翻开(.+)的图版…$/, 'Opening $1…', '$1 도판 여는 중…', '$1の図版を開いています…'],
  [/^查看(.+)$/, 'View $1', '$1 보기', '$1を見る'],
  [/^放大(?:查看)?(.+)$/, 'Enlarge $1', '$1 확대', '$1を拡大'],
  [/^取消收藏(.+)$/, 'Saved · Remove $1 from favorites', '저장됨 · $1 저장 해제', '保存済み・$1の保存を解除'],
  [/^收藏(.+)$/, 'Save $1', '$1 저장', '$1を保存'],
  [/^(.+)示意图$/, '$1 illustration', '$1 모식도', '$1の模式図'],
  [/^看(.+)的图鉴与署名$/, 'Open $1 and credits', '$1 도감과 출처 보기', '$1の図鑑と出典を見る'],
  [/^(.+)图鉴$/, '$1 profile', '$1 도감', '$1の図鑑'],
  [/^(\d[\d,]*) 张$/, '$1 plates', '$1종', '$1点'],
  [/^(\d[\d,]*) (?:幅图版|幅|张图)$/, '$1 plates', '$1장', '$1枚'],
  [/^(\d[\d,]*) (?:条|项|条记录)$/, '$1 entries', '$1건', '$1件'],
  [/^(\d[\d,]*) (?:种|个)$/, '$1', '$1종', '$1種'],
  [/^(\d[\d,]*) 粒$/, '$1 seeds', '$1알', '$1粒'],
  [/^相差约 (.+)$/, 'Difference ≈ $1', '약 $1 차이', '差は約 $1'],
  [/^图版 (\d+)$/, 'Plate $1', '도판 $1', '図版 $1'],
  [/^各地对照 (\d+)$/, '$1 regional records', '지역별 비교 $1건', '地域別の比較 $1件'],
  [/^加载更多\s*(.+)$/, 'Load more   $1', '더 보기   $1', 'もっと見る　$1'],
  [/^(.+)的图鉴$/, '$1 profile', '$1 도감', '$1の図鑑'],
  [/^(.+)，共$/, '$1,', '$1, 총', '$1、全'],
  [/^(.+)，(从.+看起|生长与取用|图版对照|菌藻形态|原料与制品)，(\d+ 幅)$/, '$1 · $2 · $3', '$1 · $2 · $3', '$1・$2・$3'],
  [/^食材特写\s+(Nº .+)$/, 'Field notes　$1', '식재료 이야기　$1', '食材の物語　$1'],
  [/^(.+)\s+摄影 (.+)$/, '$1　Photo by $2', '$1　사진 $2', '$1　撮影 $2'],
  [/^(\d+)\s+(.+)$/, '$1 $2', '$1 $2', '$1 $2'],
  [/^查(.+)原始记录$/, '$1 sources', '$1 원자료', '$1の原資料'],
]

function message(value, code, depth = 0) {
  const s = value.trim()
  if (!s || depth > 6 || !/[\u3400-\u9fff]/.test(s)) return s
  const exact = lookup(s, code)
  if (exact) return exact
  const nested = (part) => message(part, code, depth + 1)
  if (/[。！？，]$/.test(s) && lookup(s.slice(0, -1), code)) {
    const result = lookup(s.slice(0, -1), code)
    return /[。！？，.!?]$/.test(result) ? result : result + (code === 'ja' ? s.slice(-1) : s.endsWith('？') ? '?' : '.')
  }
  // The taxonomy index often pairs a Chinese family name with its Latin
  // equivalent. Use the scientific name once when there is no distinct label.
  const family = /^([^ ·]+科) · ([A-Z][A-Za-z]+aceae)$/.exec(s)
  if (family) {
    const title = lookup(family[1], code)
    return !title || title === family[2] ? family[2] : title + ' · ' + family[2]
  }
  // The comparison text is followed by live numeric values in separate nodes.
  const comparison = /^(按同一毫米尺读图。|两粒已分别放大，此时只看表面。|两份已分别放大，此时只看形状比例。)(.+)$/.exec(s)
  if (comparison) return nested(comparison[1]) + (code === 'ja' ? '' : ' ') + nested(comparison[2])
  if (/^[^。 ，比]{1,24}·[^。 ，比]{1,14}$/.test(s)) {
    const fields = s.split('·')
    if (fields.every(part => lookup(part, code))) return fields.map(nested).join(' · ')
  }
  if (s.includes('。 ')) {
    const fields = s.split(/(?<=。) +/)
    if (fields.length > 1) return fields.map(nested).join(code === 'ja' ? '' : ' ')
  }
  if (s.includes('。') && s.indexOf('。') < s.length - 1) {
    const parts = s.split(/(?<=。)\s*/).filter(Boolean)
    if (parts.length > 1 && parts.every(part => lookup(part, code) || /共同风味是|都能与|同属|来自不同的科|原料来源不同|与文件列名一致|单独列名|合计为一项/.test(part))) {
      return parts.map(nested).join(code === 'ja' ? '' : ' ')
    }
  }
  if (s.includes('与')) {
    const pair = s.split('与')
    if (pair.length === 2 && pair.every(part => lookup(part, code))) return pair.map(nested).join(code === 'ja' ? 'と' : ' & ')
  }
  for (const separator of [' · ', ' × ', ' / ', ' ／ ', '　/　', '　·　']) {
    if (s.includes(separator) && !(separator === ' / ' && /\d \/ \d/.test(s))) {
      const fields = s.split(separator)
      return fields.map(nested).filter((term, i, all) => i === 0 || term !== all[i - 1] || fields[i] === fields[i - 1]).join(separator)
    }
  }
  for (const row of patterns) {
    const matched = row[0].exec(s)
    if (!matched) continue
    return row[locales.indexOf(code)].replace(/\$(\d)/g, (_, i) => nested(matched[i]))
  }
  if (/^[^。，；：！？]{1,60}$/.test(s) && s.includes('、')) {
    const parts = s.split('、')
    if (parts.every(p => lookup(p, code) || !/[\u3400-\u9fff]/.test(p))) return parts.map(nested).join(code === 'ja' ? '、' : ', ')
  }
  return s
}
export function translate(value, code) {
  const source = value.trim()
  const result = message(source, code)
  return result === source ? value : value.replace(source, () => result)
}

export function growthHabit(value, code) {
  if (code === 'zh') return value
  // The source flora joins habit terms with spaces and occasionally leaves
  // English modifiers intact. Keep unknown modifiers with their source word.
  const modifiers = { small: ['small', '작은', '小型の'], fern: ['fern', '양치식물', 'シダ'],
    hemiparasitic: ['hemiparasitic', '반기생', '半寄生'], woody: ['woody', '목본성', '木質の'] }
  return value.split(/([ ,]+)/).map((token) => {
    const key = token === '草本' ? '草本（生活型）' : token
    const word = lookup(key, code) || (Object.hasOwn(modifiers, token) && modifiers[token][locales.indexOf(code)-1]) || token
    return code === 'en' ? word.toLowerCase() : word
  }).join('')
}
