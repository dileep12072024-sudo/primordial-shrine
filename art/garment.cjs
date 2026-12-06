const {fill,line,pt,cubic,mapped,gray} = require('./ink.cjs')
const {clamp} = require('./acting.cjs')
const shirtD='M421 345 Q450 374 494 402 Q535 373 568 346 Q591 368 631 381 C667 390 693 393 728 417 Q751 437 752 492 Q732 579 727 640 L747 1010 Q580 1060 243 1008 Q259 861 260 735 Q264 652 247 580 Q230 511 245 445 Q252 420 278 409 Q340 393 390 367Z'
const panels=[
 ['M258 448 Q303 426 351 423 Q294 458 285 518 Q266 599 311 640 L282 622 Q273 701 307 749 Q255 717 252 678Z','#393a3b'],
 ['M278 739 Q311 777 343 790 L306 784 Q305 821 335 850 L274 819Z','#515153'],
 ['M648 396 Q701 429 706 497 Q683 512 681 563 Q708 523 733 522 Q719 597 692 656 Q663 701 650 725 Q696 685 715 668 L733 791 Q683 826 642 824 Q692 799 703 775 Q661 784 634 800 Q672 759 680 721 Q672 626 685 552 Q685 478 650 445Z','#454648'],
 ['M572 375 Q589 391 607 414 Q566 431 542 494 Q552 449 565 420 L531 454Z','#36373a'],
 ['M474 475 Q488 492 500 531 Q479 496 454 481Z','#666768'],
 ['M753 905 Q678 942 604 929 Q705 923 731 858Z','#414245'],
 ['M307 883 Q359 907 394 957 Q334 923 291 925Z','#68696b'],
 ['M545 583 C571 555 590 546 615 542 Q588 555 556 593Z','#959694'],
 ['M296 470 Q321 432 365 419 Q338 437 308 474Z','#d3d2d0']
]
function garment(p){
  const [,,,,,,lean,breath,yaw]=p
  const map=(x,y)=>{
    const weight=clamp((1030-y)/600), side=(x-500)/250
    return [500+(x-500)*(1-.075*yaw)+lean*weight-21*yaw*weight+9*yaw*side*side,
      y+breath*weight+side*11*yaw*weight]
  }
  const d=s=>mapped(s,map), cut=d(shirtD)
  let art='<defs><clipPath id="torso"><path d="'+cut+'"/></clipPath></defs>'+fill(cut,'url(#cloth)')
  art+='<g clip-path="url(#torso)">'+panels.map(([s,c])=>fill(d(s),c)).join('')
  for(let i=-6;i<=6;i++){
    for(const [delta,w] of [[0,2.3],[5.2,.85]]){
      const x=495+i*61+delta
      let pts=[]
      for(let y=340;y<=1060;y+=32){
        const form=(x-500)/238
        const off=11*Math.sin((y-332)/114+form*1.5)*Math.abs(form)+8*Math.sin(y/99+form)*Math.exp(-((y-755)**2)/32000)
        pts.push(map(x+form*(y-500)*.018+off,y))
      }
      art+=line(cubic(pts),'#27292b',w,'opacity=".77"')
    }
  }
  for(let i=0;i<14;i++)for(const [delta,w] of [[0,2],[4.5,.85]]){
    const y=365+i*58+delta
    const pts=Array.from({length:23},(_,j)=>{
      const x=225+j*26,side=(x-500)/240
      return map(x,y+8*Math.cos((x-500)/75+y/95)+16*side*side-6*Math.exp(-((x-500)**2)/4000))
    })
    art+=line(cubic(pts),'#262729',w,'opacity=".81"')
  }
  art+='</g>'
  // Placket, double stitching, thread and button holes remain fixed to the fabric.
  art+=fill(d('M490 441 Q499 524 495 651 Q486 869 491 1010 L511 1012 Q506 844 514 650 Q515 509 502 440Z'),'url(#seam)')
  art+=line(d('M503 445 Q516 560 506 735 Q501 911 506 1007'),'#3a3a3c',1.4)
  for(let y=488;y<1000;y+=99){
    let [x,v]=map(501+3*Math.sin(y/90),y)
    art+='<ellipse cx="'+x+'" cy="'+v+'" rx="6.1" ry="6.8" fill="#464648" stroke="#c2c2be" stroke-width="1.3"/>'
    art+=line('M'+pt([x-2,v-2])+' l3 3','#adaeaa',1.2)
  }
  art+=line(d('M551 589 Q596 581 651 580 L648 683 Q634 701 592 709 L554 699Z'),'#575859',1.5)
  art+=line(d('M555 594 Q599 588 647 586'),'#c2c1bb',1)
  const leftCollar='M421 335 Q426 365 451 389 Q481 410 499 454 L468 426 L427 460 Q418 418 391 389 Q409 361 421 335Z'
  const rightCollar='M568 338 Q585 365 607 388 L576 451 Q551 422 535 423 L500 454 Q514 411 544 381Z'
  art+=fill(d(leftCollar),'url(#collar)')+fill(d(rightCollar),'url(#backcollar)')
  art+=line(d('M420 343 Q412 372 400 389 Q422 410 431 447 Q454 427 468 420'),'#dddcd6',1.6)
  art+=line(d('M570 345 L599 389 L575 442 Q553 419 537 419'),'#aaaba8',1.1)
  art+=fill(d('M391 389 Q414 413 423 459 L427 460 Q424 427 410 404Z'),'#1b1b1d')
  for(let i=0;i<7;i++){
    art+=line(d('M'+(282+i*4)+' '+(525+i*4)+' q6 13 15 20'),'#67686a',.75)
  }
  return art
}
function sleeve(shoulder,elbow,right){
  const [x,y]=shoulder,[ex,ey]=elbow, h=Math.hypot(ex-x,ey-y), side=right?-1:1
  const map=(u,v)=>{
    const f=v/315,ax=(ex-x)/h,ay=(ey-y)/h
    return [x+(ex-x)*f+side*u*ay,y+(ey-y)*f-side*u*ax]
  }
  const d=s=>mapped(s,map)
  const shape=d('M-51 9 Q-47 -20 -7 -27 Q25 -31 50 -7 Q71 69 54 141 Q46 166 56 195 L51 222 L62 246 L53 264 L59 282 Q53 309 40 322 Q-5 340 -56 310 L-65 277 L-57 258 L-66 242 L-58 221 Q-71 173 -60 115Z')
  const id=right?'sleever':'sleevel'
  let art='<defs><clipPath id="'+id+'"><path d="'+shape+'"/></clipPath></defs>'+fill(shape,right?'url(#backcollar)':'url(#collar)')
  art+='<g clip-path="url(#'+id+')">'
  for(let i=-2;i<=2;i++)for(const dv of [0,4]){
    const u=5+i*44+dv
    art+=line(d('M'+u+' -34 C'+(u-11)+' 83 '+(u+9)+' 134 '+u+' 183 Q'+(u-18)+' 232 '+(u+7)+' 277 L'+(u+9)+' 325'),'#343538',dv?1:2)
  }
  for(let i=0;i<9;i++)for(const dv of [0,4]){
    const v=i*45-23+dv
    art+=line(d('M-77 '+v+' Q-10 '+(v+24)+' 80 '+(v-1)),'#343538',dv?1:2)
  }
  for(const [shape,color] of [
    ['M29 -17 Q52 47 35 93 Q44 79 52 55 L64 9Z','#404143'],
    ['M-67 100 Q-46 161 -8 177 Q-44 170 -62 148Z','#656668'],
    ['M60 135 Q19 194 -23 202 Q12 201 49 178 L35 215 Q64 193 69 174Z','#363739'],
    ['M-65 202 Q-42 223 16 237 Q-34 234 -57 224Z','#424346'],
    ['M49 221 Q6 249 -30 251 Q16 253 55 238Z','#646567'],
    ['M-64 259 Q-18 281 58 250 L56 269 Q-7 300 -60 275Z','#414245'],
    ['M-59 278 Q2 298 59 269 L57 296 Q14 334 -55 306Z','#abaeab'],
    ['M-59 279 Q-4 311 55 276 Q2 302 -55 286Z','#dbdcd6']
  ]) art+=fill(d(shape),color)
  art+=line(d('M-53 304 Q3 330 49 301'),'#47484a',1.7)+'</g>'
  art+=line(d('M-50 5 Q-52 42 -59 99 M-58 228 Q-49 239 -28 245'),'#d0d0cc',1.5)
  return art
}
module.exports={garment,sleeve}
