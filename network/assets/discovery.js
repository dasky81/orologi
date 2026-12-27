'use strict';
(() => {
 // Model families are discovery aids, not listings. No price, stock or certification is asserted.
 const models=[
 {brand:'Rolex',model:'Submariner',category:'Subacquei',image:'submariner.jpg'},
 {brand:'Omega',model:'Speedmaster',category:'Cronografi',image:'speedmaster.jpg'},
 {brand:'Patek Philippe',model:'Calatrava',category:'Classici',image:'calatrava.jpg'},
 {brand:'Audemars Piguet',model:'Royal Oak',category:'Sportivi',image:'royal-oak.jpg'},
 {brand:'Tudor',model:'Black Bay Chrono',category:'Cronografi',image:'black-bay.jpg'},
 {brand:'Rolex',model:'Cosmograph Daytona',category:'Cronografi',image:'daytona.jpg'},
 {brand:'Seiko',model:'SPB143',category:'Subacquei',image:'seiko-spb143.jpg'},
 {brand:'Tissot',model:'PRX Powermatic 80',category:'Sportivi',image:'tissot-prx.jpg'}
 ];
 const brands=['Rolex','Omega','Patek Philippe','Audemars Piguet','Tudor','Seiko','Cartier','Breitling','IWC','Longines','TAG Heuer','Panerai','Citizen','Grand Seiko','Tissot'];
 const send=query=>document.dispatchEvent(new CustomEvent('orologi:discovery',{detail:{query}}));
 const directory=document.querySelector('#model-directory');for(const m of models){const b=Oro.el('button','model-card');b.type='button';const visual=Oro.el('span','model-photo');const photo=document.createElement('img');photo.src='/assets/watches/'+m.image;photo.alt=m.brand+' '+m.model;photo.decoding='async';photo.loading='lazy';photo.addEventListener('error',()=>{photo.remove();visual.textContent='Foto non disponibile';});visual.append(photo);const info=Oro.el('span','model-copy');info.append(Oro.el('span','model-brand',m.brand),Oro.el('strong','',m.model),Oro.el('span','model-category',m.category));b.append(visual,info,Oro.el('span','model-action','→'));b.addEventListener('click',()=>send(m.brand+' '+m.model));directory.append(b);}
 const form=document.querySelector('#discovery-form'),input=document.querySelector('#discovery-query'),box=document.querySelector('#search-suggestions');let rows=[],active=-1;
 function hide(){box.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1;}
 function select(query){input.value=query;hide();send(query);}
 function highlight(){box.querySelectorAll('[role=option]').forEach((el,i)=>el.setAttribute('aria-selected',String(i===active)));if(active>=0){input.setAttribute('aria-activedescendant','suggestion-'+active);box.children[active]?.scrollIntoView({block:'nearest'});}else input.removeAttribute('aria-activedescendant');}
 function suggest(){const q=input.value.trim().toLowerCase();if(!q){hide();return;}const candidates=[...models.map(m=>({name:m.brand+' '+m.model,type:'Modello'})),...brands.map(name=>({name,type:'Marca'}))];rows=candidates.filter(r=>r.name.toLowerCase().includes(q)).slice(0,8);box.replaceChildren();if(!rows.length){hide();return;}active=-1;rows.forEach((r,i)=>{const b=Oro.el('button','suggestion');b.type='button';b.id='suggestion-'+i;b.setAttribute('role','option');b.setAttribute('aria-selected','false');b.append(Oro.el('span','',r.name),Oro.el('small','',r.type));b.addEventListener('click',()=>select(r.name));box.append(b);});box.hidden=false;input.setAttribute('aria-expanded','true');}
 input.addEventListener('input',suggest);input.addEventListener('focus',suggest);input.addEventListener('keydown',e=>{if(e.key==='Escape'){hide();return;}if(box.hidden)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();active=active<0?(e.key==='ArrowDown'?0:rows.length-1):(active+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length;highlight();}else if(e.key==='Enter'&&active>=0){e.preventDefault();select(rows[active].name);}});document.addEventListener('click',e=>{if(!form.contains(e.target))hide();});form.addEventListener('submit',e=>{e.preventDefault();select(input.value.trim());});
 // One private, exportable listing draft. No server, publishing, messages or payment.
 const key='orologi.shop.seller.draft.v1',sellerForm=document.querySelector('#seller-form'),status=document.querySelector('#seller-status'),exportBtn=document.querySelector('#export-draft'),discardBtn=document.querySelector('#discard-draft');
 const choice=(value,options,fallback)=>options.includes(value)?value:fallback;
 function validate(raw){if(!raw||typeof raw!=='object')return null;const brand=Oro.txt(raw.brand,60),model=Oro.txt(raw.model,100),price=Oro.number(raw.price);if(!brand||!model||price===null||price<=0)return null;return {brand,model,ref:Oro.txt(raw.ref,60),sellerType:choice(raw.sellerType,['Privato','Professionale'],'Privato'),condition:choice(raw.condition,['Nuovo','Usato','Da verificare'],'Da verificare'),papers:choice(raw.papers,['Da indicare','Scatola e documenti','Solo orologio','Corredo parziale'],'Da indicare'),price,description:Oro.txt(raw.description,1000)};}
 let draft=validate(Oro.get(key)[0]);function setButtons(){exportBtn.disabled=!draft;discardBtn.disabled=!draft;}
 if(draft){for(const [k,v] of Object.entries(draft)){if(k==='sellerType'){sellerForm.querySelectorAll('[name=sellerType]').forEach(x=>x.checked=x.value===v);}else{const field=sellerForm.elements.namedItem(k);if(field)field.value=v;}}status.textContent='Bozza privata ripristinata.';}setButtons();
 sellerForm.addEventListener('submit',e=>{e.preventDefault();draft=validate(Object.fromEntries(new FormData(sellerForm)));if(!draft){status.textContent='Controlla marca, modello e prezzo.';return;}const ok=Oro.save(key,[draft]);setButtons();status.textContent=ok?'Bozza salvata sul dispositivo. Non è stata pubblicata.':'Bozza conservata solo per questa sessione. Esportala prima di uscire.';});exportBtn.addEventListener('click',()=>{if(draft)Oro.download(JSON.stringify({version:1,draft},null,2),'orologi-shop-bozza.json','application/json');});discardBtn.addEventListener('click',()=>{if(!draft||!confirm('Eliminare la bozza locale?'))return;Oro.save(key,[]);draft=null;sellerForm.reset();setButtons();status.textContent='Bozza eliminata.';});
})();
