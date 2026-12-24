'use strict';
const $=id=>document.getElementById(id);
const allowed=path=>/^\/uploads\/[a-f0-9-]{36}\.(png|jpg|webp)$/.test(path||'');
const rgba=(hex,opacity)=>{const v=hex.replace('#','');return `rgba(${parseInt(v.slice(0,2),16)},${parseInt(v.slice(2,4),16)},${parseInt(v.slice(4,6),16)},${Math.max(0,Math.min(100,opacity))/100})`};
const positions=['top-left','top-center','top-right','bottom-left','bottom-center','bottom-right'];
let oldUrl='';let previousTicker='';let previousMode='';
function colors(s,key){const t=s.theme,c=s[key];if(c.useOwnColors)return c.colors;
 return {primary:t.primary,secondary:t.secondary,background:key==='qr'?'#ffffff':t.background,opacity:key==='speaker'?95:key==='qr'?100:t.opacity,text:key==='qr'?'#0e2135':t.text};
}
let currentState;function apply(s){currentState=s;
 if(window.applyLive)window.applyLive(s);const sp=$('speaker'),q=$('qr'),tk=$('ticker');
 sp.classList.toggle('reference',s.speaker.design!=='legacy');q.classList.toggle('reference',s.qr.design!=='legacy');tk.classList.toggle('reference',s.ticker.design!=='legacy');
 const cs=colors(s,'speaker'),cq=colors(s,'qr'),ct=colors(s,'ticker');
 sp.style.setProperty('--frame-shadow',s.speaker.useOwnColors?cs.secondary:'#850007');sp.style.setProperty('--frame',s.speaker.useOwnColors?cs.secondary:'#a90008');sp.style.setProperty('--speaker-secondary',cs.secondary);sp.style.setProperty('--speaker-accent',cs.primary);sp.style.setProperty('--speaker-bg',rgba(cs.background,cs.opacity));sp.style.setProperty('--speaker-text',cs.text);
 sp.style.setProperty('--speaker-illustrated-text',s.speaker.useOwnColors?cs.text:'#141922');
 // Keep the default illustrated card light; fully custom backgrounds remain possible using own colors.
 if((s.speaker.variant==='decorated'||s.speaker.variant==='illustrated'&&allowed(s.speaker.photo))&&!s.speaker.useOwnColors)sp.style.setProperty('--speaker-bg',s.speaker.design!=='legacy'?'#ffffff':'rgba(255,255,255,.97)');
 q.style.setProperty('--qr-red',s.qr.palette==='wine'?'#870018':s.qr.moduleColors?.red||'#b80010');q.style.setProperty('--qr-secondary',cq.secondary);q.style.setProperty('--qr-accent',cq.primary);q.style.setProperty('--qr-bg',rgba(cq.background,cq.opacity));q.style.setProperty('--qr-text',cq.text);
 tk.style.setProperty('--notice-shadow',s.ticker.useOwnColors?ct.secondary:'#9b0009');tk.style.setProperty('--notice-red',s.ticker.useOwnColors?ct.secondary:'#ba000d');tk.style.setProperty('--ticker-secondary',ct.secondary);tk.style.setProperty('--ticker-accent',ct.primary);tk.style.setProperty('--ticker-bg',rgba(ct.background,ct.opacity));tk.style.setProperty('--ticker-text',ct.text);
 tk.style.setProperty('--ticker-illustrated-text',s.ticker.useOwnColors?ct.text:'#17202b');
 if(s.ticker.variant==='illustrated'&&(allowed(s.ticker.art)||s.ticker.design!=='legacy')&&!s.ticker.useOwnColors)tk.style.setProperty('--ticker-bg','rgba(255,255,255,.97)');
 $('speakerHandle').textContent=s.speaker.handle||'';$('speakerName').textContent=s.speaker.name;$('speakerRole').textContent=s.speaker.role;
 const photo=allowed(s.speaker.photo)?s.speaker.photo:'';if(photo)$('speakerPhoto').src=photo;
 sp.classList.toggle('decorated',s.speaker.variant==='decorated');sp.classList.toggle('illustrated',s.speaker.variant==='illustrated'&&!!photo);sp.classList.toggle('visible',!!s.speaker.show);
 q.dataset.position=positions.includes(s.qr.position)?s.qr.position:'bottom-right';
 const logo=allowed(s.qr.art)?s.qr.art:'';if(logo)$('qrArt').src=logo;else $('qrArt').removeAttribute('src');
 q.classList.toggle('styled',s.qr.variant==='styled');q.classList.toggle('illustrated',s.qr.variant==='styled'||s.qr.variant==='illustrated'&&!!logo);q.classList.toggle('visible',!!s.qr.show);
 $('qrLabel').textContent=s.qr.label;document.querySelector('.qr-brand span').textContent=s.branding.text;document.querySelector('.notice-brand').textContent=s.branding.text;
 const validUrl=(()=>{try{return ['http:','https:'].includes(new URL(s.qr.url).protocol)}catch(e){return false}})();
 const qrKey=JSON.stringify([s.qr.url,s.qr.variant,s.qr.art,s.qr.palette,s.qr.design,s.qr.moduleColors]);if(validUrl&&qrKey!==oldUrl){oldUrl=qrKey;$('qrImage').src='/api/qr?url='+encodeURIComponent(s.qr.url)+(s.qr.variant==='styled'?'&style=styled&v='+encodeURIComponent(qrKey):'')}
 if(!validUrl){oldUrl='';$('qrImage').removeAttribute('src')}
 const mode=s.ticker.mode==='static'?'static':'scroll';
 const pos=mode==='scroll'?(s.ticker.position.startsWith('bottom')?'bottom':'top'):(positions.includes(s.ticker.position)?s.ticker.position:s.ticker.position==='bottom'?'bottom-center':'top-center');
 tk.className='ticker '+mode+(s.ticker.design!=='legacy'?' reference':'');tk.dataset.position=pos;
 const art=allowed(s.ticker.art)?s.ticker.art:'';if(art)$('tickerArt').src=art;
 tk.classList.toggle('illustrated',mode==='static'&&s.ticker.variant==='illustrated'&&(!!art||s.ticker.design!=='legacy'));if(!art)$('tickerArt').removeAttribute('src');
 tk.classList.toggle('visible',!!s.ticker.show);
 if(previousTicker!==s.ticker.text||previousMode!==mode){$('marqueeA').textContent=s.ticker.text;$('marqueeB').textContent=s.ticker.text;
 $('tickerStaticText').textContent=s.ticker.text;const [lead,...secondary]=s.ticker.text.split('\n');$('noticeLead').textContent=lead;$('noticeSecondary').textContent=secondary.join('\n');
 const track=$('marqueeTrack');track.style.animation='none';void track.offsetWidth;track.style.animation='';
 previousTicker=s.ticker.text;previousMode=mode;
 }
 requestAnimationFrame(()=>{composeV2();if(window.fitReference)window.fitReference()});
}
function composeV2(){const s=currentState;if(!s)return;const q=$('qr'),t=$('ticker'),sp=$('speaker');t.style.maxWidth='';t.style.top='';t.style.bottom='';sp.style.maxWidth='';q.style.width='';if(s.qr.variant==='styled'&&s.qr.design!=='legacy'&&$('qrImage').naturalWidth>400){const small=innerWidth<=1400;q.style.width=($('qrImage').naturalWidth*(small?.75:1)+(small?24:36))+'px'}if(!s.qr.show)return;const r=q.getBoundingClientRect();const overlaps=b=>b.left<r.right+16&&b.right>r.left-16&&b.top<r.bottom+16&&b.bottom>r.top-16;for(const [node,active]of [[t,s.ticker.show&&s.ticker.mode==='static'],[sp,s.speaker.show]]){if(!active)continue;let b=node.getBoundingClientRect();if(!overlaps(b))continue;const leftSpace=r.left-b.left-20;if(leftSpace>=280)node.style.maxWidth=leftSpace+'px';else if(node===t){const top=s.ticker.position.startsWith('top');node.style[top?'top':'bottom']=(top?r.bottom+18:innerHeight-r.top+18)+'px';node.style[top?'bottom':'top']='auto'}}}
function finishComposition(){composeV2();if(window.fitReference)window.fitReference()}window.addEventListener('resize',finishComposition);$('qrImage').addEventListener('load',finishComposition);for(const node of [$('speaker'),$('qr'),$('ticker')])node.addEventListener('transitionend',finishComposition);
function connect(){const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);
 ws.onmessage=e=>{try{const data=JSON.parse(e.data);if(data.type==='state')apply(data.state);if(data.type==='chat'&&window.receiveChat)window.receiveChat(data)}catch(err){console.warn(err)}};
 ws.onclose=()=>setTimeout(connect,1500);
}connect();
