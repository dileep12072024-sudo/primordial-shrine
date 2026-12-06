// The digits share a palm. Each finger changes its distal angle as the sign releases.
const {fill,line,group,cubic,pt} = require('./ink.cjs')
function finger(base,joint,tip,width,curl,tone) {
  const [bx,by]=base,[jx,jy]=joint
  const tx=tip[0]-curl*(16+width),ty=tip[1]+curl*43
  const dx=tx-bx,dy=ty-by,h=Math.hypot(dx,dy)||1,nx=-dy/h,ny=dx/h
  const offset=(x,y,r)=>[x+nx*r,y+ny*r]
  const outer=[offset(bx,by,-width),offset(jx,jy,-width*.83),offset(tx-3,ty+3,-width*.46),[tx,ty],offset(tx-3,ty+4,width*.39),offset(jx+1,jy+1,width*.66),offset(bx,by,width)]
  let art=fill(cubic(outer,true,.68),tone)
  art+=line(cubic(outer.slice(0,4)), '#898986',1.12)
  art+=line(cubic([offset(jx-6,jy+3,-width*.61),offset(jx-2,jy+4,-width*.1),offset(jx+1,jy+5,width*.21)]),'#484849',.85)
  art+=line(cubic([offset(tx-12,ty+10,-width*.22),offset(tx-7,ty+5,-width*.23),[tx-3,ty+3]]),'#757574',.78)
  return art
}
function arm(p,right) {
  const [wx,wy,angle,curl,ex,ey]=p
  const turn=right?-1:1
  const a=angle*Math.PI/180
  const palmPoint=(x,y)=>[wx+x*Math.cos(a)-y*Math.sin(a),wy+x*Math.sin(a)+y*Math.cos(a)]
  const wLeft=palmPoint(-12,-8),wRight=palmPoint(16,12)
  const forearm=cubic([[ex-26,ey-15],[ex+1,ey-34],[wx-36,wy+6],wLeft,wRight,[wx-16,wy+32],[ex+48,ey+17],[ex+14,ey+30],[ex-18,ey+19]],true,.85)
  let out=fill(forearm,'url(#arm)')+line(cubic([[ex-23,ey-14],[ex+4,ey-32],[wx-34,wy+5],wLeft]),'#93938e',1.35)
  out+=line(cubic([[ex+7,ey+3],[(wx+ex)/2,(wy+ey)/2+5],[wx-9,wy+9]]),'#444446',2)
  let hand=''
  const fingers=[
    [[5,-35],[10,-72],[25,-100],5.8,.95,'#202022'],
    [[14,-43],[33,-95],[62,-129],6.7,.83,'#303031'],
    [[26,-49],[62,-108],[99,-146],7.4,.64,'#252527'],
    [[38,-45],[88,-106],[135,-144],8.4,.55,'#242426']
  ]
  for(const [b,j,t,w,bend,color] of fingers)hand+=finger(b,j,t,w,curl*bend,color)
  hand+=fill('M-15 -6 Q-10 -29 6 -51 Q16 -74 29 -69 Q34 -68 36 -60 Q44 -71 50 -62 Q52 -52 44 -38 Q37 -27 40 -20 Q47 -14 66 -22 Q84 -28 95 -25 L109 -19 Q76 -8 58 5 Q29 19 12 20 Q0 15 -15 8Z','url(#arm)')
  hand+=finger([47,-12],[92,-24],[135,-29],10.2,curl*.86,'#29292a')
  hand+=line('M-9 -9 Q-2 -35 21 -58 M9 -15 Q24 -43 38 -50 M31 1 Q53 -11 63 -15','#61615f',1.05)
  hand+=fill('M-10 -7 Q0 -35 20 -53 Q4 -29 -3 -10Z','#4d4d4e')
  out+=group('translate('+wx+' '+wy+') rotate('+angle+')',hand)
  return group('translate('+(right?1000:0)+' 0) scale('+turn+' 1)',out)
}
module.exports={arm}
