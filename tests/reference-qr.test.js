const {test}=require('node:test');
const assert=require('node:assert/strict');
const {styledQR,safeInk}=require('../lib/qr');
const sharp=require('sharp');
const jsQR=require('jsqr');
const fs=require('fs');
const os=require('os');
const path=require('path');

test('QR refinado: URLs curtas/longas, marca central, customização e tamanhos de OBS',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'soujava-reference-qr-'));
 try{
 const logo='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa.png';
 await sharp('public/art/soujava-emblem.png').png().toFile(path.join(dir,logo));
 const urls=['https://soujava.org.br/brasilia','https://example.com/a','https://youtube.com/watch?v=abcdefghijk','https://example.org/evento?cidade=Bras%C3%ADlia&trilha=Java&inscricao=1234567890','https://example.org/transmissao?descricao='+('java-comunidade-brasilia-').repeat(14)];
 let total=0;
 for(const url of urls)for(const width of (url.length>200?[333,444,555,666]:[220,250,335,374]))for(const custom of [false,true]){
 const svg=await styledQR(url,{logo:custom?'/uploads/'+logo:'',uploadDir:dir,moduleColors:{red:'#ac1230',gold:'#ffcc00',black:'#111a23'}});
 const {data,info}=await sharp(Buffer.from(svg)).resize(width,width).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 assert.equal(jsQR(new Uint8ClampedArray(data),info.width,info.height)?.data,url,`QR ${width}px logo=${custom} URL ${url.length} chars`);
 assert.deepEqual([...data.subarray(0,4)],[255,255,255,255]);
 assert.match(svg,/viewBox="0 0/);if(!custom)assert.match(svg,/BRASÍLIA/);total++;
 }
 assert.equal(total,40);
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});
test('QR: contraste protegido, entrada de cor inválida e modelo anterior disponíveis',async()=>{
 assert.notEqual(safeInk('#ffffff','#161616'),'#ffffff');assert.equal(safeInk('url(https://evil.test)','#161616'),'#161616');
 const svg=await styledQR('https://example.org',{design:'legacy'});assert.match(svg,/<svg/);assert.doesNotMatch(svg,/BRASÍLIA/);
});
