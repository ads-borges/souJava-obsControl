'use strict';
const $=id=>document.getElementById(id);
const POSITIONS=[['top-left','Superior esquerdo'],['top-center','Superior centro'],['top-right','Superior direito'],['bottom-left','Inferior esquerdo'],['bottom-center','Inferior centro'],['bottom-right','Inferior direito']];
const COLOR_KEYS=[['primary','Cor principal'],['secondary','Cor secundária'],['background','Fundo'],['text','Texto']];
let draft=null,loaded=false,presets=[],pendingUploads=0;
function notify(message,isError=false){$('feedback').textContent=message;$('feedback').style.color=isError?'#ffb4ab':'#a9dfbc'}
function setStatus(message){$('status').textContent=message}
const clone=o=>JSON.parse(JSON.stringify(o));
function initialControls(){for(const [key,caption] of POSITIONS){const option=document.createElement('option');option.value=key;option.textContent=caption;$('qrPosition').append(option)}
 for(const key of ['speaker','qr','ticker']){
  const root=$(key+'OwnFields');for(const [field,label] of COLOR_KEYS){let wrap=document.createElement('div');wrap.className='color-field';let l=document.createElement('label');l.htmlFor=key+'Color'+field;l.textContent=label;let input=document.createElement('input');input.type='color';input.id=key+'Color'+field;wrap.append(l,input);root.append(wrap)}
  let wrap=document.createElement('div');wrap.className='field';let l=document.createElement('label');l.htmlFor=key+'Coloropacity';l.textContent='Opacidade: ';let output=document.createElement('output');output.id=key+'ColoropacityValue';l.append(output);let input=document.createElement('input');input.type='range';input.min='0';input.max='100';input.id=key+'Coloropacity';wrap.append(l,input);root.append(wrap);
  $(key+'Own').addEventListener('change',()=>{syncOwnDisabled(key)});
  $(key+'Coloropacity').addEventListener('input',()=>{$(key+'ColoropacityValue').textContent=$(key+'Coloropacity').value+'%'});
 }
 $('themeOpacity').addEventListener('input',()=>{$('themeOpacityValue').textContent=$('themeOpacity').value+'%'});
 $('tickerMode').addEventListener('change',()=>updateTickerPositionOptions());
 for(const key of ['speaker','qr','ticker']){
  document.querySelector(`[data-upload="${key}"]`).onclick=()=>$(key+'File').click();
  document.querySelector(`[data-remove="${key}"]`).onclick=()=>{if(!draft)return;const field=key==='speaker'?'photo':'art';draft[key][field]='';$(key+'File').value='';updateImageStatus(key)};
  $(key+'File').addEventListener('change',e=>uploadImage(key,e.target.files?.[0]));
 }
 $('save').onclick=save;
 $('hideAll').onclick=async()=>{for(const key of ['speaker','qr','ticker'])$(key+'Show').checked=false;if(window.hideLive)window.hideLive();await save()};
 $('resetDefault').onclick=()=>loadPreset('default');
 $('applyPreset').onclick=()=>loadPreset($('presetSelect').value);
 $('createPreset').onclick=createPreset;
 $('deletePreset').onclick=deletePreset;
 window.addEventListener('resize',scalePreview);
 new ResizeObserver(scalePreview).observe($('preview'));
}
function scalePreview(){const view=$('preview');const scale=view.clientWidth/1920;$('previewFrame').style.transform=`scale(${scale})`}
function syncOwnDisabled(key){const enabled=$(key+'Own').checked;$(key+'OwnFields').classList.toggle('disabled',!enabled);for(const input of $(key+'OwnFields').querySelectorAll('input'))input.disabled=!enabled}
function updateTickerPositionOptions(preferred){const select=$('tickerPosition'),mode=$('tickerMode').value,old=preferred||select.value;
 select.replaceChildren();const options=mode==='scroll'?[['top','Superior • faixa inteira'],['bottom','Inferior • faixa inteira']]:POSITIONS;
 for(const [value,label] of options){const op=document.createElement('option');op.value=value;op.textContent=label;select.append(op)}
 if(options.some(([value])=>value===old))select.value=old;
 else if(mode==='scroll')select.value=old.startsWith('bottom')?'bottom':'top';
 else select.value=old.startsWith('bottom')?'bottom-center':'top-center';
}
function imageField(key){return key==='speaker'?'photo':'art'}
function updateImageStatus(key){const has=!!draft?.[key]?.[imageField(key)];const label=key==='speaker'?'foto':key==='qr'?'logo':'imagem';const el=$(key+'ImageStatus');el.classList.toggle('has-image',has);
 if(!has&&key==='qr'&&$('qrVariant').value==='styled') {el.textContent='Sem upload: o QR refinado usa a marca central SouJava da referência. Você pode enviar outra logo.';return}if(!has&&key==='ticker'&&$('tickerDesign')?.value!=='legacy'){el.textContent='Sem upload: o acabamento refinado usa a marca SouJava da referência. O anterior continua com fallback simples.';return}
 el.textContent=has?`✓ ${label} enviada. Você pode alternar entre o modelo simples e o ilustrado.`:`Sem ${label}. O modelo simples será exibido automaticamente.`;
}
function render(s){draft=clone(s);
 for(const k of ['primary','secondary','background','text'])$('theme'+k.charAt(0).toUpperCase()+k.slice(1)).value=s.theme[k];
 $('themeOpacity').value=s.theme.opacity;$('themeOpacityValue').textContent=s.theme.opacity+'%';
 for(const key of ['speaker','qr','ticker']){
  $(key+'Show').checked=s[key].show;$(key+'Variant').value=s[key].variant;$(key+'Own').checked=s[key].useOwnColors;
  for(const [field] of COLOR_KEYS)$(key+'Color'+field).value=s[key].colors[field];
  $(key+'Coloropacity').value=s[key].colors.opacity;$(key+'ColoropacityValue').textContent=s[key].colors.opacity+'%';syncOwnDisabled(key);updateImageStatus(key);
 }
 $('speakerName').value=s.speaker.name;$('speakerRole').value=s.speaker.role;
 $('qrUrl').value=s.qr.url;$('qrLabel').value=s.qr.label;$('qrPosition').value=s.qr.position;
 $('tickerText').value=s.ticker.text;$('tickerMode').value=s.ticker.mode;updateTickerPositionOptions(s.ticker.position);
 loaded=true;if(window.renderLive)window.renderLive(s);
}
function collect(){const s=clone(draft);
 for(const k of ['primary','secondary','background','text'])s.theme[k]=$('theme'+k.charAt(0).toUpperCase()+k.slice(1)).value;
 s.theme.opacity=Number($('themeOpacity').value);
 for(const key of ['speaker','qr','ticker']){
  s[key].show=$(key+'Show').checked;s[key].variant=$(key+'Variant').value;s[key].useOwnColors=$(key+'Own').checked;
  for(const [field] of COLOR_KEYS)s[key].colors[field]=$(key+'Color'+field).value;
  s[key].colors.opacity=Number($(key+'Coloropacity').value);
 }
 if(window.collectLive)window.collectLive(s);s.speaker.name=$('speakerName').value;s.speaker.role=$('speakerRole').value;
 s.qr.url=$('qrUrl').value;s.qr.label=$('qrLabel').value;s.qr.position=$('qrPosition').value;
 s.ticker.text=$('tickerText').value;s.ticker.position=$('tickerPosition').value;s.ticker.mode=$('tickerMode').value;
 return s;
}
async function request(url,opts){const response=await fetch(url,opts);let data;try{data=await response.json()}catch(e){data={error:'Resposta inválida'}}if(!response.ok)throw Error(data.error||`Erro HTTP ${response.status}`);return data}
async function save(silent=false){if(!loaded)return false;if(pendingUploads){notify('Aguarde o envio das imagens terminar.',true);return false}
 try{const result=await request('/api/state',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(collect())});draft=clone(result.state);if(!silent)notify('✓ Alterações aplicadas no OBS e salvas no computador.');return true}catch(e){notify('Erro ao aplicar: '+e.message,true);return false}}
