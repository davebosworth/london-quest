/* Runtime map styling for OpenMapTiles-compatible OpenFreeMap vectors. */
(function(root){
const palettes={
 minecraft:{background:'#a8b981',land:'#a4b77c',grass:'#80a857',wood:'#638b4c',water:'#5dabc7',waterLine:'#4b91b4',building:'#a69a83',outline:'#766b56',road:'#e6d4a2',major:'#e8bf79',casing:'#938465',path:'#d9d0aa',rail:'#8c8278',label:'#273c2b',halo:'#f1e6c5',parkLabel:'#3d6039',border:'#6e8359',roof:'#b3a48a'},
 marauder:{background:'#e6cda4',land:'#e4c99e',grass:'#d0c098',wood:'#c8b58d',water:'#c3b79e',waterLine:'#937d63',building:'#c9a67c',outline:'#886749',road:'#f3dfba',major:'#f1d6a6',casing:'#ab8b65',path:'#e5cb9d',rail:'#9a775b',label:'#65442e',halo:'#f1dfbc',parkLabel:'#776043',border:'#a48762',roof:'#c9a67c'}
};
const clone=x=>JSON.parse(JSON.stringify(x));
function category(l){return ((l['source-layer']||'')+' '+l.id).toLowerCase();}
function style(base,theme,options={}){
 const s=clone(base),p=palettes[theme],labels=options.labels!==false;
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
     }
     if(l.type==='line'){
       delete paint['line-pattern'];
       paint['line-color']=water?p.waterLine:building?p.outline:rail?p.rail:road?(casing?p.casing:/path|pedestrian|footway|track|cycleway/.test(k)?p.path:major?p.major:p.road):p.border;
       if(road&&!rail){layout['line-cap']='round';layout['line-join']=theme==='minecraft'?'miter':'round';}
     }
     if(l.type==='symbol'){
       if(layout['text-field']){paint['text-color']=water?p.waterLine:park?p.parkLabel:p.label;paint['text-halo-color']=p.halo;paint['text-halo-width']=1.5;paint['text-halo-blur']=0;paint['text-opacity']=1;}
       if(layout['icon-image']){paint['icon-opacity']=0;}
       if(!layout['text-field']||/poi|housenumber|airport|aerodrome/.test(k))layout.visibility='none';
     }
     if(l.type==='fill-extrusion'||l.type==='hillshade')layout.visibility='none';
   }
   // Use the existing building source and retain street labels above the blocks.
   if(theme==='minecraft'&&options.blocks){
     const b=s.layers.find(l=>l.type==='fill'&&l['source-layer']==='building');
     if(b){
       const block={id:'quest-block-buildings',type:'fill-extrusion',source:b.source,'source-layer':b['source-layer'],minzoom:14,paint:{'fill-extrusion-color':p.roof,'fill-extrusion-height':['step',['coalesce',['to-number',['get','render_height'],0],0],6,8,8,12,12,16,16,24,24,32,32,48,48,64],'fill-extrusion-base':0,'fill-extrusion-opacity':0.9,'fill-extrusion-vertical-gradient':false}};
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
root.QuestMapThemes={style,palettes};
})(typeof window==='undefined'?globalThis:window);