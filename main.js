import { SEQUENCES, GestureRecognizer, SequenceTracker, startCamera } from './gestures.js';
import { SURPRISES, renderSurprise } from './surprises.js';

const $=selector=>document.querySelector(selector);
const icon=id=>`<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const actions={
  fist:['握拳','聚拢星尘，调暗彩灯'],
  open:['张开','散开星尘，随机点亮挂饰'],
  pinch:['捏合','拉近镜头，探索最近的挂饰'],
  swipe:['挥动','左右移动手掌，旋转圣诞树'],
  both:['双手张开','洒落礼盒，预览全部惊喜']
};
const steps=i=>SEQUENCES[i].map(g=>actions[g][0]).join(' → ');
const dock=$('#dock'),guide=$('#guide'),gallery=$('#gallery'),card=$('#card'),preview=$('#preview');
const tracker=new SequenceTracker();
let unlocked=new Set();
try {
  const saved=JSON.parse(localStorage.getItem('winter.orbs.1'));
  if(Array.isArray(saved))unlocked=new Set(saved.filter(i=>Number.isInteger(i)&&SURPRISES[i]));
} catch { /* Private browsing still supports session progress. */ }
let scene,sound=false,ctx,master,tipTimer,feedbackTimer,previewTimer,chosen=-1;
const notes={bell:[1046,1568],sparkle:[784,988,1175,1568],pop:[523,784],carol:[659,659,659,0,659,659,659,0,659,784,523,587,659]};
function mute(on){
  sound=on;
  const control=$('#sound');
  control.innerHTML=icon(on?'audio':'muted');
  control.title=on?'静音':'开启音效';
  control.setAttribute('aria-label',control.title);control.setAttribute('aria-pressed',on);
  if(master)master.gain.value=on?1:0;
}
function chime(which='bell') {
  if(!sound || !window.AudioContext)return;
  ctx??=new AudioContext();
  if(!master){master=ctx.createGain();master.connect(ctx.destination);}
  if(ctx.state==='suspended')ctx.resume();
  (notes[which]||notes.bell).forEach((frequency,i)=>{
    if(!frequency)return;
    const start=ctx.currentTime+i*(which==='carol'?.186:.106);
    for(const ratio of [1,2.01]){
      const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=frequency*ratio;
      gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.064/ratio,start+.016);
      gain.gain.exponentialRampToValueAtTime(.0001,start+.91/ratio);
      osc.connect(gain);gain.connect(master);osc.start(start);osc.stop(start+1);
    }
  });
}
$('#sound').onclick=()=>{mute(!sound);chime('sparkle');};
function toast(message){
  const tip=$('#toast');tip.hidden=false;tip.textContent=message;
  clearTimeout(tipTimer);tipTimer=setTimeout(()=>{tip.hidden=true;},3200);
}
function toggleGuide(on){
  guide.hidden=!on;$('#guideToggle').setAttribute('aria-expanded',String(on));
}
$('#guideToggle').onclick=()=>toggleGuide(guide.hidden);
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#guide,#guideToggle'))toggleGuide(false);
});
$('#fullscreen').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{toast('当前浏览器不支持全屏显示');}
};
document.addEventListener('fullscreenchange',()=>{
  const full=!!document.fullscreenElement,button=$('#fullscreen');
  button.innerHTML=icon(full?'exit':'full');button.title=full?'退出全屏':'全屏';button.setAttribute('aria-label',button.title);
});
if(!document.fullscreenEnabled)$('#fullscreen').hidden=true;

Object.entries(actions).forEach(([key,[label,description]],i)=>{
  const button=document.createElement('button');
  button.innerHTML=icon(key)+'<span>'+label+'</span>';button.dataset.key=key;
  button.title=description+'（'+(i+1)+'）'; button.setAttribute('aria-keyshortcuts',String(i+1));
  button.onclick=()=>gesture(key);dock.append(button);
  $('#legend').insertAdjacentHTML('beforeend',`<div>${icon(key)}<b>${label}</b><span>${description}</span></div>`);
});
function refreshCatalog(){
  $('#count').textContent=unlocked.size;
  $('#catalog').innerHTML=SURPRISES.map(({name},i)=>`
    <button class="${unlocked.has(i)?'achieved':''}" data-index="${i}">
      <span>${String(i+1).padStart(2,'0')}</span><b>${name}</b>${unlocked.has(i)?icon('star'):''}
      <small>${steps(i)}</small>
    </button>`).join('');
}
refreshCatalog();
$('#album').onclick=()=>{toggleGuide(false);gallery.showModal();};
$('#gallery .x').onclick=()=>gallery.close();
gallery.onclick=e=>{
  if(e.target===gallery && !e.target.closest('button')){
    const box=gallery.getBoundingClientRect();
    if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)gallery.close();
  }
  const option=e.target.closest('[data-index]');
  if(!option||!scene)return;
  const i=Number(option.dataset.index);gallery.close();reset();
  if(!unlocked.has(i)){chosen=i;progress();}
  showCard(i,unlocked.has(i)?'scene':'wish');scene.highlight(i);
};
function showCard(i,kind) {
  card.hidden=false;
  $('#cardType').textContent=({wish:'圣诞祝福',secret:'深层彩蛋',scene:'彩蛋已点亮'})[kind]+'  ·  '+String(i+1).padStart(2,'0');
  $('#cardTitle').textContent=SURPRISES[i].name;
  renderSurprise($('#cardBody'),i,kind,s=>{
    if(kind==='secret'&&i%3===2)mute(true);
    chime(s);
  });
  $('#cardSteps').textContent=steps(i);
  card.dataset.mode=kind;
  card.getAnimations().forEach(a=>a.cancel());
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    card.animate([{opacity:0,scale:'.95'},{opacity:1,scale:'1'}],{duration:300,easing:'ease-out'});
}
function closeCard(){
  card.hidden=true;$('#cardBody').replaceChildren();
}
function reset(){
  scene?.reset();tracker.reset();closeCard();chosen=-1;
  document.body.classList.remove('zoomed','dimmed');
  $('#sequence').hidden=true;preview.hidden=true;clearTimeout(previewTimer);
  dock.querySelectorAll('.active').forEach(b=>b.classList.remove('active'));
}
$('#closeCard').onclick=reset;
function previewAll(){
  preview.hidden=false;
  $('#preview div').innerHTML=SURPRISES.map((s,i)=>`<span style="--i:${i}">${icon('star')}${s.name}</span>`).join('');
  clearTimeout(previewTimer);previewTimer=setTimeout(()=>{preview.hidden=true;},3000);
}
function progress(){
  const prompt=$('#sequence');
  const names=tracker.steps.map(s=>s.gesture);
  if(chosen<0 && (!names.length||!tracker.candidates.length)){prompt.hidden=true;return;}
  const planned=chosen<0?names:SEQUENCES[chosen];
  const prefix=names.every((g,i)=>g===planned[i])?names.length:0;
  const id=chosen<0?'':SURPRISES[chosen].name+' · ';
  prompt.innerHTML=id+planned.map((g,i)=>`<b class="${i<prefix?'done':''}">${actions[g][0]}</b>`).join(' → ')+(chosen<0?' → …':'');
  prompt.hidden=false;
  if(prefix){
    const bar=document.createElement('i');
    prompt.append(bar);
    const elapsed=Math.max(0,performance.now()-tracker.steps[0].time);
    bar.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],
      {duration:5000,delay:-elapsed,fill:'forwards'});
  }
}
setInterval(()=>{
  if(!tracker.steps.length)return;
  const prev=tracker.steps[0];const check=tracker.expire();
  if(check.failed.length)scene?.shake(check.failed);
  if(prev!==tracker.steps[0])progress();
},100);
function gesture(key,fromCamera=false){
  if(!scene||gallery.open)return;
  const btn=dock.querySelector('[data-key="'+key+'"]');
  dock.querySelectorAll('.active').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');clearTimeout(feedbackTimer);
  feedbackTimer=setTimeout(()=>btn.classList.remove('active'),1050);
  const {matched,failed}=tracker.push(key);
  const index=key==='open'?Math.floor(Math.random()*12):key==='pinch'?(matched>=0?matched:scene.nearest()):-1;
  document.body.classList.toggle('zoomed',key==='pinch');
  if(key!=='swipe')document.body.classList.toggle('dimmed',key==='fist');
  scene.act(key,index,fromCamera);
  if(matched<0){
    if(index>=0)showCard(index,key==='open'?'wish':'secret');
    else if(!card.hidden)closeCard();
  }
  if(key==='both')previewAll();
  if(failed.length)scene.shake(failed);
  if(chosen>=0&&matched!==chosen&&!tracker.candidates.includes(chosen))scene.shake([chosen]);
  if(matched>=0) {
    unlocked.add(matched);refreshCatalog();
    try{localStorage.setItem('winter.orbs.1',JSON.stringify([...unlocked]));}catch{}
    if(key!=='pinch')scene.highlight(matched);
    showCard(matched,'scene');chosen=-1;chime('sparkle');
  } else if(index>=0||key==='both')chime(key==='both'?'carol':'bell');
  progress();
}
document.addEventListener('keydown',e=>{
  if(e.repeat||gallery.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){if(!guide.hidden)toggleGuide(false);else reset();}
  if(/^[1-5]$/.test(e.key))gesture(Object.keys(actions)[+e.key-1]);
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    document.body.classList.remove('zoomed');
    scene?.rotate(e.key==='ArrowRight'?.34:-.34);
  }
});

$('#stage').addEventListener('pointermove',e=>{
  if(e.buttons===1&&Math.abs(e.movementX)>0)document.body.classList.remove('zoomed');
});

const camera=$('#camera'),video=$('#camera video'),start=$('#start'),camText=$('#camText');
let capture;
const recognizer=new GestureRecognizer({
  onGesture:pose=>gesture(pose,true),
  onRotate:delta=>{if(!gallery.open)scene?.rotate(delta);},
  onStatus:g=>{if(capture)camText.textContent=actions[g]?.[0]||'等待手势';}
});
function cameraState(state){
  camera.className='camera '+state;
  const label=state==='live'?'关闭摄像头':state==='busy'?'取消启动':'开启摄像头';
  start.querySelector('span').textContent=label;start.querySelector('use').setAttribute('href',state?'#i-off':'#i-camera');
  camera.setAttribute('aria-label',label);
  camText.textContent=state==='live'?'等待手势':state==='busy'?'正在连接…':'摄像头未开启';
}
function stopCamera(){
  capture?.abort();capture=null;cameraState('');
}
function cameraError(error){
  stopCamera();
  const msg=({NotAllowedError:'摄像头权限未开启',NotReadableError:'摄像头正被占用',NotFoundError:'没有找到摄像头'})[error.name]||error.message;
  toast(msg+'，可用下方按钮体验');
}
async function toggleCamera(){
  if(capture)return stopCamera();
  const controller=new AbortController();capture=controller;cameraState('busy');
  try{
    await startCamera({video,canvas:$('#camera canvas'),recognizer,onError:cameraError,signal:controller.signal});
    if(capture===controller)cameraState('live');
  }catch(error){if(capture===controller)cameraError(error);}
}
start.onclick=camera.onclick=toggleCamera;
window.addEventListener('pagehide',stopCamera);
try{
  const {createScene}=await import('./scene.js');
  scene=createScene($('#stage'),i=>{
    document.body.classList.remove('zoomed');
    chosen=i;tracker.reset();scene.highlight(i);showCard(i,'wish');progress();chime();
  });
  scene.setUnlocked(unlocked);
  $('#loading').hidden=true;
  document.body.classList.add('ready');
  if(new URLSearchParams(location.search).has('test'))window.treeDiagnostics=scene.diagnostics;
}catch(error){
  console.error(error);
  $('#loading span').textContent='场景未能加载，请检查网络和 WebGL 2 支持。';
  const retry=document.createElement('button');retry.textContent='重新加载';retry.onclick=()=>location.reload();$('#loading').append(retry);
}
