// Japanese Standard Tables of Food Composition, chapter 3. Keep the
// denominator with each record, even when a translated label is identical.
const extract = new Set(['J15118', 'J15119', 'J15120'])
export const isExtract = id => extract.has(id)
export const gumNote = '日本口香糖按每 100 克咀嚼溶出物计，不能用整片或整粒的重量直接换算。'

// MEXT pp.522–524 (PDF pp.346–348). Frozen entries in this section
// refer to the product *before* frying. Do not infer this from "frozen"
// elsewhere. Other market entries require their own explicit evidence.
const measures = new Map()
function register(ids, label, note) {
  for (const id of ids.split(' ')) measures.set(id, { label, note })
}
register('J18004', '干汤粉', '按冲调前的干汤粉称重。原表举例为稀释到约十倍，具体比例看包装。')
register('R8100201 R8100101', '冲调包', '只计冲调前的包装内容物，不含后来加入的水。')
register('J18005', '成品汤', '量取已调好的汤，包含汤里的水分。')
register('J18006 J18007 J18008 J18009 J18010 J18016', '油炸前', '本条是冷冻裹衣制品下锅前的重量，炸好后失水和吸油都会改变每百克数值。')
register('J18018 J18019 J18020 J18021 J18022 J18043 J18044 J18055 169024 169846 169838 172037', '油炸后', '按炸好的可食部分称重，不含照片里另配的米饭、沙拉和蘸汁。')
register('J18030 J18031', '浇头', '只计饭上的浇头，不含米饭。')
register('J18001 J18040 J18041', '咖喱', '肉和蔬菜算在咖喱里，米饭另计。')

// The sample descriptions in the Taiwanese table specify the state in
// the lab, which can be different from the food shown at the table.
register('R0700101','未炸肉圆','称的是未炸半成品，不带外淋的酱。')
register('R0700201','清蒸肉圆','配料包括猪肉和虾仁，蒸制的版本。')
register('R1300101 R1300201 R1300301 R1300401 R1300501 R1300601 171942','米饮','按可饮用的液体称重，有无花生、芝麻和糖看各条配料。')
register('R1310101','米浆粉','冲调前的粉料，不含后来加入的水。')
register('R2000601','干面条','只计干面条，不含锅烧后的汤和浇头。')
register('R2100401','去汤面','取样时保留肉燥，已经去汤。')
register('R4100501','未煮西米','未煮、未吸水的颗粒，不含甜汤。')
register('R4400501','冷冻包装','记录给出了面粉和玉米粉等裹料，没有注明是否预炸。')
register('170414','预炸冷冻','裹屑预炸后冷冻，尚未复热。')
register('170415 F324317','烤箱复热','预炸冷冻后用烤箱加热，按复热后的重量计。')
register('169021 169027 169840 169844 170697 170771','餐饮成品','餐厅或快餐供应的洋葱圈，配方与厚度见各条原名。')
register('R4500401','沥水后','称重前已把罐内液体沥去。')
register('R5100901 R5100902 R5300501','生制品','原表标作生制品，取样时未经家中烹调。')
register('R5101101','去骨部分','卤猪脚已去骨，不按整只带骨重量计。')
register('R6200201 R6200301 R6200401 R6300301 R6300401 R6400101 R6400201 R6400301 R6500101 R6600101 R6600201 R6600301 R6600401 R6600501 R6600701 R6700201 R6700601','冷冻制品','按冷冻包装内容物计，不含另加的汤、蘸料或烹调油。')
register('R7100201 R8100301 R8100401 R8100501 R8100601 R8100801 R8100901 R8101001','冲调粉料','按冲泡前的原样计，另加入的水或奶不在样品内。')
register('P0400301','颗粒鸡精','本条是颗粒状复合调味料，另有同名的瓶装液体。')
register('R9901101','瓶装鸡精','此处是瓶装液体，与颗粒状鸡精调味料分开。')

