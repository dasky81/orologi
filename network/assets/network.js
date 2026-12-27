'use strict';
const Oro = (() => {
  const format = new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
  const el = (name,cls,value) => {const e=document.createElement(name);if(cls)e.className=cls;if(value!==undefined)e.textContent=String(value);return e;};
  const get = (key) => {try{const data=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(data)?data:[];}catch{return [];}};
  const save = (key,data) => {try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false;}};
  const id = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);
  const number = (v,max=10000000) => {if(v==null||String(v).trim()==='')return null;const n=Number(v);return Number.isFinite(n)&&n>=0&&n<=max?Math.round(n*100)/100:null;};
  const txt=(value,max=100)=>typeof value==='string'?value.trim().slice(0,max):'';
  const safeUrl=(s)=>{try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
  const download=(text,name,mime)=>{const u=URL.createObjectURL(new Blob([text],{type:mime}));const a=el('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);};
  const euro=n=>format.format(n);
  return {el,get,save,id,number,txt,safeUrl,download,euro};
})();
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('.filter').forEach(x=>{x.classList.toggle('active',x===button);x.setAttribute('aria-pressed',String(x===button));});
 document.querySelectorAll('[data-category]').forEach(x=>x.hidden=button.dataset.filter!=='Tutte'&&x.dataset.category!==button.dataset.filter);
}));
