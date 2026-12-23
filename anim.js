// Animations du portfolio. Aucune bibliothèque, aucun envoi de données.
{
const $$=(s,e=document)=>[...e.querySelectorAll(s)],$=(s,e=document)=>e.querySelector(s);
const calme=matchMedia('(prefers-reduced-motion: reduce)');
const attendre=ms=>new Promise(f=>setTimeout(f,ms));
document.documentElement.className='js';

// Signale brièvement la cible d'un lien interne
let fin;
function signaler(){
  const id=decodeURIComponent(location.hash.slice(1)),c=id&&document.getElementById(id);
  $$('.hit').forEach(e=>e.classList.remove('hit'));clearTimeout(fin);
  if(!c)return;
  c.classList.add('hit');fin=setTimeout(()=>c.classList.remove('hit'),3000);
}
addEventListener('hashchange',signaler);
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(a){const m=a.closest('details.m');if(m)m.open=false;if(a.hash===location.hash)signaler()}
});
signaler();

// 1. Liens entre bases et projets
const tab=$('table.u'),zone=$('#projets');
if(tab&&zone){
  const P={iv:['INUBIL-Verify',/inubil-verify-presentation/],pk:['Predykt',/predykt/],covoiturage:['Covoiturage',/mboa-drive/],spam:['SMS indésirables',/detecteur-spam/],transtechno:['Transtechno',/transtechno/],nurse:['Nurse Internationale',/nurse-/],bridge:['Bridge',/^$/],stage:['Stage à INUBIL',/^$/]};
  const proj=h=>{const i=h.replace('#','');return i==='inubil-verify'?'iv':i==='predykt'?'pk':P[i]?i:P[i.split('-')[0]]?i.split('-')[0]:null};
  const B={};$$('tr[id^="b-"]',tab).forEach(t=>B[t.id.slice(2)]=$('h3',t));
  const blocs={iv:$('#inubil-verify'),pk:$('#predykt h3')};
  for(const p in P)blocs[p]??=$('#'+p+' h3');
  // Un lien = une base + un projet + les éléments qui le montrent
  const L=[];
  for(const b in B){
    const tr=B[b].closest('tr');
    $$('td a[href^="#"]',tr).forEach(a=>{const p=proj(a.getAttribute('href'));if(p)L.push({b,p,cote:'t',e:[a,...$$('.pr>a',tr).filter(x=>P[p][1].test(x.href))]})});
  }
  $$('a[href^="#b-"]').forEach(a=>{
    if(tab.contains(a))return;
    const li=a.closest('li[id]'),bl=a.closest('.cp,.ev'),p=li&&proj(li.id)||bl&&proj(bl.id);
    if(p)L.push({b:a.hash.slice(3),p,cote:'p',e:[a,...$$('.pv',li&&li.closest('.bm')?li:null||document.createElement('i'))]});
  });
  let fixe=null;
  const effacer=()=>$$('.lk').forEach(e=>e.classList.remove('lk','co'));
  function montrer(k){
    effacer();if(!k)return;
    const [g,v]=k;
    L.filter(l=>l[g]===v).forEach(l=>{l.e.forEach(e=>e.classList.add('lk'));B[l.b].classList.add('lk','co');blocs[l.p]?.classList.add('lk','co')});
  }
  const cle=t=>{
    const a=t.closest?.('a');
    if(a){const l=L.find(l=>l.e.includes(a));if(l)return l.cote==='t'?['p',l.p]:['b',l.b]}
    const h=t.closest?.('h3');
    if(h){for(const b in B)if(B[b]===h)return['b',b];for(const p in blocs)if(blocs[p]===h)return['p',p]}
    return null;
  };
  document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')montrer(cle(e.target)||fixe)});
  document.addEventListener('focusin',e=>montrer(cle(e.target)||fixe));
  document.addEventListener('focusout',e=>{if(!e.relatedTarget)montrer(fixe)});
  const barres=[];
  function barre(g,noms,titre,avant){
    const d=document.createElement('div');d.className='sv';
    d.innerHTML='<p></p><div class="bt" role="group"></div><p class="et2l" role="status"></p>';
    d.firstChild.textContent=titre;d.children[1].setAttribute('aria-label',titre);
    const etat=d.lastChild;etat.textContent='';
    for(const v in noms){
      if(!L.some(l=>l[g]===v))continue;
      const b=document.createElement('button');b.type='button';b.className='bo';b.textContent=noms[v];b.setAttribute('aria-pressed','false');
      b.addEventListener('click',()=>{
        const on=b.getAttribute('aria-pressed')!=='true';
        barres.forEach(x=>{$$('.bo',x).forEach(y=>y.setAttribute('aria-pressed','false'));x.lastChild.textContent=''});
        fixe=on?[g,v]:null;b.setAttribute('aria-pressed',on);montrer(fixe);
        if(!on)return;
        const o=g==='p'?'b':'p',vus=[...new Set(L.filter(l=>l[g]===v).map(l=>l[o]))];
        etat.textContent=(g==='p'?'Bases utilisées : ':'Utilisée dans : ');
        vus.forEach(x=>{const a=document.createElement('a');
          a.href=o==='b'?'#b-'+x:'#'+(document.getElementById(x+'-'+v)?x+'-'+v:({iv:'inubil-verify',pk:'predykt'}[x]||x));
          a.textContent=o==='b'?B[x].textContent:P[x][0];etat.append(a,' ')});
      });
      d.children[1].append(b);
    }
    avant.before(d);barres.push(d);
  }
  barre('p',Object.fromEntries(Object.entries(P).map(([k,v])=>[k,v[0]])),'Choisir un projet pour voir les bases qu’il utilise',tab);
  barre('b',Object.fromEntries(Object.entries(B).map(([k,v])=>[k,v.textContent])),'Choisir une base pour voir où elle est utilisée',zone.children[1]);
}

