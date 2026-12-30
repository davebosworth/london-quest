/* Optional gameplay overlays. No persistent GPS history or live game progress. */
(function(root){
'use strict';
function discovery(distance,accuracy){if(!Number.isFinite(distance))return 'waiting';if(distance>120)return 'hidden';if(distance>40)return 'nearby';return Number.isFinite(accuracy)&&accuracy<=30?'ready':'uncertain';}
function create(map){
 let samples=[],canvas=null,enabled=false,dirty=true,theme='minecraft',lastView='';
 const maxSamples=240;
 function add(p,distance){if(!p||!Number.isFinite(p.coords.accuracy)||p.coords.accuracy>30)return;const xy=[p.coords.longitude,p.coords.latitude];if(!samples.length||distance(samples.at(-1),xy)>=Math.max(10,p.coords.accuracy)){if(samples.length===maxSamples)samples.shift();samples.push(xy);dirty=true;}}
 function clear(){samples=[];dirty=true;draw(true);}
 function mount(){if(canvas)return;canvas=document.createElement('canvas');canvas.className='quest-fog';canvas.setAttribute('aria-hidden','true');map.getCanvasContainer().append(canvas);}
 function update(on,style){if(enabled!==on||theme!==style){enabled=on;theme=style;dirty=true;}draw();}
 function draw(force=false){
  if(!enabled||theme!=='minecraft'||!samples.length||map.getPitch()>5){if(canvas)canvas.hidden=true;return;}
  mount();canvas.hidden=false;const w=map.getCanvas().clientWidth,h=map.getCanvas().clientHeight;if(!w||!h)return;
  const center=map.getCenter(),key=[w,h,center.lng,center.lat,map.getZoom(),map.getBearing(),map.getPitch()].join(',');
  if(!dirty&&!force&&key===lastView)return;dirty=false;lastView=key;
  const ratio=Math.min(2,window.devicePixelRatio||1);if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);}
  const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(25,36,29,.88)';ctx.fillRect(0,0,w,h);
  // A subtle pixel grid makes unexplored areas look like game chunks.
  ctx.strokeStyle='rgba(200,216,151,.09)';ctx.lineWidth=1;for(let x=0;x<w;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke();}for(let y=0;y<h;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
  ctx.globalCompositeOperation='destination-out';
  for(const xy of samples){const p=map.project(xy),east=map.project([xy[0]+65/(111320*Math.max(.05,Math.cos(xy[1]*Math.PI/180))),xy[1]]);const radius=Math.max(3,Math.min(1800,Math.hypot(east.x-p.x,east.y-p.y)));if(p.x+radius<0||p.x-radius>w||p.y+radius<0||p.y-radius>h)continue;ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(p.x-radius,p.y-radius,radius*2,radius*2);ctx.fillStyle='#000';ctx.fillRect(p.x-radius*.82,p.y-radius*.82,radius*1.64,radius*1.64);}
  ctx.globalCompositeOperation='source-over';
 }
 map.on('render',()=>draw());map.on('resize',()=>draw(true));
 return {add,clear,update,count:()=>samples.length};
}
root.QuestMapGame={create,discovery};
})(window);