(function(root){
'use strict';
const R=6371000,rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
function distance(a,b){const p=rad(a[1]),q=rad(b[1]),dp=q-p,dl=rad(b[0]-a[0]);const x=Math.sin(dp/2)**2+Math.cos(p)*Math.cos(q)*Math.sin(dl/2)**2;return 2*R*Math.asin(Math.sqrt(Math.min(1,x)));}
function bearing(a,b){const p=rad(a[1]),q=rad(b[1]),dl=rad(b[0]-a[0]);return (deg(Math.atan2(Math.sin(dl)*Math.cos(q),Math.cos(p)*Math.sin(q)-Math.sin(p)*Math.cos(q)*Math.cos(dl)))+360)%360;}
const normalize=a=>((a%360)+360)%360;
function landing(index,count,rotation,turns=6,jitter=0){if(count<1||index<0||index>=count)throw Error('Invalid wheel segment');const step=360/count,desired=normalize(-(index+.5)*step+jitter*step);return rotation+turns*360+normalize(desired-normalize(rotation));}
function segment(rotation,count){return Math.min(count-1,Math.floor(normalize(-rotation)/(360/count)));}
function direction(b){return ['N','NE','E','SE','S','SW','W','NW'][Math.round(b/45)%8];}
root.TavernMath={distance,bearing,landing,segment,direction};
})(typeof window==='undefined'?globalThis:window);