async function uploadImage(key,file){if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024){notify('Imagem inválida. Use PNG/JPG/WEBP com no máximo 5 MB.',true);return}
 pendingUploads++;notify('Enviando imagem...');try{
  const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Falha ao ler imagem'));reader.readAsDataURL(file)});
  const result=await request('/api/upload',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data})});
  draft[key][imageField(key)]=result.path;if(!(key==='qr'&&$('qrVariant').value==='styled'))$(key+'Variant').value='illustrated';updateImageStatus(key);notify('Imagem enviada. Clique em “Aplicar alterações” para exibi-la no OBS.');
 }catch(e){notify('Falha no upload: '+e.message,true)}finally{pendingUploads--;$(key+'File').value=''}
}
function renderPresets(selected='default'){$('presetSelect').replaceChildren();const base=document.createElement('option');base.value='default';base.textContent='⭐ Default • visual original';$('presetSelect').append(base);
 for(const item of presets){const op=document.createElement('option');op.value=item.id;op.textContent=item.name;$('presetSelect').append(op)}
 $('presetSelect').value=[...$('presetSelect').options].some(o=>o.value===selected)?selected:'default';
 $('deletePreset').disabled=$('presetSelect').value==='default';
}
async function refreshPresets(selected='default'){const result=await request('/api/bootstrap');presets=result.presets;renderPresets(selected)}
async function createPreset(){const name=$('presetName').value.trim();if(!name){notify('Digite um nome para salvar o perfil.',true);return}if(!(await save(true)))return;
 try{const {preset}=await request('/api/presets',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})});await refreshPresets(preset.id);$('presetName').value='';notify(`✓ Perfil “${preset.name}” salvo. Os textos da live permanecem independentes do tema.`)}catch(e){notify(e.message,true)}}
async function loadPreset(id){try{const data=await request('/api/presets/'+encodeURIComponent(id)+'/apply',{method:'POST'});render(data.state);$('presetSelect').value=id;renderPresets(id);notify(id==='default'?'✓ Visual original restaurado. Seu conteúdo atual foi mantido.':'✓ Perfil carregado. Seu conteúdo atual foi mantido.')}catch(e){notify('Não foi possível carregar o perfil: '+e.message,true)}}
async function deletePreset(){const id=$('presetSelect').value;if(id==='default')return;if(!confirm('Excluir este perfil? O visual atual da transmissão será mantido.'))return;
 try{await request('/api/presets/'+encodeURIComponent(id),{method:'DELETE'});await refreshPresets();notify('Perfil excluído. O Default permanece disponível.')}catch(e){notify(e.message,true)}}
async function bootstrap(){initialControls();scalePreview();try{const data=await request('/api/bootstrap');render(data.state);presets=data.presets;renderPresets();notify('Pronto! Personalize e clique em “Aplicar alterações no OBS”.')}catch(e){notify('Falha ao iniciar: '+e.message,true)}connect()}
function connect(){const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host);
 ws.onopen=()=>setStatus('● OBS conectado');
 ws.onmessage=e=>{try{const d=JSON.parse(e.data);if(d.type==='state'&&!loaded)render(d.state)}catch(err){console.warn(err)}};
 ws.onclose=()=>{setStatus('○ Desconectado');setTimeout(connect,1600)};
}bootstrap();
$('presetSelect').addEventListener('change',()=>{$('deletePreset').disabled=$('presetSelect').value==='default'});
