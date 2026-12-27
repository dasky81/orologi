'use strict';
(() => {
 const key='orologi.offer.v1',form=document.querySelector('#offer-form'),list=document.querySelector('#offer-list'),summary=document.querySelector('#offer-summary'),status=document.querySelector('#offer-status');
 function validate(o){if(!o||typeof o!=='object')return null;const model=Oro.txt(o.model),ref=Oro.txt(o.ref,60),seller=Oro.txt(o.seller),price=Oro.number(o.price),shipping=Oro.number(o.shipping,100000);if(!model||!ref||!seller||price===null||price===0||shipping===null)return null;return {id:Oro.txt(o.id,80)||Oro.id(),model,ref,seller,price,shipping,condition:['Nuovo','Usato','Da verificare'].includes(o.condition)?o.condition:'Da verificare',url:Oro.safeUrl(o.url)};}
 let offers=Oro.get(key).map(validate).filter(Boolean);
 function persist(){status.textContent=Oro.save(key,offers)?'Confronto salvato sul dispositivo.':'Salvataggio non disponibile: i dati valgono solo per questa sessione.';render();}
 function render(){list.replaceChildren();if(!offers.length){summary.textContent='Nessun confronto attivo.';list.append(Oro.el('p','row-empty','Aggiungi due o più offerte per la stessa referenza e condizione.'));return;}
 const sorted=[...offers].sort((a,b)=>a.price+a.shipping-b.price-b.shipping);
 summary.textContent=offers.length+' offerte personali. I totali sono ordinati dal più basso; verifica che referenze e condizioni coincidano.';
 const groups=new Map();for(const o of sorted){const k=[o.model,o.ref,o.condition].map(x=>x.toLowerCase().trim()).join('|');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);}
 for(const rows of groups.values()){if(rows.length>1){let delta=(rows.at(-1).price+rows.at(-1).shipping)-(rows[0].price+rows[0].shipping);list.append(Oro.el('p','summary',rows[0].model+' · '+rows[0].ref+' · '+rows[0].condition+' — differenza tra massimo e minimo: '+Oro.euro(delta)));}
 for(const o of rows){const row=Oro.el('article','item'),left=Oro.el('div');left.append(Oro.el('div','item-title',o.model+' · '+o.ref),Oro.el('div','meta',o.seller+' · '+o.condition+' · spedizione '+Oro.euro(o.shipping)));row.append(left,Oro.el('div','item-value',Oro.euro(o.price+o.shipping)));const actions=Oro.el('div','actions');if(o.url){const a=Oro.el('a','small outline','Apri annuncio');a.href=o.url;a.target='_blank';a.rel='noopener noreferrer';actions.append(a);}const del=Oro.el('button','small outline','Rimuovi');del.type='button';del.addEventListener('click',()=>{offers=offers.filter(x=>x.id!==o.id);persist();});actions.append(del);row.append(actions);list.append(row);}
 }}
 form.addEventListener('submit',e=>{e.preventDefault();const o=validate(Object.fromEntries(new FormData(form)));if(!o){status.textContent='Controlla referenza, venditore e importi.';return;}if(offers.length>=200){status.textContent='Limite locale di 200 offerte raggiunto.';return;}offers.push(o);form.reset();persist();});
 document.querySelector('#clear-offers').addEventListener('click',()=>{if(offers.length&&confirm('Eliminare tutte le offerte locali?')){offers=[];persist();}});
 render();
})();
