'use strict';
(()=>{
const el=id=>document.getElementById(id);let config,data={messages:[],highlight:null},lastFeature='';
window.applyLive=s=>{config=s;draw()};window.receiveChat=d=>{data=d;draw()};
function anchor(node,pos){node.dataset.position=pos;node.style.top=pos.startsWith('top')?'85px':'auto';node.style.bottom=pos.startsWith('bottom')?'85px':'auto'}
function draw(){if(!config)return;const c=config.chat,h=config.highlight,root=el('liveChat');root.style.width=c.width+'vw';root.style.maxHeight=c.height+'vh';const scale=innerWidth/1920;root.style.fontSize=Math.min(c.font*scale,(innerHeight*c.height/100-6*scale*(c.max-1))/(c.max*4.2))+'px';root.style.setProperty('--chat-pad',6*scale+'px');root.style.setProperty('--chat-bg',rgba(c.color,c.opacity));root.style.color=c.text;root.style.setProperty('--lines',c.lines);root.classList.toggle('no-animation',!c.animate);anchor(root,c.position);
const messages=c.show?data.messages.filter(m=>Date.now()-m.receivedAt<c.ttl*1000).slice(-c.max):[];
for(const child of [...root.children])if(!messages.some(m=>m.id===child.dataset.id)){child.classList.add('leaving');setTimeout(()=>child.remove(),c.animate?400:0)}
for(const m of messages){if([...root.children].some(n=>n.dataset.id===m.id))continue;const card=document.createElement('article');card.dataset.id=m.id;const name=document.createElement('strong'),text=document.createElement('div');name.textContent=(m.demo?'DEMO · ':'')+m.author;text.textContent=m.text;if(c.avatar&&m.avatar){const img=document.createElement('img');img.src=m.avatar;img.alt='';img.referrerPolicy='no-referrer';card.append(img)}card.append(name,text);root.append(card)}
const feature=el('highlight'),m=h.show?data.highlight:null;feature.classList.toggle('visible',!!m);anchor(feature,h.position);el('featureBrand').textContent=config.branding.text; if(m){el('featureAuthor').textContent=(m.demo?'DEMO · ':'')+m.author;el('featureText').textContent=m.text;el('featureText').classList.toggle('long',m.text.length>350);el('featureAvatar').hidden=!m.avatar;if(m.avatar)el('featureAvatar').src=m.avatar;if(lastFeature!==m.id){feature.classList.remove('visible');requestAnimationFrame(()=>feature.classList.add('visible'))}}lastFeature=m?.id||'';
// Find a clear lane around the existing v2 elements. Prefer the requested anchor.
const occupied=['speaker','qr','ticker'].filter(k=>config[k].show).map(k=>document.getElementById(k).getBoundingClientRect());
for(const node of [feature,root]){if(node===feature&&!m||node===root&&!messages.length)continue;const pos=node.dataset.position;const box=node.getBoundingClientRect(),w=box.width,ht=box.height;
const desiredX=pos.endsWith('right')?innerWidth-w-32:pos.endsWith('center')?(innerWidth-w)/2:32;
const desiredY=pos.startsWith('bottom')?innerHeight-75-ht:75;
const xs=[desiredX,32,innerWidth-w-32,(innerWidth-w)/2];const ys=[desiredY,75,innerHeight-75-ht,...occupied.flatMap(r=>[r.top-ht-18,r.bottom+18])];
const candidates=xs.flatMap(x=>ys.map(y=>({x,y,score:Math.abs(y-desiredY)+Math.abs(x-desiredX)*2}))).filter(p=>p.x>=0&&p.x+w<=innerWidth&&p.y>=70&&p.y+ht<=innerHeight-70).sort((a,b)=>a.score-b.score);
const place=candidates.find(p=>!occupied.some(r=>p.x<r.right+12&&p.x+w>r.left-12&&p.y<r.bottom+12&&p.y+ht>r.top-12));
node.style.visibility=place?'visible':'hidden';if(place){node.style.left=place.x+'px';node.style.right='auto';node.style.top=place.y+'px';node.style.bottom='auto';node.style.translate='none';occupied.push({left:place.x,right:place.x+w,top:place.y,bottom:place.y+ht})}}


}
function rgba(hex,a){return `rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${a/100})`}
let scrollDirection=1;setInterval(()=>{draw();const t=el('featureText');if(t.scrollHeight>t.clientHeight){t.scrollTop+=scrollDirection;if(t.scrollTop+t.clientHeight>=t.scrollHeight)scrollDirection=-1;if(t.scrollTop<=0)scrollDirection=1}},150);
})();
