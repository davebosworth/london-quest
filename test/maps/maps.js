'use strict';
const $=id=>document.getElementById(id),panel=$('map-panel'),STYLE='https://tiles.openfreemap.org/styles/liberty';
const titles={minecraft:'THE OVERWORLD',marauder:"I solemnly swear…",standard:'Standard street map'};
const positionSymbols={minecraft:'◆',marauder:'♟',standard:'●'},destinationSymbols={minecraft:'✦',marauder:'✕',standard:'✦'};
let base=null,map=null,theme='minecraft',watch=null,fix=null,target=null,userMarker=null,destMarker=null,picking=false,firstFix=true,styleLoading=false,loaded=false,applyTimer=0,watchGeneration=0;
const R=6371000,rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI;
function text(id,v){$(id).textContent=v;if(id==='gps-status'||id==='coords'||id==='accuracy'){const summary=$('gps-summary');if(summary)summary.textContent='GPS: '+$('gps-status').textContent+' · '+$('coords').textContent+' · '+$('accuracy').textContent;}}
function status(msg,error=false){text('map-status',msg);$('map-status').className='lab-status'+(error?' error':'');}
function validFix(){return fix&&Date.now()-fix.timestamp<30000;}
function distance(a,b){const p=rad(a[1]),q=rad(b[1]),d=rad(b[1]-a[1]),l=rad(b[0]-a[0]);return 2*R*Math.asin(Math.sqrt(Math.min(1,Math.sin(d/2)**2+Math.cos(p)*Math.cos(q)*Math.sin(l/2)**2)));}
function pointAt(p,bearing,m){const h=rad(bearing),a=rad(p[1]),l=rad(p[0]),d=m/R,lat=Math.asin(Math.sin(a)*Math.cos(d)+Math.cos(a)*Math.sin(d)*Math.cos(h));return [((deg(l+Math.atan2(Math.sin(h)*Math.sin(d)*Math.cos(a),Math.cos(d)-Math.sin(a)*Math.sin(lat)))+540)%360)-180,deg(lat)];}
function circle(p,r){return Array.from({length:65},(_,i)=>pointAt(p,i*360/64,r));}
function feature(kind,geometry){return {type:'Feature',properties:{kind},geometry};}
function marker(kind){const el=document.createElement('div');el.className=kind+'-marker';const symbol=document.createElement('span');symbol.className='symbol';el.append(symbol);el.setAttribute('aria-label',kind==='position'?'Your GPS position':'Test destination');return {marker:new maplibregl.Marker({element:el,anchor:'center'}),symbol};}
function updateSymbols(){if(userMarker)userMarker.symbol.textContent=positionSymbols[theme];if(destMarker)destMarker.symbol.textContent=destinationSymbols[theme];}
function sync(){const p=validFix()?[fix.coords.longitude,fix.coords.latitude]:null,features=[];
 // GPS diagnostics must never depend on the map renderer.
 $('center').disabled=!p||!map;$('clear').disabled=!target;
 text('coords',p?p[1].toFixed(6)+', '+p[0].toFixed(6):'—');
 text('accuracy',p&&Number.isFinite(fix.coords.accuracy)?'±'+Math.round(fix.coords.accuracy)+' m':'—');
 text('dest',target?target[1].toFixed(5)+', '+target[0].toFixed(5):'Not set');
 text('distance',p&&target?Math.round(distance(p,target))+' m':'—');
 if(fix&&!p)text('gps-status','Last fix stale; waiting');
 if(!map)return;
 try{
 if(p){const r=fix.coords.accuracy;if(Number.isFinite(r)&&r>=0)features.push(feature('accuracy',{type:'Polygon',coordinates:[circle(p,r)]}));if(target)features.push(feature('line',{type:'LineString',coordinates:[p,target]}));}
 if(p){if(!userMarker){userMarker=marker('position');userMarker.marker.setLngLat(p).addTo(map);}else userMarker.marker.setLngLat(p);}else if(userMarker){userMarker.marker.remove();userMarker=null;}
 if(target){if(!destMarker){destMarker=marker('destination');destMarker.marker.setLngLat(target).addTo(map);}else destMarker.marker.setLngLat(target);}else if(destMarker){destMarker.marker.remove();destMarker=null;}
 updateSymbols();const src=map.getSource('quest-navigation');if(src){try{src.setData({type:'FeatureCollection',features});}catch{}}text('zoom',map.getZoom().toFixed(1));
 }catch(e){console.warn('Map overlay update failed',e);}
}
function stopGPS(){watchGeneration++;if(watch!==null)navigator.geolocation?.clearWatch(watch);watch=null;fix=null;firstFix=true;$('gps').disabled=false;$('stop').disabled=true;text('gps-status','Stopped');sync();}
function goToPosition(zoom){if(!map||!validFix())return;try{map.easeTo({center:[fix.coords.longitude,fix.coords.latitude],zoom:zoom??map.getZoom(),duration:250});}catch(e){console.warn('Map centring failed',e);}}
$('gps').onclick=()=>{if(watch!==null)return;if(!window.isSecureContext||!navigator.geolocation){text('gps-status','GPS requires HTTPS and a supported browser');return;}const generation=++watchGeneration;$('gps').disabled=true;$('stop').disabled=false;text('gps-status','Requesting permission / waiting for first fix…');try{watch=navigator.geolocation.watchPosition(p=>{if(generation!==watchGeneration)return;fix=p;text('gps-status','Live');sync();if(map&&firstFix){firstFix=false;if($('follow').checked)goToPosition(Math.max(map.getZoom(),17));}else if($('follow').checked)goToPosition();},e=>{if(generation!==watchGeneration)return;fix=null;text('gps-status',e.code===1?'Permission denied':e.code===2?'Position unavailable':'Timed out — waiting');if(e.code===1){if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;$('gps').disabled=false;$('stop').disabled=true;}sync();},{enableHighAccuracy:true,timeout:15000,maximumAge:2000});}catch(e){stopGPS();text('gps-status',e.message);}};
$('stop').onclick=stopGPS;$('center').onclick=()=>{$('follow').checked=true;goToPosition(Math.max(map?.getZoom()||17,16));};$('follow').onchange=()=>{if($('follow').checked)goToPosition();};
function setPick(v){picking=v;$('pick').setAttribute('aria-pressed',String(v));$('pick').textContent=v?'Cancel selection':'Set test destination';$('map-reticle').hidden=!v;}
$('pick').onclick=()=>setPick(!picking);$('clear').onclick=()=>{target=null;setPick(false);sync();};
$('expand').onclick=()=>{const expanded=panel.classList.toggle('expanded');$('expand').textContent=expanded?'Close expanded map':'Expand map';requestAnimationFrame(()=>map?.resize());};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('expanded'))$('expand').click();});
function themeUI(){panel.dataset.theme=theme;panel.dataset.level=theme==='standard'?'0':$('style-level').value;$('style-level').disabled=theme==='standard';text('map-title',titles[theme]);document.querySelectorAll('[data-style]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.style===theme)));$('blocks').disabled=theme!=='minecraft';updateSymbols();}
function newStyle(){return QuestMapThemes.style(base,theme,{labels:$('labels').checked,blocks:theme==='minecraft'&&$('blocks').checked,level:Number($('style-level').value)});}
function updateTheme(){themeUI();if(!map||!base)return;clearTimeout(applyTimer);applyTimer=setTimeout(()=>{styleLoading=true;status('Applying '+titles[theme]+' map…');const camera={center:map.getCenter(),zoom:map.getZoom(),bearing:map.getBearing(),pitch:theme==='minecraft'&&$('blocks').checked?42:0};try{map.setStyle(newStyle(),{diff:false});map.jumpTo(camera);}catch(e){styleLoading=false;status('Unable to apply theme: '+e.message,true);}},100);}
document.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{if(theme===b.dataset.style)return;theme=b.dataset.style;updateTheme();});$('labels').onchange=updateTheme;$('blocks').onchange=updateTheme;$('style-level').onchange=updateTheme;
async function init(){themeUI();try{if(typeof window.maplibregl?.Map!=='function')throw Error('MapLibre did not load. Check your internet connection.');const response=await fetch(STYLE);if(!response.ok)throw Error('Vector style request failed ('+response.status+').');base=await response.json();if(!Array.isArray(base.layers)||!base.sources)throw Error('Unexpected vector style format.');
 map=new maplibregl.Map({container:'map',style:newStyle(),center:[-.09033,51.51144],zoom:16,minZoom:3,maxZoom:20,attributionControl:true,dragRotate:false,touchZoomRotate:true,pitchWithRotate:false,pitch:theme==='minecraft'&&$('blocks').checked?42:0});
 map.touchZoomRotate?.disableRotation?.();map.addControl(new maplibregl.NavigationControl({showCompass:true,visualizePitch:true}),'top-right');map.addControl(new maplibregl.ScaleControl({unit:'metric'}),'bottom-left');map.on('styleimagemissing',e=>{try{if(!map.hasImage(e.id)){const image=QuestMapThemes.pattern(e.id);if(image)map.addImage(e.id,image,{pixelRatio:1});}}catch(err){console.warn('Map texture unavailable',err);}});map.on('style.load',()=>{for(const layer of map.getStyle().layers){const id=layer.paint?.['fill-pattern'];if(typeof id==='string'&&id.startsWith('quest-texture-')&&!map.hasImage(id)){try{const image=QuestMapThemes.pattern(id);if(image)map.addImage(id,image,{pixelRatio:1});}catch(err){console.warn('Map texture unavailable',err);}}}styleLoading=false;loaded=true;status('Map ready. Enable GPS or explore London manually.');$('pick').disabled=false;sync();});map.on('error',e=>{if(!loaded||styleLoading)status('Map loading error: '+(e.error?.message||'check your network'),true);});map.on('dragstart',()=>{$('follow').checked=false;});map.on('click',e=>{if(!picking)return;target=[e.lngLat.lng,e.lngLat.lat];setPick(false);sync();});map.on('zoomend',()=>text('zoom',map.getZoom().toFixed(1)));map.on('load',()=>{if(validFix()&&firstFix){firstFix=false;if($('follow').checked)goToPosition(Math.max(map.getZoom(),17));}sync();});sync();
 }catch(e){if(map){try{map.remove();}catch{}map=null;userMarker=null;destMarker=null;}status('Map unavailable: '+e.message+' GPS can still be tested below.',true);sync();}}
setInterval(sync,2000);window.addEventListener('pagehide',stopGPS);document.addEventListener('visibilitychange',()=>{if(document.hidden&&watch!==null){stopGPS();text('gps-status','Stopped while page hidden; re-enable GPS');}});init();
