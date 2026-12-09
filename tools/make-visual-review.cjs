'use strict';
const fs=require('fs');
const sharp=require('sharp');
const root='docs/capturas/refinamento';
const entries=[
 ['LowerThird.png','lower-third','Lower Third sem foto',{left:35,top:305,width:1610,height:380}],
 ['lowerThirdsImage.png','lower-third-foto','Lower Third com foto',{left:20,top:43,width:2020,height:577}],
 ['StaticTicket.png','aviso','Aviso estático',{left:10,top:125,width:2030,height:445}],
 ['qrCode.png','qr','QR estilizado',null]
];
(async()=>{
 let html='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Revisão visual — SouJava v3</title><style>body{font:16px system-ui;background:#131b26;color:#e9eef5;margin:32px}h1{color:#f0bf29}p{max-width:1000px;line-height:1.5;color:#bfcbd9}section{margin:45px 0}.pair{display:grid;grid-template-columns:1fr 1fr;gap:24px}figure{margin:0}figcaption{margin-bottom:12px}img{width:100%;background:repeating-conic-gradient(#222d3a 0 25%,#1b2532 0 50%) 0/20px 20px;border-radius:8px}a{color:#ffcf4a}@media(max-width:900px){.pair{grid-template-columns:1fr}}</style><h1>Referências e componentes refinados</h1><p>Esquerda: recorte da referência original. Direita: captura individual real do overlay em 1920×1080. Textos, URL, imagens e cores continuam dinâmicos. A foto nas capturas é reutilizada da referência somente para este ensaio visual, sem cadastrar palestrante real nem substituir uploads do usuário.</p>';
 for(const [file,id,title,crop]of entries){
  let source=sharp('docs/referencias-visuais/'+file);if(crop)source=source.extract(crop);
  await source.png().toFile(`${root}/referencia-${id}.png`);
  const left=await sharp(`${root}/referencia-${id}.png`).resize(780,480,{fit:'inside'}).toBuffer();
  const right=await sharp(`${root}/${id}-1920.png`).resize(780,480,{fit:'inside'}).toBuffer();
  const lm=await sharp(left).metadata(),rm=await sharp(right).metadata();const h=Math.max(lm.height,rm.height)+24;
  await sharp({create:{width:1600,height:h,channels:4,background:'#18222e'}}).composite([{input:left,left:10,top:Math.floor((h-lm.height)/2)},{input:right,left:810,top:Math.floor((h-rm.height)/2)}]).png().toFile(`${root}/comparacao-${id}.png`);
  html+=`<section><h2>${title}</h2><div class="pair"><figure><figcaption>Referência original</figcaption><img src="capturas/refinamento/referencia-${id}.png"></figure><figure><figcaption>Overlay refinado — 1080p</figcaption><img src="capturas/refinamento/${id}-1920.png"></figure></div><p><a href="capturas/refinamento/${id}-1280.png">Ver captura em 1280×720</a> · <a href="capturas/refinamento/comparacao-${id}.png">Comparação lado a lado em PNG</a></p></section>`;
 }
 html+='<h2>Composição e textos longos</h2>';for(const width of [1920,1280])html+=`<p><a href="capturas/refinamento/composicao-${width}.png">Composição ${width}</a> · <a href="capturas/refinamento/texto-longo-${width}.png">Texto longo ${width}</a></p>`;
 html+='<p>Diferença deliberada do QR: os módulos codificam uma URL real. A matriz artística original e os símbolos dentro dos localizadores não são copiados, para preservar leitura e quiet zone. O símbolo denso cresce automaticamente; o acabamento anterior permanece selecionável.</p></html>';
 fs.writeFileSync('docs/REVISAO_VISUAL.html',html);
})();
