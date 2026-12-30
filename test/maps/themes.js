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
const clone=x=>JSON.parse(JSON.stringify(x));
function category(l){return ((l['source-layer']||'')+' '+l.id).toLowerCase();}
function style(base,theme,options={}){
 const s=clone(base),level=Math.max(0,Math.min(2,Number(options.level)||0)),p=level>0?dramatic[theme]:palettes[theme],labels=options.labels!==false;
 if(p){
   s.name=theme==='minecraft'?'London Quest — Overworld':'London Quest — Marauder';
   for(const l of s.layers){
     const k=category(l), paint=l.paint||(l.paint={}),layout=l.layout||(l.layout={});
     const water=/water|ocean|river|lake/.test(k),building=/building/.test(k),park=/park|grass|wood|forest|landcover|recreation|garden/.test(k),road=/transportation|highway|road|street|bridge|tunnel|path/.test(k),rail=/rail/.test(k),casing=/casing|outline|border/.test(l.id),major=/motorway|trunk|primary|secondary/.test(k);
     if(l.type==='background'){delete paint['background-pattern'];paint['background-color']=p.background;paint['background-opacity']=1;}
     if(l.type==='fill'){
       delete paint['fill-pattern'];
       paint['fill-color']=water?p.water:building?p.building:park?(/wood|forest/.test(k)?p.wood:p.grass):p.land;
       if(building){paint['fill-outline-color']=p.outline;paint['fill-opacity']=1;}
       if(water){paint['fill-opacity']=1;paint['fill-outline-color']=p.waterLine;}
       if(level&&(building||water||park)){const kind=building?'building':water?'water':/wood|forest/.test(k)?'wood':'grass';paint['fill-pattern']='quest-texture-'+theme+'-'+level+'-'+kind;}
     }
     if(l.type==='line'){
       delete paint['line-pattern'];
       paint['line-color']=water?p.waterLine:building?p.outline:rail?p.rail:road?(casing?p.casing:/path|pedestrian|footway|track|cycleway/.test(k)?p.path:major?p.major:p.road):p.border;
       if(road&&!rail){layout['line-cap']=level&&theme==='minecraft'?'square':'round';layout['line-join']=theme==='minecraft'?'miter':'round';if(level&&/path|pedestrian|footway|track|cycleway/.test(l.id)&&!casing)paint['line-dasharray']=theme==='marauder'?[1,1.2]:[2,1];}
     }
     if(l.type==='symbol'){
       if(layout['text-field']){paint['text-color']=water?p.waterLine:park?p.parkLabel:p.label;paint['text-halo-color']=p.halo;paint['text-halo-width']=1.5;paint['text-halo-blur']=0;paint['text-opacity']=1;}
       if(layout['icon-image']){paint['icon-opacity']=0;}
       if(!layout['text-field']||/poi|housenumber|airport|aerodrome/.test(k))layout.visibility='none';
     }
     if(l.type==='fill-extrusion'||l.type==='hillshade')layout.visibility='none';
     if(level===2&&l.type==='symbol'&&layout['text-field']){
       if(/housenumber|poi|airport|aerodrome|mountain|peak/.test(k))layout.visibility='none';
       paint['text-halo-width']=1.8;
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
 const m=/^quest-texture-(minecraft|marauder)-([12])-(building|water|wood|grass)$/.exec(id);
 if(!m)return null;
 const [,theme,n,kind]=m,level=Number(n),p=dramatic[theme];
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const c=canvas.getContext('2d');if(!c)return null;
 c.fillStyle=p[kind];c.fillRect(0,0,64,64);
 let seed=kind.length*371+level*109;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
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
root.QuestMapThemes={style,palettes,pattern};
})(typeof window==='undefined'?globalThis:window);