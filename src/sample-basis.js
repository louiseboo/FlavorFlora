// Japanese Standard Tables of Food Composition, chapter 3. Keep the
// denominator with each record, even when a translated label is identical.
const measures = new Map()
function register(ids, label, note) {
  for (const id of ids.split(' ')) measures.set(id, { label, note })
}
register('R1300101 R1300201 R1300301 R1300401 R1300501 R1300601 171942','米饮','按可饮用的液体称重，有无花生、芝麻和糖看各条配料。')
register('R1310101','米浆粉','冲调前的粉料，不含后来加入的水。')
register('R4100501','未煮西米','未煮、未吸水的颗粒，不含甜汤。')
register('R4500401','沥水后','称重前已把罐内液体沥去。')
register('R7100201 R8100501 R8100601 R8100801 R8100901 R8101001','冲调粉料','按冲泡前的原样计，另加入的水不在样品内。')
register('171583','即食汤','原名注明可直接供应，按成汤称量。')
register('168446 F2261422','块茎全粉','美国表中的 potato flour 按干粉称量，与洗出的马铃薯淀粉分开。')
register('B0720101 J02034','分离淀粉','原表归入淀粉类。粉名相近时请同时核对物种、配料和加工方式。')
register('169045','种子胶合项','原表合列角豆胶和瓜尔胶。没有给出单一胶种的测定值。')
register('167953','水果糖浆','原表写水果糖浆，没有细分水果品种、浓度或取汁方法。')
register('167957','果味糖浆','原表说明果味，无法从名称推定原汁占比。')
register('168758 169665','水果淋酱','称重只计调好的淋酱，不包括与它搭配的甜点。')
register('170271','可可 45% 至 59%','按黑巧克力的可可固形物比例分组，下方营养仍按成品重量。')
register('170272','可可 60% 至 69%','可可固形物含量在此区间，没有列明具体品牌。')
register('170273','可可 70% 至 85%','区间值不限定其中某一个百分比。')
register('170274','黑巧加权合项','按照 45% 至 59%、60% 至 69%、70% 至 85% 三组，依次赋予 90%、5%、5% 的权重。')
register('Q6100601','标示 85%','这一件商品标出 85%，不要把它当成整个区间的均值。')
register('167567','无糖液态','无糖烘焙巧克力，原表按液态样品记录。')
register('167568','无糖排块','无糖烘焙巧克力，按方块计量。')
register('167999','墨西哥式排块','原表指定为墨西哥式烘焙巧克力方块，未写无糖。')

export const sampleState = id => measures.get(String(id))?.label
export const sampleBasis = id => sampleState(id) || '可食部分'
export const weightNote = id => measures.get(String(id))?.note
export const basisNote = id => '每 100 克' + sampleBasis(id) + '。' + (weightNote(id) || '')

export function comparisonNote(a,b) {
  if (a === b) return ''
  const pair = [a,b]
  if (pair.includes('黑巧加权合项')) return '原名中的 90% 是分组权重，不是可可的百分比。合并值和任一档的测定值要分开读。'
  if (pair.includes('果味糖浆') && pair.includes('水果糖浆')) return '一行写水果，一行只写果味。两者没有注明原汁比例，不能据此推算谁用了更多水果。'
  if (pair.includes('米浆粉') && pair.includes('米饮')) return '米浆粉按冲调前的干料称重，米饮已经含水。换算到一杯需要知道粉量和加水量。'
  return '两份记录标明的加工状态不同或不详，先核对原表再换算。'
}
