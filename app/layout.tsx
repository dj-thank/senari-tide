import type { Metadata, Viewport } from "next";
import "./globals.css";

const title="潮の終点 ｜ 瀬鳴島・水没線 17";
const description="舟から落日特急へ。巨鰐の瀬を抜け、追ってくる大蛾の翅を撃て。スマホ・PCで遊べる登録不要のガンシューティング。ひとりで挑むもよし、友だちやAIとふたりで乗り込むもよし。";
const poster={url:"/trailer-poster.jpg",width:1920,height:1080,alt:"夕暮れの鉄橋を走る落日特急に、巨大な蛾が迫る。潮の終点"};
export const metadata:Metadata = {
  ...(process.env.PUBLIC_SITE_URL ? {metadataBase:new URL(process.env.PUBLIC_SITE_URL)} : {}),
  title,description:description+" Trailer audio by elevenlabs.io",
  icons:{icon:"/favicon.svg",apple:"/apple-touch-icon.png"},
  openGraph:{title,description,type:"website",locale:"ja_JP",images:[poster]},
  twitter:{card:"summary_large_image",title,description,images:[poster]}
};
export const viewport:Viewport = { width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#0c1a18" };
// This runs in the server-rendered shell even if a framework module could
// not be fetched. Never restart a hydrated page or a game in progress.
const bootstrapRecovery=`(()=>{
  const pending=()=>!document.getElementById('ship')?.dataset.boot&&!window.tidePort&&!window.loaded;
  let retry=0;
  function help(){
    if(!pending())return;
    const button=document.getElementById('lesson'),label=document.getElementById('go');
    if(!button||!label)return;
    label.textContent='もう一度読み込む';
    button.disabled=false;
    button.addEventListener('click',()=>{if(pending())location.reload()},{once:true});
  }
  function miss(){
    if(retry||!pending())return;
    retry=setTimeout(()=>{
      if(!pending())return;
      try{
        const key='senari-module-retry',now=Date.now();
        if(navigator.onLine&&now-Number(sessionStorage.getItem(key)||0)>90000){
          sessionStorage.setItem(key,String(now));
          location.reload();return
        }
      }catch{}
      help()
    },3200)
  }
  window.addEventListener('error',e=>{
    const el=e.target;
    const asset=el?.tagName==='SCRIPT'?el.src:el?.rel==='modulepreload'?el.href:'';
    if(asset?.startsWith(location.origin+'/_next/static/')||String(e.message||'').includes('/_next/static/'))miss()
  },true);
  window.addEventListener('vite:preloadError',miss);
  window.addEventListener('unhandledrejection',e=>{
    if(String(e.reason?.message||'').includes('/_next/static/'))miss()
  });
  setTimeout(help,20000)
})();`;
export default function RootLayout({children}: Readonly<{children:React.ReactNode}>) {
  return <html lang="ja"><body><script dangerouslySetInnerHTML={{__html:bootstrapRecovery}}/>{children}</body></html>;
}
