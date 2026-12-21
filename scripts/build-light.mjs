// Optional offline preparation. Normal development and production builds
// use the committed files. To regenerate them use FFmpeg with libmp3lame
// and Node with sharp, or supply the path to sharp in SENARI_SHARP.
import fs from "node:fs";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {createRequire} from "node:module";
process.chdir(fileURLToPath(new URL("..",import.meta.url)));
const sharp=createRequire(import.meta.url)(process.env.SENARI_SHARP || "sharp");
const {textures,offsets}=JSON.parse(fs.readFileSync("game/manifest.json","utf8"));
const target="public/lite";
fs.mkdirSync(target,{recursive:true});
let area=0,lightArea=0,bites=0,lightBites=0;
for(const src of Object.values(textures)){
  const source="public"+src;
  const file=path.parse(src).name;
  const root=target+"/"+file+".webp";
  const image=sharp(source);
  const {width,height}=await image.metadata();
  area+=width*height;bites+=fs.statSync(source).size;
  // The wing membrane is a close-up target. Keep the full original.
  if(file.startsWith("hangetsu-")){
    fs.copyFileSync(source,root);lightArea+=width*height
  }else{
    const foliage=/fern_|calathea|leaves_|canopy/.test(file),ratio=foliage?.75:.5;
    const w=Math.round(width*ratio),h=Math.round(height*ratio);
    const {size}=await image.resize(w,h,{kernel:"lanczos3",fit:"fill"}).webp({
      quality:/_nor_|_alpha/.test(file)?88:83,alphaQuality:94,effort:5,smartSubsample:true
    }).toFile(root);
    if(size<48)throw Error(file);
    lightArea+=w*h
  }
  lightBites+=fs.statSync(root).size;
}
const bank=fs.readFileSync("public/sound.pack"),chunks=[],index={};
let length=0;
for(const [key,[start,bytes]] of Object.entries(offsets)){
  const original=bank.subarray(start,start+bytes);
  let clip=original;
  // Use a seekable temporary file for libmp3lame's gapless Xing metadata.
  // Keep very short bursts and all previously compressed recordings intact.
  if(original.toString('ascii',0,4)==='RIFF'&&bytes>=40000){
    const filename=target+'/'+key+'-encoded.mp3';
    const result=spawnSync("ffmpeg",["-hide_banner","-v","error","-nostdin","-n","-f","wav","-i","pipe:0","-map_metadata","-1","-c:a","libmp3lame","-q:a",key==="radio"?"2":"1","-write_xing","1",filename],{input:original,windowsHide:true});
    if(result.status!==0)throw Error(result.stderr.toString("utf-8"));
    const encoded=fs.readFileSync(filename);
    fs.unlinkSync(filename);
    if(encoded.length>100&&encoded.length<bytes)clip=encoded
  }
  index[key]=[length,clip.length];chunks.push(clip);length+=clip.length
}
if(chunks.length!==54||length>=bank.length)throw Error("Expected a smaller 54-track bank");
fs.writeFileSync(target+"/sound.pack",Buffer.concat(chunks));
fs.writeFileSync("game/bank-light.json",JSON.stringify({length,index},null,2)+"\n");
console.log(JSON.stringify({textures:Object.keys(textures).length,clips:chunks.length,area,lightArea,bites,lightBites,sourceAudio:bank.length,lightAudio:length}))
