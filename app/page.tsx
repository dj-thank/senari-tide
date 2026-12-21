"use client";

import {useEffect} from "react";
import {screen,revision} from "./screen";

export default function Page(){
  useEffect(()=>{
    const ship=document.getElementById("ship");
    if(!ship||ship.dataset.boot)return;
    ship.dataset.boot="1";
    const app=window as Window & {
      loaded?:boolean;
      loadTrouble?:(e?:unknown)=>void;
      tidePort?:{clearScreen:()=>Promise<void>;fail:()=>void;canvas?:HTMLCanvasElement;resource:(src:string)=>string};
    };
    let failed=false,graphicsOff=false;
    const params=new URLSearchParams(location.search);
    const button=document.getElementById("lesson") as HTMLButtonElement|null;
    const go=document.getElementById("go"),help=document.getElementById("control");
    app.loadTrouble=(e)=>{
      if(app.loaded||failed)return;
      failed=true;
      if(e)console.warn("出航準備",e instanceof Error?e.message:"一部のデータを読み込めませんでした");
      if(go)go.textContent=graphicsOff?"3D描画を再確認":"軽量で再読込";
      if(help){
        help.setAttribute("role","alert");
        help.textContent=graphicsOff?"WebGL 2 が使えません。別のブラウザで開くか、紹介映像をご覧ください。":
          "読み込みが中断されました。通信を確認して再度お試しください。";
      }
      app.tidePort?.fail();
      if(button){
        button.disabled=false;
        button.onclick=()=>{
          const url=new URL(location.href);
          url.searchParams.delete("watch");
          url.searchParams.set("quality","light");location.replace(url)
        }
      }
      if(app.tidePort)document.getElementById("teaser")?.setAttribute("title","この端末でも紹介映像を再生できます")
    };
    window.addEventListener("error",app.loadTrouble,{once:true});
    const trip=params.get("trip"),train=trip==="rail";
    const welcome=trip==="rail"||trip==="fang"||trip==="night"?trip:"launch";
    const landing=document.querySelector<HTMLImageElement>("#ready");
    const portrait=matchMedia("(max-aspect-ratio: 3/4)");
    const orient=()=>{
      if(landing&&!landing.hidden)landing.src="/"+welcome+(portrait.matches?"-portrait":"")+".jpg"
    };
    orient();portrait.addEventListener("change",orient);
    const source=(name:string)=>name==="three"?"/three.js?v="+revision:"/sail/v26/"+name+".js?v="+revision;
    const load=(name:string,attempt:number)=>new Promise<void>((resolve,reject)=>{
      const element=document.createElement("script");
      // A preload can cache a transient edge miss while a release rolls out.
      element.src=source(name)+(attempt?"&retry="+attempt:"");
      element.async=false; element.onload=()=>resolve();
      element.onerror=()=>{element.remove();reject(Error(name))};
      document.body.appendChild(element)
    });
    async function script(name:string){
      for(const [attempt,delay] of [0,700,2600].entries()){
        if(delay)await new Promise(r=>setTimeout(r,delay));
        if(failed)return;
        try{await load(name,attempt);return}
        catch(error){if(attempt===2)throw error}
      }
    }
    async function prepare(){
      await script("port");
      // A film link should not need WebGL, the map or a 10 MB audio bank.
      await app.tidePort?.clearScreen();
      if(failed)return;
      // One WebGL context, reused by Three. A viewer with no 3D support
      // can still open the guide, public board and both films.
      const canvas=document.createElement("canvas");
      try{
        const gl=canvas.getContext("webgl2",{alpha:false,antialias:false,powerPreference:"high-performance"});
        graphicsOff=!gl||gl.isContextLost()
      }catch{graphicsOff=true}
      if(graphicsOff){
        app.loadTrouble?.();
        await script("logbook");return
      }
      if(app.tidePort)app.tidePort.canvas=canvas;
      // Fetch the main bundle while Three loads. Keep execution ordered and
      // never request the 3D bundle on a film link until playback is closed.
      const code=document.createElement("link");
      code.rel="preload";code.as="script";code.href=source("voyage");
      document.head.appendChild(code);
      for(const src of ["/img/canopy.png",...(train?["/img/industrial_sunset_puresky_4k.jpg","/img/hangetsu-upper.webp","/img/hangetsu-lower.webp"]:[])]){
        const preload=document.createElement("link");
        preload.rel="preload";preload.as="image";preload.crossOrigin="anonymous";preload.href=app.tidePort?.resource(src)||src;
        document.head.appendChild(preload)
      }
      await Promise.all([script("logbook"),script("three")]);
      await app.tidePort?.clearScreen();
      if(!failed)await script("voyage")
    }
    void prepare().catch(app.loadTrouble)
  },[]);
  return <main id="ship" dangerouslySetInnerHTML={{__html:screen}}/>;
}
