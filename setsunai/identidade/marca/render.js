// Uso: node render.js [saida]  -> gera todas as peças da marca do canal
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
const OUT=path.resolve(process.argv[2]||path.join(__dirname,'saida'));fs.mkdirSync(OUT,{recursive:true});
const save=(f,d)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+path.join(__dirname,'render.html'));await p.evaluate(()=>window.ready);
const stills=[['logo-fundo-escuro',2000,2000,0,{}],['logo-transparente',2000,2000,0,{transparent:true}],['avatar',1080,1080,0,{}],['banner-youtube',2560,1440,0,{}],['marca-dagua',256,256,0,{}],['zonas-seguras-9x16',1080,1920,0,{}]];
for(const [n,W,H,t,o] of stills){const name=n.startsWith('logo')?'logo':n==='banner-youtube'?'banner':n==='marca-dagua'?'marcaDagua':n==='zonas-seguras-9x16'?'zonas':n;save(path.join(OUT,n+'.png'),await p.evaluate(a=>frame(...a),[name,W,H,t,o]));console.log('ok',n)}
const fps=30,dur=await p.evaluate(()=>SETSUNAI.D.assinatura.dur),N=Math.round(fps*dur),tmp=path.join(OUT,'_q');fs.mkdirSync(tmp,{recursive:true});
for(let i=0;i<N;i++)save(path.join(tmp,`f${String(i).padStart(4,'0')}.png`),await p.evaluate(a=>frame(...a),['assinatura',1080,1920,i/fps]));
await b.close();
// Som: um sino suave (três parciais com decaimento) que entra quando o kanji aparece.
const bell="0.22*sin(2*PI*1318.5*t)*exp(-2.6*t)+0.12*sin(2*PI*1975.5*t)*exp(-3.4*t)+0.07*sin(2*PI*2637*t)*exp(-4.5*t)+0.10*sin(2*PI*659.3*t)*exp(-2*t)";
execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(fps),'-i',path.join(tmp,'f%04d.png'),'-f','lavfi','-t',String(dur),'-i',`aevalsrc=${bell}:s=48000`,
 '-filter_complex','[1:a]adelay=250|250,aformat=channel_layouts=stereo,afade=t=out:st=1.5:d=0.5,apad[a]','-map','0:v','-map','[a]','-t',String(dur),
 '-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-c:a','aac','-b:a','192k','-movflags','+faststart',path.join(OUT,'assinatura-9x16.mp4')]);
execFileSync('ffmpeg',['-y','-loglevel','error','-i',path.join(tmp,'f0050.png').replace('0050',String(N-1).padStart(4,'0')),path.join(OUT,'assinatura-ultimo-quadro.png')]);
fs.rmSync(tmp,{recursive:true});console.log('ok assinatura',N,'quadros');})();
