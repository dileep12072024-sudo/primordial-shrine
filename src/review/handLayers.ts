import { CanvasTexture, DataTexture, LinearFilter, RGBAFormat, SRGBColorSpace } from 'three'

// Guide paths in the enlarged hand study. All sampled colour and matting stay on device.
// Each outline traces the visible side of the sign through the gaps between the digits.
const left = new Path2D(`M482 68 Q478 47 465 57 Q450 77 430 92 Q408 117 383 141
 Q359 153 349 169 L303 230 Q285 245 262 257 Q246 266 235 290
 Q218 325 192 367 Q163 417 129 452 Q113 467 82 483
 Q37 509 -32 566 L-70 710 L228 710 Q239 583 261 548
 Q309 531 344 510 Q371 488 395 496 Q425 498 452 507 Q465 512 473 502
 L474 468 Q466 446 445 439 Q429 434 410 435 Q379 430 369 416
 Q351 395 355 362 Q361 349 379 340 L466 284 Q478 275 481 264
 L481 238 Q475 225 466 229 Q449 248 421 259 L367 283
 Q392 251 412 224 Q445 183 471 150 Q481 137 482 132 Z`)
const right = new Path2D(`M482 68 Q487 49 499 56 Q513 76 526 93
 Q551 123 587 155 Q605 171 624 199 L649 231 Q661 246 685 260
 Q704 271 712 298 L752 373 Q779 423 810 455 Q842 480 876 498
 L994 581 L1010 710 L735 710 Q718 594 679 549 Q637 536 608 516
 Q576 495 552 496 Q522 498 498 506 Q478 514 473 502 L474 468
 Q486 443 509 438 Q529 434 548 435 Q572 431 582 415 Q598 387 591 358
 Q574 345 550 332 L499 293 Q481 280 481 264 L481 238
 Q487 225 495 230 Q517 249 541 260 L588 283
 Q565 248 545 220 Q509 174 487 146 Q482 138 482 132 Z`)

export function buildHandLayers(image: HTMLImageElement) {
  const size = 1254
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d', {willReadFrequently:true})!
  ctx.setTransform(2/3,0,0,2/3,320,760-25*2/3)
  ctx.fill(left); ctx.fill(right)
  ctx.resetTransform()
  const matte = ctx.getImageData(0,0,size,size).data
  ctx.setTransform(2/3,0,0,2/3,320,760-25*2/3)
  ctx.lineWidth=21
  ctx.lineJoin='round'
  ctx.stroke(left);ctx.stroke(right)
  ctx.resetTransform()
  const removal=ctx.getImageData(0,0,size,size).data
  ctx.drawImage(image,0,0,size,size)
  const source = ctx.getImageData(0,0,size,size)
  const plate = ctx.createImageData(size,size)
  plate.data.set(source.data)
  // Rebuild the concealed area from the real lower placket. Each measured plaid
  // interval maps to one clean row of cloth. Low-frequency boundary correction
  // matches the local lighting without pulling old fingers into the reveal.
  const x0=230,y0=758,width=795,height=424,stride=5
  const gw=Math.ceil(width/stride),gh=Math.ceil(height/stride)
  const estimate=new Float32Array(width*height), correction=new Float32Array(gw*gh)
  const weights=new Uint16Array(gw*gh)
  const stripes=[710,812,902,995,1100,1200]
  for(let y=y0;y<y0+height;y++){
    let band=0
    while(band<stripes.length-2 && y>stripes[band+1])band++
    const phase=(y-stripes[band])/(stripes[band+1]-stripes[band])
    const sy=Math.min(1199,Math.round(1100+99*phase))
    for(let x=x0;x<x0+width;x++){
      const i=(y*size+x)*4
      // Follow the placket's gentle lean in the original. Across the sleeves,
      // use the corresponding repeat of the clean centre panel.
      let sx=Math.round(x+(sy-y)*.018)
      while(sx<480)sx+=95
      while(sx>771)sx-=95
      const sample=source.data[4*(sy*size+sx)]
      estimate[(y-y0)*width+x-x0]=sample
      if(removal[i+3]>0)continue
      const cell=Math.floor((y-y0)/stride)*gw+Math.floor((x-x0)/stride)
      correction[cell]+=source.data[i]-sample;weights[cell]++
    }
  }
  for(let i=0;i<correction.length;i++)if(weights[i])correction[i]/=weights[i]
  for(let iteration=0;iteration<90;iteration++){
    for(let j=1;j<gh-1;j++)for(let i=1;i<gw-1;i++){
      const cell=j*gw+i
      if(!weights[cell])correction[cell]=(correction[cell-1]+correction[cell+1]+correction[cell-gw]+correction[cell+gw])*.25
    }
  }
  for(let v=0;v<height;v++)for(let u=0;u<width;u++){
    const i=4*((v+y0)*size+u+x0),alpha=removal[i+3]/255
    if(!alpha)continue
    const col=Math.min(gw-2,Math.floor(u/stride)),row=Math.min(gh-2,Math.floor(v/stride))
    const fx=Math.min(1,u/stride-col),fy=Math.min(1,v/stride-row),cell=row*gw+col
    const delta=(1-fy)*((1-fx)*correction[cell]+fx*correction[cell+1])+fy*((1-fx)*correction[cell+gw]+fx*correction[cell+gw+1])
    const fill=estimate[v*width+u]+delta
    for(let k=0;k<3;k++)plate.data[i+k]+=alpha*(fill-plate.data[i+k])
  }
  ctx.putImageData(plate,0,0)
  const cloth=new CanvasTexture(canvas)
  cloth.colorSpace=SRGBColorSpace
  const mask=new DataTexture(new Uint8Array(matte.buffer),size,size,RGBAFormat)
  mask.flipY=true;mask.minFilter=mask.magFilter=LinearFilter;mask.needsUpdate=true
  return {cloth,mask}
}
