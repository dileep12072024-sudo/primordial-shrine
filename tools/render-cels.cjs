const { draw, fps, frames }=require('../art/shot.cjs')
const sharp=require(process.env.SHARP_MODULE||'sharp')
const fs=require('node:fs/promises')
const path=require('node:path')
const os=require('node:os')
const {execFileSync}=require('node:child_process')
const target=path.join(__dirname,'../public/film')
const raster=(n,locked)=>sharp(Buffer.from(draw(n,locked)))
;(async()=>{
  if(process.argv[2]==='--proof'){
    const tiles=[]
    for(const [j,n] of [0,30,53,82,105,129,154,179].entries())
      tiles.push({input:await raster(n,true).resize(260,260).jpeg().toBuffer(),left:j%4*260,top:Math.floor(j/4)*260})
    return sharp({create:{width:1040,height:520,channels:3,background:'#000'}}).composite(tiles).jpeg({quality:95}).toFile(process.argv[3])
  }
  await fs.mkdir(target,{recursive:true})
  const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'shrine-ink-'))
  try {
    for(let n=0;n<frames;n++){
      const file=path.join(tmp,String(n).padStart(3,'0')+'.jpg')
      await raster(n,false).jpeg({quality:97,chromaSubsampling:'4:4:4'}).toFile(file)
      if(n===0||n===frames-1)await fs.copyFile(file,path.join(target,n===0?'opening.jpg':'settled.jpg'))
    }
    execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(fps),'-i',path.join(tmp,'%03d.jpg'),'-c:v','libx264','-crf','16','-preset','medium','-g','6','-keyint_min','6','-sc_threshold','0','-pix_fmt','yuv420p','-movflags','+faststart',path.join(target,'shadow-opening.mp4')])
  } finally { await fs.rm(tmp,{force:true,recursive:true}) }
})().catch(e=>{console.error(e);process.exitCode=1})
