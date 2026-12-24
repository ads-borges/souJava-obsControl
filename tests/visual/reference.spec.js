const {test, expect}=require('@playwright/test');
const sharp=require('sharp');
const fs=require('fs');
const crypto=require('crypto');
const jsQR=require('jsqr');
const BASE='http://127.0.0.1:3138';
const OUTPUT='docs/capturas/refinamento';
async function state(request){return (await request.get(BASE+'/api/state')).json()}
async function apply(request,s){await request.post(BASE+'/api/state',{data:s})}
async function ready(page){await page.waitForTimeout(700);await page.evaluate(()=>window.fitReference());await page.waitForTimeout(100)}
async function inside(page,selector){const b=await page.locator(selector).boundingBox();expect(b.x).toBeGreaterThanOrEqual(0);expect(b.y).toBeGreaterThanOrEqual(0);const size=page.viewportSize();expect(b.x+b.width).toBeLessThanOrEqual(size.width+1);expect(b.y+b.height).toBeLessThanOrEqual(size.height+1)}
for(const [width,height] of [[1920,1080],[1280,720]])test(`componentes isolados e composição refinada ${width}`,async({page,request})=>{
 fs.mkdirSync(OUTPUT,{recursive:true});
 await page.setViewportSize({width,height});
 await request.post(BASE+'/api/presets/default/apply');
 const s=await state(request);
 s.speaker.show=false;s.ticker.show=false;s.qr.show=false;s.chat.show=false;s.highlight.show=false;
 for(const k of ['speaker','qr','ticker'])s[k].design='reference';
 s.speaker.name='Borges';s.speaker.handle='@adsborges';s.speaker.role='Coordenador da Comunidade SouJava Brasília • Senior Java Developer';
 s.speaker.variant='decorated';s.speaker.photo='';s.speaker.show=true;
 await apply(request,s);await page.goto(BASE+'/overlay.html');await ready(page);
 await expect(page.locator('#speaker')).toHaveClass(/reference/);await inside(page,'#speaker');
 await page.locator('#speaker').screenshot({path:`${OUTPUT}/lower-third-${width}.png`,omitBackground:true});
 const photo=await sharp('docs/referencias-visuais/lowerThirdsImage.png').extract({left:80,top:80,width:490,height:490}).png().toBuffer();
 const upload=await(await request.post(BASE+'/api/upload',{data:{data:'data:image/png;base64,'+photo.toString('base64')}})).json();
 s.speaker.photo=upload.path;s.speaker.variant='illustrated';s.speaker.role='Coordenador da Comunidade SouJava Brasília\nSenior Java Developer';
 await apply(request,s);await ready(page);await inside(page,'#speaker');
 await page.locator('#speaker').screenshot({path:`${OUTPUT}/lower-third-foto-${width}.png`,omitBackground:true});
 s.speaker.show=false;s.ticker.show=true;s.ticker.mode='static';s.ticker.variant='illustrated';s.ticker.art='';s.ticker.position='bottom-left';
 s.ticker.text='Mensagem rápida para a transmissão\nUse este espaço para comunicados curtos, recados e lembretes.';
 await apply(request,s);await ready(page);await inside(page,'#ticker');
 await expect(page.locator('#noticeSecondary')).toHaveText('Use este espaço para comunicados curtos, recados e lembretes.');
 await page.locator('#ticker').screenshot({path:`${OUTPUT}/aviso-${width}.png`,omitBackground:true});
 s.ticker.show=false;s.qr.show=true;s.qr.variant='styled';s.qr.art='';s.qr.palette='classic';s.qr.position='bottom-right';s.qr.url='https://soujava.org.br/brasilia';s.qr.label='';
 await apply(request,s);await ready(page);await inside(page,'#qr');
 await expect(page.locator('#qr .qr-brand')).toBeHidden();
 const svg=await(await request.get(BASE+await page.locator('#qrImage').getAttribute('src'))).text();expect(svg).toContain('BRASÍLIA');expect(svg).toContain('data:image/png;base64');
 await page.locator('#qr').screenshot({path:`${OUTPUT}/qr-${width}.png`,omitBackground:true});
 // Decode pixels from the actual browser display, including adaptive dense sizing.
 for(const url of ['https://soujava.org.br/brasilia','https://example.org/transmissao?descricao='+('java-comunidade-brasilia-').repeat(14)]){s.qr.url=url;await apply(request,s);await ready(page);const png=await page.locator('#qrImage').screenshot();const {data,info}=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true});expect(jsQR(new Uint8ClampedArray(data),info.width,info.height)?.data).toBe(url)}
 s.qr.url='https://soujava.org.br/brasilia';
 // A complete OBS scene with the new chat lanes still available.
 s.speaker.show=true;s.ticker.show=true;s.ticker.position='top-left';s.ticker.text='Próximo encontro da comunidade\nAcompanhe a programação e participe!';s.chat.show=true;
 await apply(request,s);await request.post(BASE+'/api/chat/demo',{data:{text:'Java em Brasília!'}});await ready(page);
 await expect(page.locator('#liveChat')).toBeVisible();await page.screenshot({path:`${OUTPUT}/composicao-${width}.png`,omitBackground:true});
 // Long user input never crosses the shape; data remain complete.
 s.qr.show=false;s.ticker.show=false;s.speaker.name='Nome muito extenso de participante da comunidade de desenvolvedores Java em Brasília';s.speaker.handle='@usuario_com_identificacao_longa_para_teste_visual';s.speaker.role='Cargo e descrição completos da pessoa palestrante com múltiplas responsabilidades e atividades na comunidade de desenvolvedores Java em Brasília';
 await apply(request,s);await ready(page);await inside(page,'#speaker');
 for(const id of ['speakerName','speakerHandle','speakerRole']){const parent=await page.locator('.speaker-details').boundingBox(),b=await page.locator('#'+id).boundingBox();expect(b.x+b.width).toBeLessThanOrEqual(parent.x+parent.width+1);expect(b.y+b.height).toBeLessThanOrEqual(parent.y+parent.height+1)}
 await page.locator('#speaker').screenshot({path:`${OUTPUT}/texto-longo-${width}.png`,omitBackground:true});
 // Default/simple output is identical across the two ornamental finishes.
 s.speaker.name='Nome do palestrante';s.speaker.role='Software Engineer • SouJava Brasília';s.speaker.variant='simple';s.chat.show=false;
 await apply(request,s);await ready(page);const original=await page.locator('#speaker').screenshot({omitBackground:true});
 s.speaker.design='legacy';await apply(request,s);await ready(page);const fallback=await page.locator('#speaker').screenshot({omitBackground:true});
 expect(crypto.createHash('sha256').update(original).digest('hex')).toBe(crypto.createHash('sha256').update(fallback).digest('hex'));
});
