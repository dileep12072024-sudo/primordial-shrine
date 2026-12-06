// Original ink primitives. Paths are expressed in local drawing coordinates.
const pt = p => p.map(n=>Number(n.toFixed(2))).join(' ')
const line = (d,color,width=1,extra='') => '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>'
const fill = (d,color,extra='') => '<path d="'+d+'" fill="'+color+'" '+extra+'/>'
const group = (transform,art) => '<g transform="'+transform+'">'+art+'</g>'
const gradient = (id,x1,y1,x2,y2,stops) => '<linearGradient id="'+id+'" x1="'+x1+'%" y1="'+y1+'%" x2="'+x2+'%" y2="'+y2+'%">'+stops.map(([at,col])=>'<stop offset="'+at+'%" stop-color="'+col+'"/>').join('')+'</linearGradient>'
function mapped(d,fn) {return d.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g,(_,x,y)=>pt(fn(+x,+y)))}
function cubic(points,closed=false,tension=1) {
  let d='M'+pt(points[0])
  const at=i=>closed?points[(i+points.length)%points.length]:points[Math.min(points.length-1,Math.max(0,i))]
  for(let i=0;i<points.length-(closed?0:1);i++){
    const [a,b,c,e]=[at(i-1),at(i),at(i+1),at(i+2)]
    d+=' C'+pt(b.map((v,j)=>v+(c[j]-a[j])*tension/6))+' '+pt(c.map((v,j)=>v-(e[j]-b[j])*tension/6))+' '+pt(c)
  }
  return d+(closed?'Z':'')
}
const gray=v=>'rgb('+[v,v,v].map(n=>Math.round(Math.max(0,Math.min(255,n)))).join(',')+')'
module.exports={pt,line,fill,group,gradient,mapped,cubic,gray}
