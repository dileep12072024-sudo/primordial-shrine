const {sample,smooth} = require('./acting.cjs')
const {head} = require('./head.cjs')
const {garment,sleeve} = require('./garment.cjs')
const {arm} = require('./hands.cjs')
const {fill,group,gradient} = require('./ink.cjs')
const defs=[
 gradient('cloth',0,18,100,59,[[0,'#9b9b99'],[18,'#d0cfcb'],[40,'#b5b5b0'],[62,'#8f9091'],[82,'#828384'],[100,'#353638']]),
 gradient('collar',0,0,90,76,[[0,'#e3e2dc'],[48,'#b9b9b4'],[80,'#929396'],[100,'#57585a']]),
 gradient('backcollar',0,0,100,70,[[0,'#b2b3b0'],[67,'#8c8d8d'],[100,'#555658']]),
 gradient('seam',0,0,100,0,[[0,'#767778'],[25,'#bdbdb8'],[78,'#9c9c99'],[100,'#666768']]),
 gradient('face',0,10,100,78,[[0,'#202020'],[38,'#070708'],[95,'#020202']]),
 gradient('arm',0,0,100,86,[[0,'#515152'],[26,'#242425'],[56,'#101011'],[85,'#1e1e20'],[100,'#353537']]),
 gradient('fade',0,0,0,100,[[0,'#fff'],[89,'#fff'],[100,'#000']])
].join('')
const fps=24, frames=180
function draw(frame,locked=false){
  const t=frame/fps, pose=sample(t), [,,,,,,lean,chest,yaw,chin]=pose
  const right=sample(Math.max(0,t-.042))
  const drag=(sample(Math.max(0,t-.13))[8]-yaw)*-54
  const pull=locked?1:smooth((t-1.50)/2.05), focus=1-pull
  // Perspective projection of two ink planes along a fixed focal length;
  // lateral truck is small enough to preserve the hand-to-cuff attachment.
  const project=(art,z)=>{
    const zoom=4.7/(4.7-1.78*focus-z*.18*focus)
    const cy=510+175*focus-22*yaw
    return group('translate(500 500) scale('+zoom+') translate('+(-500-4*yaw*z)+' '+(-cy)+')',art)
  }
  const elbow=(p,flip)=>[flip?1000-p[4]:p[4],p[5]]
  const neck=fill('M'+(432+lean)+' 218 Q448 341 407 371 Q444 410 499 450 Q532 409 595 373 Q553 344 '+(564-8*yaw)+' 218Z','url(#face)')
  let body=garment(pose)
  body+=sleeve([279+lean,432+chest],elbow(pose,false),false)
  body+=sleeve([718+lean-22*yaw,438+chest+10*yaw],elbow(right,true),true)
  const collarNeck=fill('M'+(432+lean)+' 227 Q446 340 425 345 Q446 383 497 430 Q535 384 567 349 Q545 330 '+(565-10*yaw)+' 225Z','url(#face)')
  body=neck+body+collarNeck+head(yaw,chin,lean,drag)
  const foreground=arm(pose,false)+arm(right,true)
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000"><defs>'+defs+'<mask id="matte"><rect width="1000" height="1000" fill="url(#fade)"/></mask></defs><rect width="1000" height="1000"/><g mask="url(#matte)">'+project(body,0)+project(foreground,.55)+'</g></svg>'
}
module.exports={draw,fps,frames}