// US legacy soup descriptions distinguish condensed product, dry base,
// ready-to-serve soup and a volume of stirred-in liquid. Ratios here
// describe the published sample only, not general preparation advice.
register('171542 171547 171152 171553 171159','浓缩原汤','按罐内浓缩物称量，尚未另加水或奶。')
register('174551 174555 174554 174560 172918','加水成汤','按原汤加入等体积水，取混合后的汤称重。')
register('174539 172898','低脂奶调汤','加入等体积、乳脂 2% 的低脂奶后称重。')
register('172895','牛奶调汤','加等体积牛奶后称重，原名没有标注脂肪比例。')
register('171151 174062 174063 172888 174536','即食汤','原名注明可直接供应，按成汤称量。')
register('171562','干汤料','未加水的鸡高汤粉或干汤料。')
register('171563 P0500101 P0500201 J17027','干汤块','按固体块本身称量，不包括化开的水。')
register('172924 174566','冲调后','鸡汤干料或汤块已经加入水，按冲调后的汤称量。')
register('R6800101','盐煮鱼肉','样品说明写明加盐水煮，英文名称另有炒制的字样。')
register('R6800201','蒸后翻炒','先蒸后炒，不另加油。原料中的脂肪仍计入数值。')
register('R7500301','盐渍鱼肉','已去头尾和骨刺，与整尾鱼干不同。')

export const sampleState = id => isExtract(id) ? '咀嚼溶出物' : measures.get(String(id))?.label
export const sampleBasis = id => sampleState(id) || '可食部分'
export const weightNote = id => isExtract(id) ? gumNote : measures.get(String(id))?.note
export const basisNote = id => isExtract(id) ? gumNote : '每 100 克' + sampleBasis(id) + '。' + (weightNote(id) || '')

export function comparisonNote(a,b) {
  if (a === b) return ''
  const pair = [a,b]
  if (pair.includes('瓶装鸡精') && pair.includes('颗粒鸡精')) return '两地都用鸡精这个名字，瓶装液体和颗粒调味料的含水量、配料和用量各不相同。'
  if (pair.includes('浓缩原汤')) return '浓缩原汤按罐内原样称重。加水或奶后的记录还包括加入的液体，不能把差值当作配方减少的热量。'
  if (pair.includes('低脂奶调汤') || pair.includes('牛奶调汤')) return '调入的奶也含乳糖、蛋白质和脂肪。等体积指量取的体积相同，并非加入等重的水或奶。'
  if (pair.includes('冲调后') || pair.includes('干汤料') || pair.includes('干汤块')) return '干料与冲开的汤要分开称重。比较一碗汤，先核对用了几克干料和多少水。'
  if (pair.includes('盐煮鱼肉') || pair.includes('蒸后翻炒')) return '两条记录的鱼种和加工过程不同。鲭鱼脯写的是不另加油，不能据此认作没有脂肪。'
  if (pair.includes('米浆粉') && pair.includes('米饮')) return '米浆粉按冲调前的干料称重，米饮已经含水。换算到一杯需要知道粉量和加水量。'
  if (pair.includes('预炸冷冻') && pair.includes('烤箱复热')) return '两份都经过预炸，其中一份又用烤箱复热。复热可能改变含水量，不能把每百克的差值当作加了多少油。'
  if (pair.includes('餐饮成品') || pair.includes('冷冻包装')) return '成品与冷冻记录里的裹料、油和水分可能不同。看一份的热量时，按上桌后的重量和相应记录换算。'
  if (pair.includes('未炸肉圆')) return '一份未经油炸且不带酱，另一份清蒸并加了虾仁，不能只把差异归给烹调方法。'
  if (pair.includes('咀嚼溶出物')) return '两份记录的 100 克指不同的东西。日本口香糖只计咀嚼时溶出的成分，这里并列原值，不比较高低。'
  if (pair.includes('成品汤')) return '一边是冲调前的材料，另一边的汤已经含水。两列各按原样称重，不能用差值推算一碗汤的热量。'
  if (pair.includes('油炸前') && pair.includes('油炸后')) return '下锅前和炸好后分别称重。两份样品的配方和含水量可能不同，热量之差不能直接当作吸油量。'
  if (pair.includes('冲调包') && pair.includes('干汤粉')) return '两份均按冲调前的材料计。要比较同样一碗汤，还得知道每包的分量和加水量。'
  return '两份记录标明的加工状态不同或不详，先核对原表再换算。'
}
