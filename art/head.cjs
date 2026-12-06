const {pt,fill,line,cubic,gray,group} = require('./ink.cjs')
const {clamp,smooth} = require('./acting.cjs')

const faces = [
 [[-87,-34],[-93,7],[-87,32],[-83,51],[-73,74],[-56,91],[-27,111],[-2,121],[18,116],[48,94],[76,66],[92,32],[95,-17],[54,-76],[-28,-85]],
 [[-84,-42],[-97,-3],[-99,20],[-112,40],[-108,48],[-99,51],[-97,68],[-87,88],[-73,105],[-50,107],[-9,96],[47,77],[90,19],[65,-74],[-23,-85]],
 [[-82,-48],[-103,-28],[-108,-9],[-126,9],[-119,17],[-111,20],[-114,34],[-111,46],[-110,61],[-96,70],[-49,72],[32,65],[86,11],[68,-78],[-18,-87]]
]
// Root, bend, leading edge and tip of each carved hair lock, from nape to fringe.
// Different lock widths and tangents give the silhouette a wavy, uneven rhythm.
const locks=[
 [[-42,-84],[-96,-112],[-128,-62],[-121,-26],22,-18],
 [[-68,-72],[-128,-64],[-133,-8],[-157,-15],18,-12],
 [[-81,-41],[-133,-29],[-111,24],[-141,28],18,9],
 [[-74,-42],[-116,-2],[-91,28],[-110,51],21,20],
 [[49,-87],[101,-117],[124,-70],[141,-74],25,-28],
 [[72,-76],[129,-65],[108,-21],[150,-24],26,-30],
 [[72,-51],[133,-44],[105,6],[137,13],22,-17],
 [[82,-31],[128,-13],[99,30],[128,31],24,-22],
 [[78,-11],[114,3],[91,42],[107,57],22,-31],
 [[73,0],[104,33],[64,53],[77,68],20,-30],
 [[-8,-107],[-56,-144],[-108,-94],[-129,-94],25,0],
 [[16,-103],[-23,-151],[-70,-113],[-95,-119],22,12],
 [[42,-92],[6,-133],[-38,-122],[-58,-139],17,10],
 [[37,-99],[69,-125],[92,-92],[111,-93],22,-3],
 [[42,-97],[99,-102],[83,-54],[123,-56],24,12],
 [[33,-89],[90,-86],[76,-35],[112,-37],29,25],
 [[24,-88],[65,-89],[63,-54],[95,-37],24,45],
 [[24,-94],[-40,-145],[-76,-65],[-116,-73],25,24],
 [[21,-91],[-39,-126],[-72,-37],[-123,-50],29,39],
 [[19,-88],[-57,-111],[-42,-25],[-108,-28],28,54],
 [[23,-85],[-25,-92],[-24,-24],[-85,-9],29,64],
 [[20,-85],[-26,-79],[-6,-16],[-57,9],26,70],
 [[20,-86],[0,-53],[25,-32],[-18,14],20,74],
 [[19,-82],[16,-47],[44,-30],[34,-3],17,72],
 [[23,-87],[52,-58],[36,-33],[66,-11],21,65],
 [[32,-84],[69,-63],[51,-30],[90,-17],20,52],
]
function hairLock(lock,index,yaw,drag){
  const [a,b,c,d,width,z]=lock
  function section(t,offset) {
    const q=1-t
    let x=q**3*a[0]+3*q*q*t*b[0]+3*q*t*t*c[0]+t**3*d[0]
    let y=q**3*a[1]+3*q*q*t*b[1]+3*q*t*t*c[1]+t**3*d[1]
    let vx=3*q*q*(b[0]-a[0])+6*q*t*(c[0]-b[0])+3*t*t*(d[0]-c[0])
    let vy=3*q*q*(b[1]-a[1])+6*q*t*(c[1]-b[1])+3*t*t*(d[1]-c[1])
    const length=Math.hypot(vx,vy)||1
    const w=width*(.25*(1-t)+.8*Math.sin(Math.PI*t)**.82)
    x+=-vy/length*w*offset; y+=vx/length*w*offset
    const theta=yaw*.91
    return [x*Math.cos(theta)-z*Math.sin(theta)+drag*t*t*(.7+index%3*.13),y-yaw*5+drag*t**3*.28]
  }
  const rail=(s,e,o,n=9)=>Array.from({length:n},(_,j)=>section(s+(e-s)*j/(n-1),o))
  const ribbon=(s,e,o1,o2)=>cubic([...rail(s,e,o1),...rail(e,s,o2)],true,.55)
  const lit=clamp((75-d[0])/220)
  let out=fill(ribbon(0,1,-.90,1),gray(8+lit*14+index%3*2))
  // Taper shaped light through the lock. Only the light-facing lengths carry ink highlights.
  out+=fill(ribbon(.09,.78,-.62,-.22),gray(20+lit*78))
  out+=fill(ribbon(.20,.58,-.55,-.47),gray(32+lit*143))
  for(let j=0;j<4;j++){
    const from=.08+(index*13+j*7)%25/100, to=.69+(j%3)*.08
    out+=line(cubic(rail(from,to,-.83+j*.41)),gray(16+lit*(j===0?109:35)),j===0?.83:.55)
  }
  if(index%3===0)out+=line(cubic(rail(.63,1,-.66)),gray(44+lit*90),.85)
  return out
}
function head(yaw,chin,lean,drag){
  const k=yaw<.52?0:1,t=k===0?yaw/.52:(yaw-.52)/.48
  const points=faces[k].map((p,i)=>p.map((v,j)=>v+(faces[k+1][i][j]-v)*t))
  const outline=cubic(points,true,.46)
  let art=fill(outline,'url(#face)')+line(cubic(points.slice(0,11),false,.46),'#969591',1.5)
  art+=line(cubic(points.slice(6,11),false,.46),'#5c5d5b',.6)
  // The nape stays behind the ear even when the fringe swings across the lens.
  art+=fill('M-107 -24 Q-122 -125 -33 -126 Q64 -156 105 -69 Q124 -15 88 39 L75 61 Q84 16 53 25 L31 -31 Q-2 -55 -52 -28Z','#0d0d0e')
  for(let i=0;i<locks.length;i++)art+=hairLock(locks[i],i,yaw,drag)
  return group('translate('+(500+lean*.8-13*yaw)+' '+(237+chin)+') scale(1.10) rotate('+(-4*yaw+chin*.085)+')',art)
}
module.exports={head}