// 2. Parcours d'un diplôme : le texte reste toujours visible, seul le tracé avance
$$('ol.fl').forEach(ol=>{
  const pas=[...ol.children],n=pas.length;let tour=0;
  const fini=()=>{pas.forEach(l=>{l.classList.add('ok');l.classList.remove('nw')});ol.style.setProperty('--p',1)};
  async function jouer(ms){
    const t=++tour;
    ol.style.setProperty('--d','0s');ol.style.setProperty('--p',0);pas.forEach(l=>l.classList.remove('ok','nw'));
    void ol.offsetWidth;ol.style.setProperty('--d',ms+'ms');
    for(let i=0;i<n;i++){
      pas.forEach(l=>l.classList.remove('nw'));pas[i].classList.add('ok','nw');
      ol.style.setProperty('--p',(i+1)/n);await attendre(ms);
      if(t!==tour)return;
    }
    fini();
  }
  ol.classList.add('jf');
  const b=document.createElement('button');b.type='button';b.className='bo rv';b.textContent='Revoir les étapes';
  b.setAttribute('aria-label','Revoir les étapes : '+(ol.previousElementSibling?.textContent||''));
  b.addEventListener('click',()=>calme.matches?fini():jouer(900));
  ol.after(b);
  calme.addEventListener('change',()=>{if(calme.matches){tour++;fini()}});
  if(calme.matches||!self.IntersectionObserver)return fini();
  const o=new IntersectionObserver(v=>{if(v.some(x=>x.isIntersecting)){o.disconnect();jouer(450)}},{threshold:.5});
  o.observe(ol);
});

// 3. Empreinte : calcul SHA-256 dans le navigateur
const em=$('.em');
if(em&&self.crypto?.subtle){
  const [g,d]=em.children,ref=g.children[0].textContent.replace(/[«»\u00a0]/g,'').trim(),dep=d.children[0].textContent.replace(/[«»\u00a0]/g,'').trim();
  const refH=g.children[1].textContent.replace(/\s/g,''),note=em.nextElementSibling;
  const boite=document.createElement('div');boite.className='ch2';
  boite.innerHTML='<label for="phrase">Modifiez cette phrase</label><input class="in" id="phrase" type="text" maxlength="120" autocomplete="off" spellcheck="false" aria-describedby="note-empreinte">';
  const eb=document.createElement('div');eb.className='eb';
  eb.innerHTML='<button type="button" class="bo">Changer un caractère</button><button type="button" class="bo">Remettre la phrase d’origine</button>';
  em.classList.add('ed');em.after(eb);
  d.children[0].replaceWith(boite);
  const ch=$('input',boite),[b1,b2]=$$('button',eb),h=d.lastElementChild;
  h.setAttribute('aria-hidden','true');g.children[1].setAttribute('aria-hidden','true');
  note.id='note-empreinte';note.setAttribute('role','status');
  const loc=document.createElement('p');loc.className='pt';loc.textContent='Le calcul se fait dans votre navigateur. Rien n’est envoyé.';note.after(loc);
  let num=0,min;
  async function calculer(){
    const k=++num,o=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ch.value));
    if(k!==num)return;
    const x=[...new Uint8Array(o)].map(v=>v.toString(16).padStart(2,'0')).join('');
    h.replaceChildren(...[0,1,2,3].map(l=>{const s=document.createElement('span');
      for(let i=l*16;i<l*16+16;i++){if(x[i]===refH[i]){const m=document.createElement('i');m.textContent=x[i];s.append(m)}else s.append(x[i])}return s}));
    const dif=[...x].filter((c,i)=>c!==refH[i]).length;
    clearTimeout(min);min=setTimeout(()=>{note.textContent=dif?`Exemple calculé sur deux phrases, pas sur un vrai diplôme. ${dif} caractères sur 64 sont différents. Les caractères surlignés sont restés identiques.`:'Exemple calculé sur deux phrases, pas sur un vrai diplôme. Les deux phrases sont identiques, leurs empreintes aussi.'},250);
  }
  ch.value=dep;ch.addEventListener('input',calculer);
  b1.addEventListener('click',()=>{const v=ch.value||ref,c=v.at(-1);ch.value=v.slice(0,-1)+(c==='n'?'m':'n');calculer()});
  b2.addEventListener('click',()=>{ch.value=ref;calculer()});
  calculer();
}

// Arrivée directe sur une ancre : les boutons ajoutés ont décalé la page, on se recale
if(location.hash.length>1){
  const caler=()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant'});
  caler();
  let bouge=false;for(const e of['wheel','touchstart','keydown','pointerdown'])addEventListener(e,()=>bouge=true,{once:true,passive:true});
  addEventListener('load',()=>document.fonts.ready.then(()=>{if(!bouge)caler()}));
}

// 4. Apparition discrète des sections situées sous l'écran
if(!calme.matches&&self.IntersectionObserver){
  const o=new IntersectionObserver(v=>v.forEach(x=>{if(x.isIntersecting){x.target.classList.add('vu');o.unobserve(x.target)}}),{rootMargin:'0px 0px -4% 0px'});
  $$('main>section').forEach(s=>{if(s.getBoundingClientRect().top>innerHeight){s.classList.add('ap');o.observe(s)}});
}
}
