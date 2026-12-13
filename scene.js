import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { paintWinter, randomSource } from './winter.js';
import { makeTree, studioLights, gift, softTexture, makeShadow } from './tree.js';

const TAU = Math.PI * 2;
const clamp = (v, min=0, max=1) => Math.min(max, Math.max(min,v));
const mix = T.MathUtils.lerp;

export function createScene(canvas, onSelect) {
  const renderer=new T.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(34,1,.1,80);
  const buffer=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:renderer.capabilities.maxSamples>=4&&!matchMedia('(pointer: coarse)').matches?4:0});
  const composer=new EffectComposer(renderer,buffer);
  const bloom=new UnrealBloomPass(new T.Vector2(1,1),.465,.085,.95);
  composer.addPass(new RenderPass(scene,camera));composer.addPass(bloom);composer.addPass(new OutputPass());
  const sky=document.createElement('canvas');
  const skyTexture=new T.CanvasTexture(sky);
  skyTexture.colorSpace=T.SRGBColorSpace;skyTexture.generateMipmaps=false;skyTexture.minFilter=T.LinearFilter;
  scene.background=skyTexture;
  studioLights(scene);
  const {pivot,tree,star,presents,tiers,canopy,wires,ornaments,lamps}=makeTree(scene);
  const rand=randomSource(8890);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pose={x:0,y:4.24,z:0};
  const focusPoint=new T.Vector3(),baseCamera=new T.Vector3();
  let w,h,isMobile,viewHeight,cx,cy;
  let angle=0,mode='ready',selected=-1,zoom=-1,lastZoom=-1,rainTime=-Infinity,lit=new Set();
  let scatter=0,shade=1,magnification=0,drag=null,dirty=true;

  const snowPositions=new Float32Array(3*610);
  const snowGeom=new T.BufferGeometry(),snowSpeed=[];
  const dots=softTexture(false),glints=softTexture(true);
  for(let i=0;i<snowPositions.length;i+=3){
    snowPositions[i]=rand()*44-22;snowPositions[i+1]=rand()*19-4;snowPositions[i+2]=rand()*19-11;
    snowSpeed.push(.18+rand()*.45);
  }
  snowGeom.setAttribute('position',new T.BufferAttribute(snowPositions,3));
  const snow=new T.Points(snowGeom,new T.PointsMaterial({map:dots,size:.16,color:0xe1eeff,transparent:true,opacity:.88,depthWrite:false,blending:T.AdditiveBlending}));
  scene.add(snow);
  const sparkles=[];
  for(let i=0;i<46;i++){
    const material=new T.SpriteMaterial({map:glints,color:0xffd081,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
    const shine=new T.Sprite(material);
    const layer=tiers[i%4],y=layer.y+rand()*(layer.limit-layer.y),a=rand()*TAU,r=layer.radius(y)+.21+rand()*.63;
    shine.position.set(Math.sin(a)*r,y,Math.cos(a)*r);
    pivot.add(shine);
    sparkles.push(shine);
  }
  const flakes=1350, dustPoints=new Float32Array(flakes*3),dustParams=[];
  for(let i=0;i<flakes;i++) {
    const t=tiers[Math.floor(rand()*4)],y=t.y+rand()*(t.limit-t.y);
    dustParams.push([rand()*TAU,y,t.radius(y)+.11,rand(),rand()]);
  }
  const dustGeom=new T.BufferGeometry();
  dustGeom.setAttribute('position',new T.BufferAttribute(dustPoints,3));
  const dust=new T.Points(dustGeom,new T.PointsMaterial({color:0xffca62,map:glints,size:.127,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
  dust.frustumCulled=false;
  pivot.add(dust);
  // When the canopy bursts, each gift starts at a point on the tree, then follows a ballistic arc.
  const rain=Array.from({length:46},(_,i)=>{
    const box=gift([0xc41832,0xffe6b2,0x027761,0xaa0a26][i%4],1,false);
    box.visible=false;scene.add(box);
    return {box,dx:rand()*2-1,dy:rand()*4+3.8,dz:rand()*5-1.6,start:rand()*.18,size:rand()*.32+.19};
  });
  const shadowMap=makeShadow();
  const neutral=tree.children.filter(obj=>!ornaments.some(o=>o.group===obj));
  for(const part of canopy) {part.material.transparent=true;part.renderOrder=1;}
  
  for(const box of presents.children){
    const shadow=new T.Sprite(new T.SpriteMaterial({map:shadowMap,color:0x081228,opacity:.86,depthWrite:false,transparent:true}));
    shadow.position.set(box.position.x,-.045,box.position.z+.04);shadow.scale.set(2.55,.65,1).multiplyScalar(box.scale.x);
    scene.add(shadow);
  }

  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h)return;
    isMobile=w/h<.97 || (w<760&&h>610);
    const dpr=Math.min(devicePixelRatio||1, isMobile?1.65:1.5, Math.sqrt(3200000/(w*h)));
    viewHeight=Math.max(isMobile?(h<620?17.95:h<735?16.6:15.4):(h<610?13.8:h<800?12.95:12.42),(isMobile?7.08:8.86)*h/w);
    cx=isMobile?.50:.523;cy=isMobile?(h<735?.45:.478):(h<610?.44:.452);
    baseCamera.set(0,pose.y+viewHeight*.175,viewHeight/2/Math.tan(camera.fov*Math.PI/360));
    camera.aspect=w/h;
    camera.setViewOffset(w,h,w*(.5-cx),h*(.5-cy),w,h);
    camera.position.copy(baseCamera);camera.lookAt(pose.x,pose.y,pose.z);camera.updateMatrixWorld();
    const foot=new T.Vector3(0,0,0).project(camera);
    const baseY=(1-foot.y)*h/2;
    skyTexture.dispose(); // GPU texture dimensions must follow a change of orientation.
    paintWinter(sky,w,h,dpr,isMobile,baseY,cx*w);
    skyTexture.needsUpdate=true;
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
    composer.setPixelRatio(dpr);composer.setSize(w,h);
    dirty=false;
  }
  new ResizeObserver(()=>{if(w!==canvas.clientWidth||h!==canvas.clientHeight)dirty=true}).observe(canvas);
  resize();
  const point=new T.Vector3(),raycaster=new T.Raycaster();
  function findHit(e){
    const ndc=new T.Vector2(e.clientX/w*2-1,1-e.clientY/h*2);
    raycaster.setFromCamera(ndc,camera);
    const hits=raycaster.intersectObjects([...ornaments.map(o=>o.ball),...canopy.slice(0,4)],false);
    return hits.length ? ornaments.findIndex(o=>o.ball===hits[0].object):-1;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,angle};canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag){canvas.style.cursor=findHit(e)>=0?'pointer':'grab';return;}
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)>4){
      angle=drag.angle+dx*5/Math.min(w,h);zoom=selected=-1;canvas.style.cursor='grabbing';
    }
  });
  canvas.addEventListener('pointerup',e=>{
    if(drag && Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<6) {
      const i=findHit(e);if(i>=0)onSelect(i);
    }
    drag=null;canvas.style.cursor='grab';
  });
  canvas.addEventListener('pointercancel',()=>{drag=null});
  function face(i) {
    const offset=angle+ornaments[i].angle;
    angle-=Math.atan2(Math.sin(offset),Math.cos(offset));
  }
  function nearest(){
    if(selected>=0)return selected;
    let closest=-1,distance=Infinity;
    ornaments.forEach((o,i)=>{
      const d=o.group.getWorldPosition(point).distanceToSquared(camera.position);
      if(d<distance){distance=d;closest=i;}
    });
    return closest;
  }
  function act(action, index=-1, fromCamera=false) {
    zoom=-1;selected=index;
    if(action==='both'){rainTime=performance.now();mode='ready';}
    if(action==='fist'||action==='open'||action==='ready')mode=action;
    if(action==='swipe'&&!fromCamera)angle+=Math.PI*.51;
    if(action==='pinch'){mode='ready';zoom=lastZoom=index;}
    if(index>=0)face(index);
  }
  function highlight(index){
    selected=index;face(index);
    if(zoom!==index)zoom=-1;
  }
  function shake(indices) {
    for(const i of indices)ornaments[i].shake=performance.now();
  }
  // Independently measure the generated triangles, including every adjacent layer.
  // Stored in tree-local space so spinning the entire tree cannot change the test.
  function surfaceReport({anchor,center,size,level}){
    const tri=new T.Triangle(),near=new T.Vector3();
    let anchorError=Infinity,closestGap=Infinity,gap=Infinity;
    tiers.forEach(({cone},k)=>{
      const {index,attributes}=cone.geometry;
      cone.updateMatrix();
      for(let i=0;i<index.count;i+=3){
        tri.a.fromBufferAttribute(attributes.position,index.getX(i)).applyMatrix4(cone.matrix);
        tri.b.fromBufferAttribute(attributes.position,index.getX(i+1)).applyMatrix4(cone.matrix);
        tri.c.fromBufferAttribute(attributes.position,index.getX(i+2)).applyMatrix4(cone.matrix);
        if(tri.getArea()<1e-13)continue;
        const dist=tri.closestPointToPoint(center,near).distanceTo(center)-size;
        if(k===level){
          anchorError=Math.min(anchorError,tri.closestPointToPoint(anchor,near).distanceTo(anchor));
          gap=Math.min(gap,dist);
        }
        closestGap=Math.min(closestGap,dist);
      }
    });
    return {anchorError,closestGap,gap};
  }
  let reports;
  function diagnostics(){
    reports??=ornaments.map(surfaceReport);
    return {
      bulbs:lamps.reduce((n,mesh)=>n+mesh.count,0),mode,selected,zoom,
      angle:pivot.rotation.y,scatter,shade,burst:performance.now()-rainTime<3000,
      anchors:ornaments.map(({level,ball},index)=>{
        const screen=ball.getWorldPosition(point).project(camera);
        return {index,level,...reports[index],
          x:(screen.x+1)*w/2, y:(1-screen.y)*h/2};
      })
    };
  }
  let then=performance.now();
  function frame(ms){
    requestAnimationFrame(frame);
    if(document.hidden)return;
    if(dirty)resize();
    const dt=clamp((ms-then)/1000,0,.064);then=ms;
    const t=ms*.001, ease=1-Math.exp(-dt*5.6);
    const elapsed=(ms-rainTime)*.001,show=elapsed>=0&&elapsed<3;
    const boom=show?Math.sin(clamp(Math.min(elapsed/.52,(3-elapsed)/.64))*Math.PI/2):0;
    scatter=mix(scatter,mode==='open'?1:0,ease*.62);
    shade=mix(shade,mode==='fist'?.115:1,ease);
    magnification=mix(magnification,zoom===-1||show?0:1,ease);
    pivot.rotation.y=mix(pivot.rotation.y,angle,drag?1:ease);
    star.rotation.y=-pivot.rotation.y+Math.sin(t*.9)*.18;
    star.material.color.setScalar(.52+shade*(.49+.09*Math.sin(t*2)));
    star.children[0].material.opacity=(.58+.16*Math.sin(t*2))*shade;
    for(const mesh of neutral)mesh.visible=boom<.93;
    for(const part of canopy)part.material.opacity=(1-scatter*.62)*(1-boom);
    for(const wire of wires)wire.visible=boom<.36;
    lamps.forEach(({material},i)=>{
      material.emissiveIntensity=shade*([3.4,3,2.72][i])*(1+.09*Math.sin(t*2+i)+scatter*.63*Math.sin(t*3+i*1.6));
    });
    for(let i=0;i<ornaments.length;i++){
      const o=ornaments[i],active=show||i===selected||lit.has(i);
      const pulse=.78+.22*Math.sin(t*4+i);
      o.material.emissiveIntensity=mix(o.material.emissiveIntensity,active?pulse*(i===selected?.65:.39):0,ease);
      o.halo.material.opacity=active?pulse:.0;
      o.halo.position.set(0,0,0);
      o.group.position.copy(o.center);
      o.group.rotation.z=o.shake&&ms-o.shake<470?Math.sin((ms-o.shake)*.052)*.30:0;
      o.group.position.x+=o.group.rotation.z*.34;
      if(show){
        const a=i/12*TAU+t*1.35-pivot.rotation.y;
        o.group.position.lerp(point.set(Math.sin(a)*Math.min(3.7,w/h*viewHeight*.35),4.42+3.1*Math.cos(a),.8),boom);
      }
    }
    for(const {box,dx,dy,dz,start,size} of rain){
      const a=elapsed-start;
      box.visible=show&&a>0&&a<2.82;
      if(!box.visible)continue;
      box.scale.setScalar(size*clamp(a*7)*clamp((2.82-a)*4));
      box.position.set(dx*(.74+Math.min(1,a*1.62)*Math.min(5,w/h*viewHeight*.4)),dy+5.92*a-3.48*a*a,dz);
      box.rotation.set(dx*t*3,a*3,dz*a);
    }
    sparkles.forEach((spark,i)=>{
      const intensity=Math.pow(Math.max(0,Math.sin((reduced?0:t)*(1.14+.23*(i%3))+i*4)),3);
      spark.material.opacity=(.14+intensity*.8)*shade*(1-boom);
      spark.scale.setScalar(.15+intensity*.30);
    });
    for(let i=0;i<flakes;i++){
      const [a,y,r,p,s]=dustParams[i],q=i*3;
      const radius=r+(scatter+boom)*(1+p*3.1)+.16*s*shade;
      const theta=a+(scatter+boom)*Math.sin(t*.6+s*8)*1.39;
      dustPoints[q]=Math.sin(theta)*radius;
      dustPoints[q+1]=y+(scatter+boom)*(Math.sin(t+p*9)+s*3-1.2);
      dustPoints[q+2]=Math.cos(theta)*radius;
    }
    dustGeom.attributes.position.needsUpdate=true;
    dust.material.opacity=shade*(.58+scatter*.42)+boom*.48;
    dust.material.size=.143+.071*(scatter+boom);
    if(!reduced){
      for(let i=0;i<snowPositions.length;i+=3){
        snowPositions[i]+=Math.sin(t*.7+i)*dt*.178;
        snowPositions[i+1]-=dt*snowSpeed[i/3];
        if(snowPositions[i+1]<-4)snowPositions[i+1]=15;
      }
      snowGeom.attributes.position.needsUpdate=true;
    }
    if(lastZoom>=0) {
      // Optical zoom. Apply the same crop to the painted landscape and the camera.
      camera.setViewOffset(w,h,w*(.5-cx),h*(.5-cy),w,h);
      ornaments[lastZoom].group.getWorldPosition(focusPoint).project(camera);
      const endWidth=isMobile?.345:.255;
      const span=mix(1,endWidth,magnification);
      const x=clamp((focusPoint.x+1)*.5-cx*endWidth,0,1-endWidth)*magnification;
      const y=clamp((1-focusPoint.y)*.5-(isMobile?.19:cy)*endWidth,0,1-endWidth)*magnification;
      camera.setViewOffset(w,h,w*(.5-cx+x),h*(.5-cy+y),w*span,h*span);
      skyTexture.repeat.set(span,span);skyTexture.offset.set(x,1-y-span);
      if(zoom<0&&magnification<.0001){
        lastZoom=-1;
        camera.setViewOffset(w,h,w*(.5-cx),h*(.5-cy),w,h);
        skyTexture.repeat.set(1,1);skyTexture.offset.set(0,0);
      }
    }
    composer.render();
  }
  requestAnimationFrame(frame);
  return {act,highlight,nearest,shake,diagnostics,
    setUnlocked:indices=>{lit=indices;},rotate:radians=>{angle+=radians;zoom=selected=-1;},
    reset:()=>{mode='ready';zoom=selected=-1;rainTime=-Infinity;angle=0;}};
}
