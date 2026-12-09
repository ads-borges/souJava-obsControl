'use strict';
const QR = require('qrcode');
const fs = require('fs');
const path = require('path');
const {styledQR: legacyQR} = require('./qr-legacy');
const DEFAULT_INKS = {red:'#b90012', gold:'#bd8700', black:'#161616'};
// A bright user-selected ink is darkened rather than allowing a low-contrast symbol.
function safeInk(value, fallback) {
    if (!/^#[\da-f]{6}$/i.test(value || '')) return fallback;
    let rgb=[1,3,5].map(i=>parseInt(value.slice(i,i+2),16));
    const luminance=()=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    while(luminance()>.28)rgb=rgb.map(v=>Math.floor(v*.94));
    return '#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
}
function logoImage(logo, uploadDir) {
    if (/^\/uploads\/[a-f0-9-]{36}\.(png|jpg|webp)$/.test(logo || '') && uploadDir) {
        const file=path.join(uploadDir,path.basename(logo));
        if(fs.existsSync(file)){const ext=path.extname(file).slice(1);return `data:image/${ext==='jpg'?'jpeg':ext};base64,${fs.readFileSync(file).toString('base64')}`}
    }
    return '';
}
async function styledQR(url, options={}) {
    if(options.design==='legacy')return legacyQR(url,options);
    const parsed=new URL(url);if(!['http:','https:'].includes(parsed.protocol))throw Error('URL inválida');
    const q=QR.create(url,{errorCorrectionLevel:'H'}),n=q.modules.size,m=n>65?5:4;
    const configured=options.palette==='wine'?{red:'#870018',gold:'#806000',black:'#161616'}:options.moduleColors||DEFAULT_INKS;
    const inks=Object.fromEntries(Object.entries(DEFAULT_INKS).map(([k,v])=>[k,safeInk(configured[k],v)]));
    const finder=(x,y)=>(x<7&&y<7)||(x>=n-7&&y<7)||(x<7&&y>=n-7);
    let body='';
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        if(!q.modules.get(y,x)||finder(x,y))continue;
        const structural=q.modules.isReserved(y,x);
        const group=(Math.floor(x/3)*11+Math.floor(y/2)*7)%10;
        const fill=structural?inks.black:group<5?inks.black:group<8?inks.red:inks.gold;
        body+=`<rect x="${x+m}" y="${y+m}" width="1" height="1" rx="${structural?0:(n>65?.12:.27)}" fill="${fill}"/>`;
    }
    for(const[x,y]of[[m,m],[n+m-7,m],[m,n+m-7]])body+=`<rect x="${x}" y="${y}" width="7" height="7" rx="1.25" fill="${inks.red}"/><rect x="${x+1}" y="${y+1}" width="5" height="5" rx=".8" fill="white"/><rect x="${x+2}" y="${y+2}" width="3" height="3" rx=".5" fill="${inks.black}"/>`;
    const size=Math.floor(n*(n>65?.15:.25)),cx=m+(n-size)/2,cy=cx;
    const custom=logoImage(options.logo,options.uploadDir);
    body+=`<rect x="${cx-.4}" y="${cy-.4}" width="${size+.8}" height="${size+.8}" rx=".3" fill="white"/>`;
    if(custom)body+=`<image href="${custom}" x="${cx}" y="${cy}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet"/>`;
    else {
        const emblem=fs.readFileSync(path.join(__dirname,'../public/art/soujava-emblem.png')).toString('base64');
        body+=`<image href="data:image/png;base64,${emblem}" x="${cx+size*.27}" y="${cy}" width="${size*.46}" height="${size*.53}"/><text x="${cx+size/2}" y="${cy+size*.76}" text-anchor="middle" font-family="Impact,Arial,sans-serif" font-size="${size*.27}" font-weight="900" letter-spacing="-.03"><tspan fill="${inks.red}">Sou</tspan><tspan fill="${inks.black}">Java</tspan></text><text x="${cx+size/2}" y="${cy+size*.94}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size*.105}" letter-spacing=".11" fill="${inks.black}">BRASÍLIA</text>`;
    }
    // Preserve function modules (e.g. a central alignment pattern in large versions).
    for(let y=Math.floor((n-size)/2);y<Math.ceil((n+size)/2);y++)for(let x=Math.floor((n-size)/2);x<Math.ceil((n+size)/2);x++)if(q.modules.isReserved(y,x))body+=`<rect x="${x+m}" y="${y+m}" width="1" height="1" fill="${q.modules.get(y,x)?inks.black:'white'}"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+m*2} ${n+m*2}" width="${n>65?(n+m*2)*4:400}" height="${n>65?(n+m*2)*4:400}"><rect width="100%" height="100%" fill="white"/>${body}</svg>`;
}
module.exports={styledQR,safeInk};
