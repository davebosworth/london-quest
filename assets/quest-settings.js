/* Names are entered by the Guardian on this browser, never built into the site. */
(function(root){
'use strict';
const key='lq_adventurers_v1',path='/london-quest/';
const clean=value=>typeof value==='string'?value.trim().slice(0,30):'';
function normalize(value){return {explorer:clean(value?.explorer),magic:clean(value?.magic)};}
function get(){try{const raw=document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(key+'='));return normalize(raw?JSON.parse(decodeURIComponent(raw.slice(key.length+1))):{});}catch{return normalize({});}}
function set(value){const data=normalize(value);if(!data.explorer&&!data.magic){clear();return data;}document.cookie=key+'='+encodeURIComponent(JSON.stringify(data))+'; Max-Age=7776000; Path='+path+'; SameSite=Strict; Secure';const saved=get();if(saved.explorer!==data.explorer||saved.magic!==data.magic)throw Error('The browser did not save the cookie. Use the HTTPS London Quest site and allow first-party cookies.');return saved;}
function clear(){document.cookie=key+'=; Max-Age=0; Path='+path+'; SameSite=Strict; Secure';}
function display(){const a=get();return [a.explorer||'Explorer',a.magic||'Keeper of Magic'].join(' & ');}
root.QuestSettings={get,set,clear,display,normalize};
})(window);