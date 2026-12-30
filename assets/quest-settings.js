/* Browser-only names. No cookies are created; migrate and expire legacy cookie. */
(function(root){
'use strict';
const key='lq_adventurers_v2',legacy='lq_adventurers_v1',path='/london-quest/',ttl=90*86400000;
const clean=value=>typeof value==='string'?value.trim().slice(0,30):'';
function normalize(value){return {explorer:clean(value?.explorer),magic:clean(value?.magic)};}
function expireCookie(){document.cookie=legacy+'=; Max-Age=0; Path='+path+'; SameSite=Strict; Secure';}
function get(){try{const raw=root.localStorage.getItem(key);if(!raw)return normalize({});const record=JSON.parse(raw);if(!Number.isFinite(record.expires)||Date.now()>=record.expires){root.localStorage.removeItem(key);return normalize({});}return normalize(record);}catch{return normalize({});}}
function set(value){const data=normalize(value);if(!data.explorer&&!data.magic){clear();return data;}expireCookie();try{root.localStorage.setItem(key,JSON.stringify({...data,expires:Date.now()+ttl}));const saved=get();if(saved.explorer!==data.explorer||saved.magic!==data.magic)throw Error();return saved;}catch{throw Error('Browser storage is unavailable. Allow local site storage to remember names.');}}
function clear(){expireCookie();try{root.localStorage.removeItem(key);}catch{throw Error('Unable to clear browser storage. Use your browser’s site settings.');}}
function migrate(){let old;try{const raw=document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(legacy+'='));if(raw)old=normalize(JSON.parse(decodeURIComponent(raw.slice(legacy.length+1))));}catch{}finally{try{expireCookie();}catch{}}if(old&&(old.explorer||old.magic)){try{if(!root.localStorage.getItem(key))set(old);}catch{}}}
function display(){const a=get();return [a.magic||'Keeper of Magic',a.explorer||'Explorer'].join(' & ');}
migrate();root.QuestSettings={get,set,clear,display,normalize};
})(window);