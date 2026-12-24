const {chromium}=require(process.env.PLAYWRIGHT_CORE || 'playwright-core');const fs=require('fs');
(async()=>{const [,,lang,w,n]=process.argv,W=+w,N=+n,dir=`${__dirname}/fr-${lang}`;fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({channel:'chrome'});const p=await b.newPage({viewport:{width:360,height:640},deviceScaleFactor:2});
await p.goto('file://'+__dirname+'/film.html?l='+lang,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);const T=await p.evaluate(()=>DUR)*30;
const a=Math.floor(T*W/N),z=Math.floor(T*(W+1)/N);
for(let i=a;i<z;i++){await p.evaluate(t=>seek(t),i/30);await p.screenshot({path:`${dir}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:96})}
process.exit(0)})(); // closing Chrome can hang; every frame is already on disk
