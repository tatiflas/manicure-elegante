// Uso: node render.js  -> gera logo, capa, abertura, cartela de capítulo e "Continua…" da série
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
const OUT=path.join(__dirname,'saida');fs.mkdirSync(OUT,{recursive:true});
const save=(f,d)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
// Sons sintetizados (seno com decaimento): g(t0,f,a,d) = nota que começa em t0
const g=(t0,f,a,d)=>`gte(t\\,${t0})*${a}*sin(2*PI*${f}*(t-${t0}))*exp(-${d}*(t-${t0}))`;
const SONS={
 abertura:[g(0,220,.10,.6),g(0,277.2,.07,.6),g(0,329.6,.07,.6),g(1.2,1318.5,.2,2.6),g(1.2,1975.5,.1,3.4),g(1.2,659.3,.12,1.8),g(1.45,440,.09,1.2),g(1.45,554.4,.07,1.2),g(1.45,659.3,.07,1.2)].join('+'),
 capitulo:[g(.1,987.8,.14,3),g(.1,1480,.06,4),g(.1,493.9,.06,2)].join('+'),
 continua:[g(.2,329.6,.10,1.2),g(.2,392,.08,1.2),g(.2,493.9,.07,1.2),g(.9,1174.7,.08,3)].join('+')};
async function video(p,name,opt,file){const fps=30,dur=await p.evaluate(n=>ERA_VOCE.S[n].dur,name),N=Math.round(fps*dur),tmp=path.join(OUT,'_q');fs.mkdirSync(tmp,{recursive:true});
 for(let i=0;i<N;i++)save(path.join(tmp,`f${String(i).padStart(4,'0')}.png`),await p.evaluate(a=>frame(...a),[name,1080,1920,i/fps,opt]));
 execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(fps),'-i',path.join(tmp,'f%04d.png'),'-f','lavfi','-t',String(dur),'-i',`aevalsrc=${SONS[name]}:s=48000`,
  '-filter_complex',`[1:a]aformat=channel_layouts=stereo,afade=t=out:st=${(dur-.4).toFixed(2)}:d=0.4[a]`,'-map','0:v','-map','[a]','-t',String(dur),'-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-c:a','aac','-b:a','192k','-movflags','+faststart',path.join(OUT,file)]);
 fs.rmSync(tmp,{recursive:true});console.log('ok',file,N,'quadros');}
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 await p.goto('file://'+path.join(__dirname,'render.html'));await p.evaluate(()=>window.ready);
 for(const [n,f,W,H,o] of [['logo','logo-era-voce-fundo-escuro',1600,1000,{}],['logo','logo-era-voce-transparente',1600,1000,{transparent:true}],['capa','capa-capitulo-1',1080,1920,{n:1}],['abertura','abertura-ultimo-quadro',1080,1920,{}]]){
  save(path.join(OUT,f+'.png'),await p.evaluate(a=>frame(...a),[n,W,H,n==='abertura'?2.99:0,o]));console.log('ok',f);}
 await video(p,'abertura',{},'abertura-3s.mp4');
 await video(p,'capitulo',{n:1,titulo:'O primeiro encontro'},'cartela-capitulo-1.mp4');
 await video(p,'continua',{proximo:'Capítulo 2 em breve'},'continua-2s.mp4');
 await b.close();
 // Sequência de exemplo: abertura + cartela + continua + assinatura do canal
 const sig=path.join(__dirname,'../../../identidade/marca/saida/assinatura-9x16.mp4');
 const parts=['abertura-3s.mp4','cartela-capitulo-1.mp4','continua-2s.mp4'].map(f=>path.join(OUT,f)).concat(fs.existsSync(sig)?[sig]:[]);
 const args=['-y','-loglevel','error'];parts.forEach(f=>args.push('-i',f));
 args.push('-filter_complex',parts.map((_,i)=>`[${i}:v][${i}:a]`).join('')+`concat=n=${parts.length}:v=1:a=1[v][a]`,'-map','[v]','-map','[a]','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-c:a','aac','-movflags','+faststart',path.join(OUT,'pacote-identidade-demo.mp4'));
 execFileSync('ffmpeg',args);console.log('ok demo');})();
