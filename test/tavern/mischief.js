/* The curse alters presentation only; it never alters GPS or the destination. */
(function(root){
'use strict';
const effects=[
 {id:'turn',duration:8500,message:'The cartographer has reconsidered which way is up.'},
 {id:'ink',duration:6500,message:'Oh! Some of the street names appear to have survived.'},
 {id:'stains',duration:8000,message:'A rather unfortunate spill has obscured the evidence.'},
 {id:'memory',duration:6000,message:'Now, where did I put that tavern?'},
 {id:'zoom',duration:8500,message:'The zoom controls seem to have developed a mind of their own.'},
 {id:'tunnel',duration:7000,message:'I can only see a little of the city at a time.'},
 {id:'comment',duration:5500,message:'I am almost certain this map is of the correct town.'}
];
function create({apply,clear,available,random=Math.random,schedule=setTimeout,cancel=clearTimeout}){
 let running=false,auto=true,next=null,ending=null,current=null,last=null,generation=0;
 function cancelTimers(){if(next!==null)cancel(next);if(ending!==null)cancel(ending);next=ending=null;}
 function clearEffect(){if(current){const old=current;current=null;clear(old);}}
 function plan(){if(!running||!auto||next!==null||current)return;const token=generation;next=schedule(()=>{next=null;if(token!==generation||!running)return;if(available())trigger();else plan();},15000+Math.floor(random()*15001));}
 function trigger(){
  if(!running||!available())return false;
  cancelTimers();clearEffect();
  const pool=effects.filter(e=>e.id!==last);const effect=pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];current=effect;last=effect.id;
  try{apply(effect);}catch{clearEffect();plan();return false;}
  const token=generation;ending=schedule(()=>{ending=null;if(token!==generation||!running)return;clearEffect();plan();},effect.duration);
  return true;
 }
 function start(){if(running)return;running=true;generation++;plan();}
 function stop(){running=false;generation++;cancelTimers();clearEffect();last=null;}
 function setAuto(on){auto=!!on;if(!auto&&next!==null){cancel(next);next=null;}else if(auto)plan();}
 return {start,stop,trigger,setAuto,current:()=>current?.id||null,isRunning:()=>running};
}
root.TavernMischief={create,effects};
})(typeof window==='undefined'?globalThis:window);