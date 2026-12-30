/* Runtime map styling for OpenMapTiles-compatible OpenFreeMap vectors. */
(function(root){
const palettes={
 minecraft:{background:'#a8b981',land:'#a4b77c',grass:'#80a857',wood:'#638b4c',water:'#5dabc7',waterLine:'#4b91b4',building:'#a69a83',outline:'#766b56',road:'#e6d4a2',major:'#e8bf79',casing:'#938465',path:'#d9d0aa',rail:'#8c8278',label:'#273c2b',halo:'#f1e6c5',parkLabel:'#3d6039',border:'#6e8359',roof:'#b3a48a'},
 marauder:{background:'#e6cda4',land:'#e4c99e',grass:'#d0c098',wood:'#c8b58d',water:'#c3b79e',waterLine:'#937d63',building:'#c9a67c',outline:'#886749',road:'#f3dfba',major:'#f1d6a6',casing:'#ab8b65',path:'#e5cb9d',rail:'#9a775b',label:'#65442e',halo:'#f1dfbc',parkLabel:'#776043',border:'#a48762',roof:'#c9a67c'}
};
const dramatic={
 minecraft:{background:'#799e4f',land:'#85a653',grass:'#54983e',wood:'#387640',water:'#438fca',waterLine:'#245d90',building:'#ae9c85',outline:'#5b4e3f',road:'#e6ca96',major:'#f0ce89',casing:'#716249',path:'#d9c8a2',rail:'#665b50',label:'#1d2920',halo:'#f6e8c6',parkLabel:'#234f27',border:'#4c7839',roof:'#b6a28a'},
 marauder:{background:'#dec095',land:'#e8cda4',grass:'#cbb185',wood:'#bfa477',water:'#c5af8a',waterLine:'#805436',building:'#c5a078',outline:'#805132',road:'#f5e0bc',major:'#f4d9a4',casing:'#a97d52',path:'#e8c99a',rail:'#855436',label:'#59341e',halo:'#f7e5bd',parkLabel:'#705032',border:'#9f7147',roof:'#b68b5e'}
};
const artifact={
 minecraft:{background:'#6c9b44',land:'#7fa34d',grass:'#548d32',wood:'#376c36',water:'#377fbb',waterLine:'#255d92',building:'#b49b7b',outline:'#51412e',road:'#ddc99c',major:'#f0d5a1',casing:'#87714d',path:'#dfcca3',rail:'#665847',label:'#2a291a',halo:'#fff0c7',parkLabel:'#244b27',border:'#527332',roof:'#b79b78'},
 marauder:{background:'#d7b57b',land:'#e7c995',grass:'#d6b780',wood:'#c4a16b',water:'#c3a678',waterLine:'#704325',building:'#c69a63',outline:'#694021',road:'#f4deb1',major:'#f7e1b7',casing:'#95693d',path:'#eed4a5',rail:'#76502d',label:'#492b19',halo:'#f6dfaf',parkLabel:'#62451f',border:'#876039',roof:'#bc8c53'}
};
const clone=x=>JSON.parse(JSON.stringify(x));
function category(l){return ((l['source-layer']||'')+' '+l.id).toLowerCase();}
function style(base,theme,options={}){
 const s=clone(base),level=Math.max(0,Math.min(3,Number(options.level)||0)),p=level===3?artifact[theme]:level>0?dramatic[theme]:palettes[theme],labels=options.labels!==false;
 const themedFonts=!!p&&options.themedFonts!==false&&level>0;
 if(themedFonts)delete s.glyphs; // MapLibre >=5.11 uses CSS/local fonts in the absence of a glyphs URL.
 if(p){
   s.name=theme==='minecraft'?'London Quest — Overworld':'London Quest — Marauder';
   for(const l of s.layers){
     const k=category(l), paint=l.paint||(l.paint={}),layout=l.layout||(l.layout={});
     const water=/water|ocean|river|lake/.test(k),building=/building/.test(k),park=/park|grass|wood|forest|landcover|recreation|garden/.test(k),road=/transportation|highway|road|street|bridge|tunnel|path/.test(k),rail=/rail/.test(k),casing=/casing|outline|border/.test(l.id),major=/motorway|trunk|primary|secondary/.test(k);
     if(l.type==='background'){delete paint['background-pattern'];paint['background-color']=p.background;paint['background-opacity']=1;if(level===3)paint['background-pattern']='quest-texture-'+theme+'-3-land';}
     if(l.type==='fill'){
       delete paint['fill-pattern'];
       paint['fill-color']=water?p.water:building?p.building:park?(/wood|forest/.test(k)?p.wood:p.grass):p.land;
       if(building){paint['fill-outline-color']=p.outline;paint['fill-opacity']=1;}
       if(water){paint['fill-opacity']=1;paint['fill-outline-color']=p.waterLine;}
       if(level&&(building||water||park||level===3)){const kind=building?'building':water?'water':park?(/wood|forest/.test(k)?'wood':'grass'):'land';paint['fill-pattern']='quest-texture-'+theme+'-'+level+'-'+kind;} 
     }
     if(l.type==='line'){
       delete paint['line-pattern'];
       paint['line-color']=water?p.waterLine:building?p.outline:rail?p.rail:road?(casing?p.casing:/path|pedestrian|footway|track|cycleway/.test(k)?p.path:major?p.major:p.road):p.border;
       if(road&&!rail){layout['line-cap']=level&&theme==='minecraft'?'square':'round';layout['line-join']=theme==='minecraft'?'miter':'round';if(level&&/path|pedestrian|footway|track|cycleway/.test(l.id)&&!casing)paint['line-dasharray']=theme==='marauder'?[1,1.2]:[2,1];}
     }
     if(l.type==='symbol'){
       if(layout['text-field']){
         if(themedFonts){
           layout['text-font']=theme==='minecraft'?['Pixelify Sans','monospace']:['IM Fell English','Georgia','serif'];
           // The base style may use formatted sections with explicit font overrides.
           // Retain their text and other formatting but use the themed font consistently.
           const retheme=value=>Array.isArray(value)?value.map(retheme):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([key,v])=>[key,key==='text-font'?['literal',layout['text-font']]:retheme(v)])):value;
           layout['text-field']=retheme(layout['text-field']);
         }
         paint['text-color']=water?p.waterLine:park?p.parkLabel:p.label;paint['text-halo-color']=p.halo;paint['text-halo-width']=1.5;paint['text-halo-blur']=0;paint['text-opacity']=1;}
       if(layout['icon-image']){paint['icon-opacity']=0;}
       if(!layout['text-field']||/poi|housenumber|airport|aerodrome/.test(k))layout.visibility='none';
     }
     if(l.type==='fill-extrusion'||l.type==='hillshade')layout.visibility='none';
     if(level>=2&&l.type==='symbol'&&layout['text-field']){
       if(/housenumber|poi|airport|aerodrome|mountain|peak/.test(k))layout.visibility='none';
       paint['text-halo-width']=1.8;
       if(level===3){if(/place|boundary|housenumber|mountain/.test(k)&&!road&&!water)layout.visibility='none';if(theme==='minecraft'&&road)layout['text-transform']='uppercase';if(road)layout['text-letter-spacing']=theme==='minecraft'?.06:.035;paint['text-halo-width']=theme==='marauder'?1:1.6;}
     }
   }
   if(level>0){
     const b=s.layers.find(l=>l.type==='fill'&&l['source-layer']==='building');
     if(b){
       const at=s.layers.findIndex(l=>l.type==='symbol');
       const ink={id:'quest-building-ink',type:'line',source:b.source,'source-layer':b['source-layer'],minzoom:14,layout:{'line-join':'miter'},paint:{'line-color':p.outline,'line-width':['interpolate',['linear'],['zoom'],14,.35,16,level===2?1.25:.8,19,level===2?2:1.4],'line-opacity':.85}};
       if(b.filter)ink.filter=clone(b.filter);
       s.layers.splice(at<0?s.layers.length:at,0,ink);
     }
   }
   // Artifact mode: illustrated ink/block shadows and real OSM point-of-interest symbols.
   if(level===3){
     const b=s.layers.find(l=>l.type==='fill'&&l['source-layer']==='building');
     if(b){const shadow={id:'quest-artifact-building-shadow',type:'fill',source:b.source,'source-layer':b['source-layer'],minzoom:14,paint:{'fill-color':theme==='marauder'?'#64401e':'#423525','fill-opacity':.38,'fill-translate':[3,4],'fill-translate-anchor':'viewport'}};if(b.filter)shadow.filter=clone(b.filter);s.layers.splice(s.layers.indexOf(b),0,shadow);}
     const poi=s.layers.find(l=>l.type==='symbol'&&l['source-layer']==='poi');
     if(poi){
       const types=['place_of_worship','church','cathedral','castle','monument','memorial','historic','museum','park','garden','station','railway','town_hall','library'];
       const key=['coalesce',['get','subclass'],['get','class'],''];
       const choose=['match',key,['place_of_worship','church','cathedral','castle'],'quest-emblem-'+theme+'-tower',['park','garden'],'quest-emblem-'+theme+'-tree',['station','railway'],'quest-emblem-'+theme+'-station','quest-emblem-'+theme+'-star'];
       const emblem={id:'quest-artifact-emblems',type:'symbol',source:poi.source,'source-layer':poi['source-layer'],minzoom:15.5,filter:['any',['in',['get','class'],['literal',types]],['in',['get','subclass'],['literal',types]]],layout:{'icon-image':choose,'icon-size':['interpolate',['linear'],['zoom'],15.5,.65,18,1.05],'icon-allow-overlap':false,'icon-padding':12},paint:{'icon-opacity':.95}};
       s.layers.push(emblem);
     }
   }
   // Use the existing building source and retain street labels above the blocks.
   if(theme==='minecraft'&&options.blocks){
     const b=s.layers.find(l=>l.type==='fill'&&l['source-layer']==='building');
     if(b){
       const block={id:'quest-block-buildings',type:'fill-extrusion',source:b.source,'source-layer':b['source-layer'],minzoom:14,paint:{'fill-extrusion-color':p.roof,'fill-extrusion-height':['step',['coalesce',['to-number',['get','render_height'],0],0],6,8,8,12,12,16,16,24,24,32,32,48,48,64,64],'fill-extrusion-base':0,'fill-extrusion-opacity':0.9,'fill-extrusion-vertical-gradient':false}};
       const at=s.layers.findIndex(l=>l.type==='symbol');s.layers.splice(at<0?s.layers.length:at,0,block);
     }
   }
 }
 if(!labels)for(const l of s.layers)if(l.type==='symbol'&&l.layout?.['text-field']){l.paint=l.paint||{};l.paint['text-opacity']=0;l.paint['icon-opacity']=0;}
 s.sources=s.sources||{};s.sources['quest-navigation']={type:'geojson',data:{type:'FeatureCollection',features:[]}};
 const accent=theme==='marauder'?'#9a3826':theme==='minecraft'?'#137e98':'#2468b0';
 s.layers.push({id:'quest-accuracy-fill',type:'fill',source:'quest-navigation',filter:['==',['get','kind'],'accuracy'],paint:{'fill-color':accent,'fill-opacity':.12}},{id:'quest-accuracy-edge',type:'line',source:'quest-navigation',filter:['==',['get','kind'],'accuracy'],paint:{'line-color':accent,'line-width':1.5,'line-opacity':.8}},{id:'quest-direct-line',type:'line',source:'quest-navigation',filter:['==',['get','kind'],'line'],paint:{'line-color':accent,'line-width':2.5,'line-dasharray':[2,2]}});
 return s;
}
// Generate seamless 64px tiles locally. Patterns are attached to real vector features.
function pattern(id){
 if(id.startsWith('quest-emblem-'))return emblemImage(id);
 const m=/^quest-texture-(minecraft|marauder)-([123])-(building|water|wood|grass|land)$/.exec(id);
 if(!m)return null;
 const [,theme,n,kind]=m,level=Number(n),p=level===3?artifact[theme]:dramatic[theme];
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const c=canvas.getContext('2d');if(!c)return null;
 c.fillStyle=p[kind];c.fillRect(0,0,64,64);
 let seed=kind.length*371+level*109;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 if(level===3){
   const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
   if(theme==='minecraft'){
     // Pixel-art terrain with tile edges and discrete highlights; buildings get contrasting roof tiles.
     const step=kind==='land'?8:4;for(let y=0;y<64;y+=step)for(let x=0;x<64;x+=step){const r=rand();rect(x,y,step,step,r>.5?'rgba(255,245,174,'+((r-.5)*.35)+')':'rgba(18,43,14,'+((.5-r)*.4)+')');}
     if(kind==='land'||kind==='grass'||kind==='wood'){for(let y=0;y<64;y+=16)for(let x=0;x<64;x+=16){rect(x,y,16,1,'#ffffff22');rect(x,y,1,16,'#ffffff18');rect(x+15,y,1,16,'#253d2422');rect(x,y+15,16,1,'#253d2422');}if(kind!=='land')for(let y=6;y<64;y+=21)for(let x=6;x<64;x+=21){rect(x+5,y+7,10,10,'#22472955');rect(x+3,y+6,4,8,'#73512f');rect(x,y+2,10,9,'#254e2a');rect(x+1,y,8,8,'#417b36');rect(x+2,y+1,4,4,'#6ba34a');}}
     if(kind==='building'){for(let y=0;y<64;y+=8){rect(0,y,64,1,'#5e452d66');for(let x=y%16?8:0;x<64;x+=16){rect(x,y,1,8,'#5e452d66');rect(x+1,y+1,14,1,'#f9dbad77');}}}
     if(kind==='water'){for(let y=4;y<64;y+=12)for(let x=(y%24?0:8);x<64;x+=24){rect(x,y,12,2,'#a7e0ef66');rect(x+5,y+3,15,2,'#245b9655');}}
   }else{
     for(let i=0;i<650;i++){const x=rand()*64,y=rand()*64;rect(x,y,1+rand()*1.5,1,rand()>.5?'#fff2c125':'#71451c20');}
     c.lineWidth=1;c.strokeStyle=kind==='building'?'#75451f88':'#88613455';
     if(kind==='building'){for(let x=-64;x<128;x+=6){c.beginPath();c.moveTo(x,0);c.lineTo(x+64,64);c.stroke();}c.strokeStyle='#6c401e33';for(let x=-64;x<128;x+=12){c.beginPath();c.moveTo(x,64);c.lineTo(x+64,0);c.stroke();}}
     if(kind==='water'){for(let y=4;y<64;y+=10){c.beginPath();for(let x=0;x<=64;x+=2){const yy=y+Math.sin(x*Math.PI/16)*2;x?c.lineTo(x,yy):c.moveTo(x,yy);}c.stroke();}}
     if(kind==='grass'||kind==='wood'){for(const [x,y] of [[12,12],[44,15],[24,46],[55,52]]){c.strokeStyle='#694b2e99';c.beginPath();c.moveTo(x,y+8);c.lineTo(x,y-4);c.moveTo(x-6,y+1);c.quadraticCurveTo(x-7,y-9,x,y-11);c.quadraticCurveTo(x+8,y-9,x+6,y+1);c.quadraticCurveTo(x,y+5,x-6,y+1);c.stroke();}}
   }
   return c.getImageData(0,0,64,64);
 }
 if(theme==='minecraft'){
   const step=kind==='building'?8:kind==='water'?8:4;
   for(let y=0;y<64;y+=step)for(let x=0;x<64;x+=step){const r=rand();c.fillStyle=r>.5?'rgba(255,255,220,'+((r-.5)*(level===2?.7:.38))+')':'rgba(20,35,15,'+((.5-r)*(level===2?.75:.4))+')';c.fillRect(x,y,step,step);}
   if(kind==='building'&&level===2){c.strokeStyle='rgba(69,53,38,.2)';c.lineWidth=1;for(let y=0;y<64;y+=16){c.beginPath();c.moveTo(0,y+.5);c.lineTo(64,y+.5);c.stroke();for(let x=(y%32?8:0);x<64;x+=16){c.beginPath();c.moveTo(x+.5,y);c.lineTo(x+.5,y+16);c.stroke();}}}
   if(kind==='water'){c.fillStyle='rgba(207,245,255,.25)';for(let y=4;y<64;y+=16)for(let x=(y%32?8:0);x<64;x+=32)c.fillRect(x,y,13,2);}
 }else{
   // Fine paper grain and hand-engraved hatch marks.
   for(let i=0;i<400;i++){const x=rand()*64,y=rand()*64;c.fillStyle=rand()>.5?'rgba(255,245,214,.12)':'rgba(94,56,28,.08)';c.fillRect(x,y,1,1);}
   c.strokeStyle=kind==='water'?'rgba(106,73,42,.22)':'rgba(100,62,31,'+(level===2?.28:.15)+')';c.lineWidth=1;
   if(kind==='building'){for(let x=-64;x<128;x+=level===2?8:16){c.beginPath();c.moveTo(x,0);c.lineTo(x+64,64);c.stroke();}}
   else if(kind==='water'){for(let y=8;y<64;y+=16){c.beginPath();for(let x=0;x<=64;x+=4){const v=y+Math.sin(x*Math.PI/16)*2;x?c.lineTo(x,v):c.moveTo(x,v);}c.stroke();}}
   else if(level===2){for(let y=8;y<64;y+=16)for(let x=8;x<64;x+=16){c.beginPath();c.moveTo(x-2,y+2);c.lineTo(x,y-3);c.lineTo(x+2,y+2);c.stroke();}}
 }
 return c.getImageData(0,0,64,64);
}
function emblemImage(id){
 const m=/^quest-emblem-(minecraft|marauder)-(tower|tree|station|star)$/.exec(id);if(!m)return null;
 const [,theme,kind]=m,canvas=document.createElement('canvas');canvas.width=canvas.height=48;const c=canvas.getContext('2d');if(!c)return null;
 const mc=theme==='minecraft',ink=mc?'#3e3424':'#67401f',paper=mc?'#e6d0a0':'#f2d9a7';
 c.lineWidth=2;c.strokeStyle=ink;c.fillStyle=paper;c.beginPath();if(mc)c.rect(5,5,38,38);else c.arc(24,24,20,0,Math.PI*2);c.fill();c.stroke();
 c.strokeStyle=ink;c.lineWidth=2;c.lineJoin='round';c.lineCap='round';
 function poly(points,fill){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();c.stroke();}
 if(kind==='tower'){poly([[15,38],[15,22],[20,22],[20,16],[17,16],[24,8],[31,16],[28,16],[28,22],[33,22],[33,38]],mc?'#a6a2a1':'#b78c56');c.strokeRect(21,28,6,10);c.strokeRect(22,19,4,5);}
 else if(kind==='tree'){c.fillStyle=ink;c.fillRect(22,26,4,12);poly(mc?[[12,28],[12,17],[17,17],[17,10],[31,10],[31,17],[36,17],[36,28]]:[[11,29],[18,20],[14,20],[24,9],[34,20],[30,20],[37,29]],mc?'#549140':'#c09d65');}
 else if(kind==='station'){poly([[12,36],[12,20],[24,10],[36,20],[36,36]],mc?'#b38a5e':'#c69b64');c.strokeRect(18,23,12,12);c.beginPath();c.moveTo(24,23);c.lineTo(24,35);c.stroke();}
 else{poly([[24,9],[28,20],[39,24],[28,28],[24,39],[20,28],[9,24],[20,20]],mc?'#e8b53c':'#a6743b');}
 return c.getImageData(0,0,48,48);
}
root.QuestMapThemes={style,palettes,pattern};
})(typeof window==='undefined'?globalThis:window);