// 先启动 Python 静态服务器。此处仅向隔离的 Playwright 浏览器注入测试视频流。
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SEQUENCES } from '../gestures.js';
import { SURPRISES } from '../surprises.js';
const { chromium }=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({
  channel: process.env.PW_CHANNEL || (process.platform==='win32'?'msedge':undefined),
  args:['--enable-unsafe-swiftshader']
});
const base=process.env.TREE_URL || 'http://127.0.0.1:8000/';
const failures=[];
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},permissions:[]});
  page.on('pageerror',e=>failures.push(String(e)));
  page.on('requestfailed',r=>console.warn('网络请求失败',r.url(),r.failure()?.errorText));
  page.on('console',m=>{
    if(m.type()!=='error')return;
    // Emscripten routes native stderr (even this CPU initialization INFO) through console.error.
    if(m.text()==='INFO: Created TensorFlow Lite XNNPACK delegate for CPU.'){
      console.log('MediaPipe',m.text());return;
    }
    failures.push(m.location().url+' '+m.text());
  });
  // 禁止测试触发真实硬件，默认模拟用户拒绝授权。
  await page.addInitScript(()=>{
    Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,writable:true,
      value:async()=>{throw new DOMException('模拟拒绝','NotAllowedError')}});
  });
  const state=()=>page.evaluate(()=>window.treeDiagnostics());
  const shown=selector=>page.locator(selector).isVisible();
  const text=selector=>page.locator(selector).innerText();
  const key=name=>page.keyboard.press(name);
  const reset=()=>key('Escape');
  const click=selector=>page.locator(selector).click();
  const delay=ms=>page.waitForTimeout(ms);
  const boot=async()=>{
    await page.goto(new URL('?test',base).href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!window.treeDiagnostics);
    await page.evaluate(()=>document.fonts.ready);
  };
  await boot();
  const initial=await state();
  assert.equal(initial.bulbs,200);assert.equal(initial.anchors.length,12);
  const maxGap=Math.max(...initial.anchors.flatMap(a=>[a.anchorError, Math.abs(a.closestGap), Math.abs(a.gap)]));
  assert.ok(maxGap<1e-5);
  console.log('200 盏灯，12 个挂点对实际锥面三角形的最大误差',maxGap);
  await click('#guideToggle');assert.equal(await shown('#guide'),true);
  await reset();assert.equal(await shown('#guide'),false);
  await click('#start');
  assert.match(await text('#toast'),/权限/);
  assert.equal(await page.evaluate(()=>document.querySelector('video').srcObject),null);
  await click('#sound');assert.equal(await page.getAttribute('#sound','aria-pressed'),'true');
  await click('#sound');
  const {x,y}=initial.anchors[3];
  await page.mouse.click(x,y);
  assert.equal(await text('#cardTitle'),SURPRISES[3].name);
  await click('#closeCard');
  await click('[data-key=fist]');
  await page.waitForFunction(()=>treeDiagnostics().shade<.25);
  await click('[data-key=open]');
  await page.waitForFunction(()=>treeDiagnostics().scatter>.8);
  assert.equal(await page.getAttribute('#card','data-mode'),'wish');
  await click('[data-key=pinch]');
  assert.equal(await page.getAttribute('#card','data-mode'),'scene');
  assert.equal(await text('#cardTitle'),SURPRISES[0].name);
  assert.equal((await state()).zoom,0);
  await reset();
  await key('4');
  await page.waitForFunction(()=>Math.abs(treeDiagnostics().angle)>.65);
  await reset();
  await key('5');
  assert.ok((await state()).burst);assert.equal(await page.locator('#preview span').count(),12);
  await delay(2700);assert.ok((await state()).burst);
  await delay(520);assert.ok(!(await state()).burst);assert.ok(!(await shown('#preview')));
  await reset();
  // 在页面上实等超过五秒，验证超时失配不会点亮第三枚。
  await key('1');await delay(5120);await key('3');
  assert.equal(await page.getAttribute('#card','data-mode'),'secret');
  assert.equal(await text('#count'),'1');
  await reset();
  console.log('手势按钮、深层彩蛋、3 秒重聚、5 秒超时及摄像头拒绝回退通过');
  const keys=['fist','open','pinch','swipe','both'];
  for(const [i,sequence] of SEQUENCES.entries()){
    await reset();
    for(const gesture of sequence)await key(String(keys.indexOf(gesture)+1));
    assert.equal(await text('#cardTitle'),SURPRISES[i].name);
    assert.equal(await page.getAttribute('#card','data-mode'),'scene');
    await click('.gct-stage');
  }
  assert.equal(await text('#count'),'12');
  await boot();
  assert.equal(await text('#count'),'12');
  for(let i=0;i<12;i++){
    await click('#album');await click('[data-index="'+i+'"]');
    assert.equal(await text('#cardTitle'),SURPRISES[i].name);
    await key('3');
    assert.equal((await state()).zoom,i);
    assert.equal(await page.getAttribute('#card','data-mode'),'secret');
    assert.ok(await shown(i%3===0?'.gct-ascii':i%3===1?'.gct-question':'.gct-waves'));
    if(i%3!==0)await click('#cardBody button');
    if(i%3===2)assert.equal(await page.getAttribute('#sound','aria-pressed'),'true');
    await reset();
  }
  console.log('12 组序列、微场景、图鉴持久化、重播、字符画、冷笑话及音效按钮通过');
  for(const [width,height] of [[375,667],[390,844],[820,1180],[667,375],[1280,720]]){
    await page.setViewportSize({width,height});await delay(380);
    const boxes=await page.evaluate(()=>['header','h1','#start','#album','#dock','#camera'].map(selector=>{
      const r=document.querySelector(selector).getBoundingClientRect();
      return {selector,x:r.x,y:r.y,r:r.right,b:r.bottom};
    }));
    for(const [i,a] of boxes.entries()){
      assert.ok(a.x>=0 && a.y>=0 && a.r<=width+.5 && a.b<=height+.5,JSON.stringify(a));
      for(const b of boxes.slice(i+1))assert.ok(a.r<=b.x||b.r<=a.x||a.b<=b.y||b.b<=a.y,
        width+'px: '+a.selector+' / '+b.selector);
    }
    const fresh=await state();
    assert.ok(fresh.anchors.every(a=>a.x>0&&a.x<width&&a.y>0&&a.y<height));
  }
  console.log('5 个视口和连续横竖屏切换通过');

  // 提供三张照片时，进一步测试真实的 Hand Landmarker 视频入口和页面骨架叠加层。
  if(process.env.FRAME_FIXTURES){
    const frames={};
    for(const name of ['fist','right_hands','ok']){
      frames[name]='data:image/jpeg;base64,'+(await readFile(join(process.env.FRAME_FIXTURES,name+'.jpg'))).toString('base64');
    }
    await page.evaluate(async images=>{
      const pictures={};
      for(const [id,src] of Object.entries(images)){
        const img=new Image();img.src=src;await img.decode();pictures[id]=img;
      }
      const frame=document.createElement('canvas');frame.width=640;frame.height=480;
      const ctx=frame.getContext('2d');
      window.hand='fist';
      window.paintTimer=setInterval(()=>{
        ctx.fillStyle='white';ctx.fillRect(0,0,640,480);
        if(hand==='fist')ctx.drawImage(pictures.fist,80,0,480,480);
        if(hand==='open')ctx.drawImage(pictures.right_hands,360,0,360,382,160,70,320,340);
        if(hand==='pinch')ctx.drawImage(pictures.ok,20,0,600,480);
      },40);
      window.mockStream=frame.captureStream(24);
      navigator.mediaDevices.getUserMedia=async()=>mockStream;
    },frames);
    await click('#start');
    await page.waitForFunction(()=>document.querySelector('#camText').textContent==='握拳',null,{timeout:120000});
    for(const [name,label] of [['open','张开'],['pinch','捏合']]){
      await page.evaluate(pose=>window.hand=pose,name);
      await page.waitForFunction(target=>document.querySelector('#camText').textContent===target,label,{timeout:4500});
    }
    assert.equal(await text('#cardTitle'),SURPRISES[0].name);
    assert.equal(await page.getAttribute('#card','data-mode'),'scene');
    const skeleton=()=>page.evaluate(()=>document.querySelector('#camera canvas').getContext('2d')
      .getImageData(0,0,640,480).data.some(b=>b!==0));
    assert.ok(await skeleton());
    await click('#camera');await delay(150);
    assert.ok(!(await skeleton()));
    assert.ok(await page.evaluate(()=>{
      clearInterval(paintTimer);
      return !mockStream.active&&!document.querySelector('video').srcObject;
    }));
    console.log('模拟摄像头识别、骨架绘制、序列触发和关闭清理通过');
  }
  assert.deepEqual(failures,[]);
  console.log('应用未报告控制台错误或未处理异常。');
}finally{await browser.close()}
