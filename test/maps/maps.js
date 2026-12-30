'use strict';
const $=id=>document.getElementById(id),panel=$('map-panel'),STYLE='https://tiles.openfreemap.org/styles/liberty';
const titles={minecraft:'THE OVERWORLD',marauder:"I solemnly swear…",standard:'Standard street map'};
const positionSymbols={minecraft:'◆',marauder:'♟',standard:'●'},destinationSymbols={minecraft:'✦',marauder:'✕',standard:'✦'};
let base=null,map=null,theme='minecraft',watch=null,fix=null,target=null,userMarker=null,destMarker=null,picking=false,firstFix=true,styleLoading=false,loaded=false,applyTimer=0,watchGeneration=0;
let trail=[],trailMarkers=[],game=null,loot=0,collected=false,discoveryState='waiting';
const R=6371000,rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI;
function text(id,v){$(id).textContent=v;if(id==='gps-status'||id==='coords'||id==='accuracy'){const summary=$('gps-summary');if(summary)summary.textContent='GPS: '+$('gps-status').textContent+' · '+$('coords').textContent+' · '+$('accuracy').textContent;}}
function status(msg,error=false){text('map-status',msg);$('map-status').className='lab-status'+(error?' error':'');}
function validFix(){return fix&&Date.now()-fix.timestamp<30000;}
function distance(a,b){const p=rad(a[1]),q=rad(b[1]),d=rad(b[1]-a[1]),l=rad(b[0]-a[0]);return 2*R*Math.asin(Math.sqrt(Math.min(1,Math.sin(d/2)**2+Math.cos(p)*Math.cos(q)*Math.sin(l/2)**2)));}
function pointAt(p,bearing,m){const h=rad(bearing),a=rad(p[1]),l=rad(p[0]),d=m/R,lat=Math.asin(Math.sin(a)*Math.cos(d)+Math.cos(a)*Math.sin(d)*Math.cos(h));return [((deg(l+Math.atan2(Math.sin(h)*Math.sin(d)*Math.cos(a),Math.cos(d)-Math.sin(a)*Math.sin(lat)))+540)%360)-180,deg(lat)];}
function circle(p,r){return Array.from({length:65},(_,i)=>pointAt(p,i*360/64,r));}
function feature(kind,geometry){return {type:'Feature',properties:{kind},geometry};}
function marker(kind){const el=document.createElement('div');el.className=kind+'-marker';const symbol=document.createElement('span');symbol.className='symbol';el.append(symbol);const name=document.createElement('span');name.className='quest-marker-label';el.append(name);el.setAttribute('aria-label',kind==='position'?'Your GPS position':'Test destination');return {marker:new maplibregl.Marker({element:el,anchor:'center'}),symbol,name,el};}
function artifactMode(){return theme!=='standard'&&$('style-level').value==='3';}
function bearing(a,b){const p=rad(a[1]),q=rad(b[1]),dl=rad(b[0]-a[0]);return (deg(Math.atan2(Math.sin(dl)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(dl)))+360)%360;}
function clearTrailMarkers(){trailMarkers.forEach(m=>m.remove());trailMarkers=[];}
function drawTrail(){if(!map)return;if(!artifactMode()||!$('trail').checked||trail.length<2){clearTrailMarkers();return;}if(trailMarkers.length!==trail.length-1){clearTrailMarkers();for(let i=1;i<trail.length;i++){const a=trail[i-1],b=trail[i],el=document.createElement('div');el.className='quest-footstep';el.setAttribute('aria-hidden','true');el.innerHTML='<svg viewBox="0 0 34 42" width="28" height="34" xmlns="http://www.w3.org/2000/svg"><g class="ink-step" fill="currentColor"><ellipse cx="10" cy="27" rx="5" ry="10" transform="rotate(-12 10 27)"/><ellipse cx="10" cy="16" rx="4" ry="4"/><ellipse cx="24" cy="15" rx="5" ry="10" transform="rotate(12 24 15)"/><ellipse cx="24" cy="4" rx="4" ry="3"/></g><g class="block-step" fill="currentColor"><path d="M3 19h12v17H3zM4 13h10v5H4zM20 5h12v17H20zM21 0h10v4H21z"/></g></svg>';el.style.opacity=String(.3+.65*i/(trail.length-1));const m=new maplibregl.Marker({element:el,anchor:'center',rotationAlignment:'map',pitchAlignment:'viewport',rotation:bearing(a,b)}).setLngLat(b).addTo(map);trailMarkers.push(m);}}}
function recordTrail(p){if(!Number.isFinite(p.coords.accuracy)||p.coords.accuracy>30)return;const xy=[p.coords.longitude,p.coords.latitude],prev=trail.at(-1);if(!prev||distance(prev,xy)>=Math.max(10,p.coords.accuracy)){if(trail.length>=18){trail.shift();clearTrailMarkers();}trail.push(xy);}}
function discoveryMode(){return artifactMode()&&$('discovery').checked;}
function fogMode(){return artifactMode()&&theme==='minecraft'&&!$('blocks').checked&&$('fog').checked;}
function mapAdventurerLabel(){const names=QuestSettings.get();return [names.magic||'Keeper of Magic',names.explorer||'Explorer'].join(' & ');}
function updateSymbols(){
 if(userMarker){userMarker.symbol.textContent=positionSymbols[theme];userMarker.name.textContent=artifactMode()?mapAdventurerLabel():'';}
 if(destMarker){destMarker.symbol.textContent=discoveryMode()?(discoveryState==='ready'?(theme==='minecraft'?'▣':'✕'):'?'):destinationSymbols[theme];destMarker.name.textContent=discoveryMode()?(discoveryState==='ready'?'Treasure found':'Mystery nearby'):(artifactMode()?'Test destination':'');destMarker.el.classList.toggle('quest-discovery',discoveryMode());destMarker.el.classList.toggle('quest-ready',discoveryState==='ready');}
}
function updateGame(p){
 const active=discoveryMode(),d=p&&target?distance(p,target):null;
 discoveryState=active&&target?QuestMapGame.discovery(d,p?fix.coords.accuracy:null):'waiting';
 const message=!active?'Enable proximity discovery to hide a test destination until you approach.':!target?'Choose a destination or place a nearby demo.':collected?'Treasure collected! Choose another test destination.':discoveryState==='waiting'?'Waiting for a live GPS fix…':discoveryState==='hidden'?'No magic detected yet. Explore within 120 m.':discoveryState==='nearby'?'Something magical is nearby. Search the map!':discoveryState==='uncertain'?'Treasure is close, but GPS accuracy is too low.':'Treasure revealed! Collect your test reward.';
 if($('discovery-status').textContent!==message)text('discovery-status',message);
 $('collect').disabled=!active||collected||discoveryState!=='ready'||loot>=6;
 $('nearby-demo').disabled=!active||!p;
 document.querySelectorAll('[data-loot]').forEach((el,i)=>{el.textContent=i<loot?['◆','✹','⬡','✿','☷','✦'][i]:'?';el.classList.toggle('collected',i<loot);});
 text('loot-count',loot+' / 6 test rewards');
 game?.update(fogMode(),theme);
 return !!target&&(!active||(!collected&&['nearby','ready','uncertain'].includes(discoveryState)));
}
function setTarget(xy){target=xy;collected=false;sync();}
let foldBusy=false,foldToken=0;
function captureFoldSnapshot(){
 const renderer=map,stage=$('fold-stage');
 if(!renderer){stage.classList.add('no-snapshot');return Promise.resolve(false);}
 return new Promise(resolve=>{
  let done=false,timer;
  const finish=()=>{
   if(done)return;done=true;clearTimeout(timer);try{renderer.off('render',finish);}catch{}
   let ok=false;
   try{
    const source=renderer.getCanvas(),w=source.width,h=source.height,mid=Math.floor(w/2),halfH=Math.floor(h/2);
    if(mid<1||halfH<1)throw Error('Map canvas is empty');
    for(const [id,x,y,width,height] of [['fold-tl',0,0,mid,halfH],['fold-tr',mid,0,w-mid,halfH],['fold-bl',0,halfH,mid,h-halfH],['fold-br',mid,halfH,w-mid,h-halfH]]){
     const canvas=$(id);canvas.width=width;canvas.height=height;
     const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
     ctx.drawImage(source,x,y,width,height,0,0,width,height);
     // Include the visible live position on the snapshot, not a guessed location.
     if(validFix()){const xy=renderer.project([fix.coords.longitude,fix.coords.latitude]),scaleX=w/source.clientWidth,scaleY=h/source.clientHeight;const px=xy.x*scaleX-x,py=xy.y*scaleY-y;
       if(px>=-12*scaleX&&px<=width+12*scaleX&&py>=-12*scaleY&&py<=height+12*scaleY){ctx.save();ctx.fillStyle='#f3d8a1';ctx.strokeStyle='#75451f';ctx.lineWidth=2*scaleX;ctx.beginPath();ctx.ellipse(px,py,8*scaleX,8*scaleY,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
     }
    }
    ok=true;
   }catch(e){console.warn('Map fold snapshot unavailable',e);}
   stage.classList.toggle('no-snapshot',!ok);resolve(ok);
  };
  timer=setTimeout(finish,350);
  try{renderer.once('render',finish);renderer.triggerRepaint();}catch{finish();}
 });
}
function resetFold(){
 ++foldToken;foldBusy=false;panel.classList.remove('map-sealed','map-folding','fold-phase-1','fold-phase-2');$('fold-stage').hidden=true;$('fold-cover').disabled=true;$('map').inert=false;
 $('fold').textContent='Mischief managed · Fold map';$('fold').setAttribute('aria-expanded','true');$('fold').disabled=!artifactMode()||theme!=='marauder';
}
async function foldMap(folded,force=false){
 if(force){resetFold();return;}
 if(foldBusy||!artifactMode()||theme!=='marauder'||panel.classList.contains('map-sealed')===folded)return;
 foldBusy=true;const token=++foldToken,stage=$('fold-stage'),cover=$('fold-cover'),button=$('fold');
 button.disabled=true;cover.disabled=true;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const pause=()=>new Promise(resolve=>setTimeout(resolve,reduced?0:760));
 try{
  if(folded){
   await captureFoldSnapshot();if(token!==foldToken)return;
   stage.hidden=false;panel.classList.add('map-folding');$('map').inert=true;
   void stage.offsetWidth;
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   if(token!==foldToken)return;
   panel.classList.add('fold-phase-1');
   await pause();if(token!==foldToken)return;
   panel.classList.add('fold-phase-2');
   await pause();if(token!==foldToken)return;
   panel.classList.add('map-sealed');
  }else{
   panel.classList.add('map-folding');panel.classList.remove('map-sealed');
   panel.classList.remove('fold-phase-2');
   await pause();if(token!==foldToken)return;
   panel.classList.remove('fold-phase-1');
   await pause();if(token!==foldToken)return;
   stage.hidden=true;$('map').inert=false;
   requestAnimationFrame(()=>map?.resize());
  }
  foldBusy=false;panel.classList.remove('map-folding');button.disabled=false;cover.disabled=!folded;
  button.textContent=folded?'Unfold map':'Mischief managed · Fold map';button.setAttribute('aria-expanded',String(!folded));
  if(!folded)button.focus({preventScroll:true});
 }catch(e){if(token===foldToken)resetFold();console.warn('Map fold failed',e);}
}

function sync(){const p=validFix()?[fix.coords.longitude,fix.coords.latitude]:null,features=[];
 // GPS diagnostics must never depend on the map renderer.
 $('center').disabled=!p||!map;$('clear').disabled=!target;
 text('coords',p?p[1].toFixed(6)+', '+p[0].toFixed(6):'—');
 text('accuracy',p&&Number.isFinite(fix.coords.accuracy)?'±'+Math.round(fix.coords.accuracy)+' m':'—');
 text('dest',target?target[1].toFixed(5)+', '+target[0].toFixed(5):'Not set');
 text('distance',p&&target?Math.round(distance(p,target))+' m':'—');
 if(fix&&!p)text('gps-status','Last fix stale; waiting');
 const showTarget=updateGame(p);
 if(!map)return;
 try{
 if(p){const r=fix.coords.accuracy;if(Number.isFinite(r)&&r>=0)features.push(feature('accuracy',{type:'Polygon',coordinates:[circle(p,r)]}));if(target&&(!discoveryMode()||discoveryState==='ready')&&!collected)features.push(feature('line',{type:'LineString',coordinates:[p,target]}));}
 if(p){if(!userMarker){userMarker=marker('position');userMarker.marker.setLngLat(p).addTo(map);}else userMarker.marker.setLngLat(p);}else if(userMarker){userMarker.marker.remove();userMarker=null;}
 if(showTarget){if(!destMarker){destMarker=marker('destination');destMarker.marker.setLngLat(target).addTo(map);}else destMarker.marker.setLngLat(target);}else if(destMarker){destMarker.marker.remove();destMarker=null;}
 updateSymbols();drawTrail();const src=map.getSource('quest-navigation');if(src){try{src.setData({type:'FeatureCollection',features});}catch{}}text('zoom',map.getZoom().toFixed(1));
 }catch(e){console.warn('Map overlay update failed',e);}
}
function stopGPS(){watchGeneration++;if(watch!==null)navigator.geolocation?.clearWatch(watch);watch=null;fix=null;trail=[];game?.clear();clearTrailMarkers();firstFix=true;$('gps').disabled=false;$('stop').disabled=true;text('gps-status','Stopped');sync();}
function goToPosition(zoom){if(!map||!validFix())return;try{map.easeTo({center:[fix.coords.longitude,fix.coords.latitude],zoom:zoom??map.getZoom(),duration:250});}catch(e){console.warn('Map centring failed',e);}}
$('gps').onclick=()=>{if(watch!==null)return;if(!window.isSecureContext||!navigator.geolocation){text('gps-status','GPS requires HTTPS and a supported browser');return;}const generation=++watchGeneration;$('gps').disabled=true;$('stop').disabled=false;text('gps-status','Requesting permission / waiting for first fix…');try{watch=navigator.geolocation.watchPosition(p=>{if(generation!==watchGeneration)return;fix=p;recordTrail(p);game?.add(p,distance);text('gps-status','Live');sync();if(map&&firstFix){firstFix=false;if($('follow').checked)goToPosition(Math.max(map.getZoom(),17));}else if($('follow').checked)goToPosition();},e=>{if(generation!==watchGeneration)return;fix=null;text('gps-status',e.code===1?'Permission denied':e.code===2?'Position unavailable':'Timed out — waiting');if(e.code===1){if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;$('gps').disabled=false;$('stop').disabled=true;}sync();},{enableHighAccuracy:true,timeout:15000,maximumAge:2000});}catch(e){stopGPS();text('gps-status',e.message);}};
$('stop').onclick=stopGPS;$('center').onclick=()=>{$('follow').checked=true;goToPosition(Math.max(map?.getZoom()||17,16));};$('follow').onchange=()=>{if($('follow').checked)goToPosition();};
function setPick(v){picking=v;$('pick').setAttribute('aria-pressed',String(v));$('pick').textContent=v?'Cancel selection':'Set test destination';$('map-reticle').hidden=!v;}
$('pick').onclick=()=>setPick(!picking);$('clear').onclick=()=>{target=null;collected=false;setPick(false);sync();};
$('discovery').onchange=()=>sync();
$('fog').onchange=()=>sync();
$('nearby-demo').onclick=()=>{if(!validFix()||!discoveryMode())return;setTarget(pointAt([fix.coords.longitude,fix.coords.latitude],0,80));};
$('collect').onclick=()=>{if(!validFix()||!target||!discoveryMode()||collected||loot>=6||QuestMapGame.discovery(distance([fix.coords.longitude,fix.coords.latitude],target),fix.coords.accuracy)!=='ready')return;collected=true;loot++;sync();};
$('reset-loot').onclick=()=>{loot=0;collected=false;sync();};
$('fold').onclick=()=>foldMap(!panel.classList.contains('map-sealed'));
$('fold-cover').onclick=()=>foldMap(false);
window.addEventListener('pageshow',()=>sync());
$('expand').onclick=()=>{const expanded=panel.classList.toggle('expanded');$('expand').textContent=expanded?'Close expanded map':'Expand map';requestAnimationFrame(()=>map?.resize());};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('expanded'))$('expand').click();});
function themeUI(){panel.dataset.theme=theme;panel.dataset.level=theme==='standard'?'0':$('style-level').value;$('style-level').disabled=theme==='standard';$('themed-fonts').disabled=theme==='standard'||$('style-level').value==='0';text('map-title',artifactMode()?(theme==='marauder'?"The Marauder’s Map":"THE OVERWORLD · QUEST MAP"):titles[theme]);$('trail').disabled=!artifactMode();document.querySelectorAll('[data-style]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.style===theme)));$('blocks').disabled=theme!=='minecraft';$('fog').disabled=!artifactMode()||theme!=='minecraft'||$('blocks').checked;$('discovery').disabled=!artifactMode();$('fold').disabled=!artifactMode()||theme!=='marauder';if($('fold').disabled)foldMap(false,true);else if(foldBusy)$('fold').disabled=true;updateSymbols();sync();}
function newStyle(){return QuestMapThemes.style(base,theme,{labels:$('labels').checked,blocks:theme==='minecraft'&&$('blocks').checked,level:Number($('style-level').value),themedFonts:$('themed-fonts').checked});}
function updateTheme(){themeUI();if(!map||!base)return;clearTimeout(applyTimer);applyTimer=setTimeout(()=>{styleLoading=true;status('Applying '+titles[theme]+' map…');const camera={center:map.getCenter(),zoom:map.getZoom(),bearing:map.getBearing(),pitch:theme==='minecraft'&&$('blocks').checked?42:0};try{map.setStyle(newStyle(),{diff:false});map.jumpTo(camera);}catch(e){styleLoading=false;status('Unable to apply theme: '+e.message,true);}},100);}
document.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{if(theme===b.dataset.style)return;theme=b.dataset.style;updateTheme();});$('labels').onchange=updateTheme;$('blocks').onchange=updateTheme;$('style-level').onchange=updateTheme;$('themed-fonts').onchange=updateTheme;$('trail').onchange=()=>{clearTrailMarkers();drawTrail();};
async function loadMapFonts(){if(!document.fonts?.load)return;try{await Promise.race([Promise.allSettled([document.fonts.load('16px "Pixelify Sans"','London Street'),document.fonts.load('16px "IM Fell English"','London Street')]),new Promise(resolve=>setTimeout(resolve,3500))]);}catch(e){console.warn('Themed font loading unavailable; using local fallback',e);}}
async function init(){themeUI();try{if(typeof window.maplibregl?.Map!=='function')throw Error('MapLibre did not load. Check your internet connection.');const response=await fetch(STYLE);if(!response.ok)throw Error('Vector style request failed ('+response.status+').');base=await response.json();if(!Array.isArray(base.layers)||!base.sources)throw Error('Unexpected vector style format.');await loadMapFonts();
 map=new maplibregl.Map({container:'map',style:newStyle(),center:[-.09033,51.51144],zoom:16,minZoom:3,maxZoom:20,attributionControl:true,dragRotate:false,touchZoomRotate:true,pitchWithRotate:false,pitch:theme==='minecraft'&&$('blocks').checked?42:0});
 game=QuestMapGame.create(map);if(validFix())game.add(fix,distance);map.touchZoomRotate?.disableRotation?.();map.addControl(new maplibregl.NavigationControl({showCompass:true,visualizePitch:true}),'top-right');map.addControl(new maplibregl.ScaleControl({unit:'metric'}),'bottom-left');map.on('styleimagemissing',e=>{try{if(!map.hasImage(e.id)){const image=QuestMapThemes.pattern(e.id);if(image)map.addImage(e.id,image,{pixelRatio:1});}}catch(err){console.warn('Map texture unavailable',err);}});map.on('style.load',()=>{const required=new Set();for(const layer of map.getStyle().layers){for(const name of ['fill-pattern','background-pattern','line-pattern']){const id=layer.paint?.[name];if(typeof id==='string'&&id.startsWith('quest-texture-'))required.add(id);}}for(const id of required){if(!map.hasImage(id)){try{const image=QuestMapThemes.pattern(id);if(image)map.addImage(id,image,{pixelRatio:1});}catch(err){console.warn('Map artwork unavailable',err);}}}styleLoading=false;loaded=true;status('Map ready. Enable GPS or explore London manually.');$('pick').disabled=false;sync();});map.on('error',e=>{if(!loaded||styleLoading)status('Map loading error: '+(e.error?.message||'check your network'),true);});map.on('dragstart',()=>{$('follow').checked=false;});map.on('click',e=>{if(!picking)return;setPick(false);setTarget([e.lngLat.lng,e.lngLat.lat]);});map.on('zoomend',()=>text('zoom',map.getZoom().toFixed(1)));map.on('load',()=>{if(validFix()&&firstFix){firstFix=false;if($('follow').checked)goToPosition(Math.max(map.getZoom(),17));}sync();});sync();
 }catch(e){if(map){try{map.remove();}catch{}map=null;game=null;userMarker=null;destMarker=null;}status('Map unavailable: '+e.message+' GPS can still be tested below.',true);sync();}}
setInterval(sync,2000);window.addEventListener('pagehide',stopGPS);document.addEventListener('visibilitychange',()=>{if(document.hidden&&watch!==null){stopGPS();text('gps-status','Stopped while page hidden; re-enable GPS');}});init();
