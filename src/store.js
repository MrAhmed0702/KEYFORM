export const products = [
  ['Axis 75','Graphite',75,4499,5999,'#303034','#47474a','#ff580d'],
  ['Halo 65','Chalk',65,3499,4999,'#f6f3ed','#c8c6be','#ff590a'],
  ['Mono 80','Carbon',80,5599,6999,'#212223','#333537','#999fa2'],
  ['Flux 60','Matcha',60,2899,3999,'#e0e1d2','#84957a','#4c6657'],
  ['Nova 75','Glacier',75,5199,6499,'#eef2f5','#afc6d8','#3662a0'],
  ['Grid 65','Ember',65,3999,5999,'#363435','#595250','#ec4725'],
  ['Core 80','Stone',80,6299,7999,'#d2cbbf','#928b83','#fa601a'],
  ['Arc 60','Lilac',60,3299,4299,'#ece7f3','#b4a4c9','#674785'],
  ['Shift 75','Sand',75,4799,6999,'#efe5cb','#c1aa8a','#9a4629'],
  ['Wave 65','Marine',65,4299,5499,'#344256','#19283d','#49bfbf'],
  ['Block 80','Frost',80,6999,8499,'#fafafa','#d4d6d8','#888b8f'],
  ['Lite 60','Ink',60,899,1299,'#292932','#414153','#987ce8'],
].map(([name,finish,size,price,mrp,base,mod,accent],id)=>({
  id,name,finish,size,price,mrp,base,mod,accent,off:Math.round(100*(1-price/mrp))
}))
export const switches = ['Linear Red','Tactile Brown','Clicky Blue']
export const money = value => '₹' + value.toLocaleString('en-IN')
export const offers = [
  ['HELLO10','Welcome discount',500,10,500],
  ['SAVE200','Flat savings',1500,0,200],
  ['TYPE15','Switch upgrade',4000,15,800],
  ['DUO900','Desk refresh',7500,0,900],
  ['STUDIO20','Studio special',12000,20,3000]
].map(([code,title,min,percent,cap])=>({code,title,min,percent,cap,expires:'2027-12-31'}))
export function deal(o,total){
  const reason = Date.now() > Date.parse(o.expires+'T23:59:59+05:30') ? 'Offer expired' :
    total < o.min ? 'Add '+money(o.min-total)+' more to unlock' : ''
  return {...o,reason,saving:reason ? 0 : o.percent ? Math.min(o.cap,Math.round(total*o.percent/100)) : o.cap}
}
export function bill(items,code){
  const sum = key => items.reduce((n,i)=>n+products[i.id][key]*i.qty,0)
  const total=sum('price'), mrp=sum('mrp')
  const shipping=total && total<=999 ? 49 : 0
  const deals=offers.map(o=>deal(o,total)).sort((a,b)=>b.saving-a.saving)
  const coupon=deals.find(o=>o.code===code && !o.reason)
  const saving=coupon?.saving || 0
  return {mrp,total,shipping,deals,coupon,saving,due:total+shipping-saving}
}
export function merge(items,line){
  const same=i=>i.id===line.id && i.variant===line.variant
  return items.some(same) ? items.map(i=>same(i)?{...i,qty:i.qty+line.qty}:i) : [...items,line]
}
