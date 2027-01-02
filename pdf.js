// Document PDF, verrouillé par un code sauf choix contraire, fabriqué sur l'appareil, sans service ni bibliothèque.
// Chiffrement : AES-256 du format PDF 2.0 (ISO 32000-2, révision 6), lu par les lecteurs PDF courants.
(()=>{
const LARG={ // largeurs Helvetica, caractères 32 à 255 de WinAnsi
 F1:[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,350,556,350,222,556,333,1000,556,556,333,1000,667,333,1000,350,611,350,350,222,222,333,333,350,556,1000,333,1000,500,333,944,350,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],
 F2:[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,350,556,350,278,556,500,1000,556,556,333,1000,667,333,1000,350,611,350,350,278,278,500,500,350,556,1000,333,1000,556,333,944,350,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556],
};
const WIN='€\u0000‚ƒ„…†‡ˆ‰Š‹Œ\u0000Ž\u0000\u0000‘’“”•–—˜™š›œ\u0000žŸ';
// Texte vers WinAnsi. Un caractère absent de la police (emoji, autre alphabet) devient « ? » pour ne pas disparaître en silence.
function octets(s){const o=[];for(const c of String(s).normalize('NFC').replace(/[\u00a0\u2000-\u200a\u202f]/g,' ').replace(/[\u200b-\u200f\u2060\ufe00-\ufe0f\u00ad]/g,'')){const n=c.codePointAt(0),i=n?WIN.indexOf(c):-1;
 if(n>=32&&n<127||n>160&&n<256)o.push(n);else if(i>=0)o.push(128+i);else o.push(n<32?32:63)}return o}
const larg=(s,f,t)=>octets(s).reduce((a,c)=>a+LARG[f][c-32],0)*t/1000;
const chaine=s=>'('+octets(s).map(c=>c===40||c===41||c===92?'\\'+String.fromCharCode(c):String.fromCharCode(c)).join('')+')';
const coul=h=>[1,3,5].map(i=>(parseInt(h.substr(i,2),16)/255).toFixed(3)).join(' ');
const n=x=>(+x).toFixed(2);
function couper(s,f,t,max){const L=[];let l='';for(let m of String(s).split(/[ \n\t]+/)){
  const essai=l?l+' '+m:m;if(larg(essai,f,t)<=max){l=essai;continue}
  if(l)L.push(l);while(larg(m,f,t)>max){let k=m.length;while(k>1&&larg(m.slice(0,k),f,t)>max)k--;L.push(m.slice(0,k));m=m.slice(k)}l=m}
 if(l)L.push(l);return L}

const te=new TextEncoder(),brut=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const joindre=(...a)=>{const r=new Uint8Array(a.reduce((s,x)=>s+x.length,0));let i=0;for(const x of a){r.set(x,i);i+=x.length}return r};
const hasard=k=>crypto.getRandomValues(new Uint8Array(k));
const hex=u=>'<'+[...u].map(x=>x.toString(16).padStart(2,'0')).join('')+'>';
async function aes(cle,iv,d){const k=await crypto.subtle.importKey('raw',cle,'AES-CBC',false,['encrypt']);return new Uint8Array(await crypto.subtle.encrypt({name:'AES-CBC',iv},k,d))}
const aesNu=async(cle,iv,d)=>(await aes(cle,iv,d)).slice(0,d.length); // d est un multiple de 16 : on retire le bloc de remplissage
const sha=async(b,d)=>new Uint8Array(await crypto.subtle.digest('SHA-'+b,d));
// Algorithme 2.B de la norme : ralentit les essais de codes
async function hacher(mdp,sel,u){let K=await sha(256,joindre(mdp,sel,u));
 for(let i=1;;i++){const bloc=joindre(mdp,K,u),K1=new Uint8Array(bloc.length*64);for(let j=0;j<64;j++)K1.set(bloc,j*bloc.length);
  const E=await aesNu(K.slice(0,16),K.slice(16,32),K1);
  K=await sha([256,384,512][E.slice(0,16).reduce((a,b)=>a+b,0)%3],E);
  if(i>=64&&E[E.length-1]<=i-32)return K.slice(0,32)}}
async function serrure(mdpU,mdpO){const cle=hasard(32),zero=new Uint8Array(16),rien=new Uint8Array(0);
 const s=hasard(32),U=joindre(await hacher(mdpU,s.slice(0,8),rien),s.slice(0,16)),UE=await aesNu(await hacher(mdpU,s.slice(8,16),rien),zero,cle);
 const O=joindre(await hacher(mdpO,s.slice(16,24),U),s.slice(16,32)),OE=await aesNu(await hacher(mdpO,s.slice(24,32),U),zero,cle);
 const Perms=await aesNu(cle,zero,joindre(Uint8Array.of(0xfc,255,255,255,255,255,255,255),te.encode('Tadb'),hasard(4)));
 return{cle,dict:`<</Filter/Standard/V 5/R 6/Length 256/CF<</StdCF<</Type/CryptFilter/CFM/AESV3/AuthEvent/DocOpen/Length 32>>>>/StmF/StdCF/StrF/StdCF/P -4/EncryptMetadata true/U${hex(U)}/UE${hex(UE)}/O${hex(O)}/OE${hex(OE)}/Perms${hex(Perms)}>>`}}

// d : {titre, sous:[lignes], jours:[{mood,sleepH,rud}|null], reperes:[3 dates], couleurs:[11], texte, pied}. code : chiffres, ou null.
window.pdfVerrouille=async(d,code)=>{
 const PW=595,PH=842,M=48,LG=PW-2*M,pages=[];let c='',y=0;
 const page=()=>{if(c)pages.push(c);c='';y=PH-M};
 const ecrire=(x,yy,s,f,t,h)=>c+=`BT /${f} ${t} Tf ${coul(h)} rg ${n(x)} ${n(yy)} Td ${chaine(s)} Tj ET\n`;
 const place=h=>{if(y-h<M+20)page()};
 const para=(s,f,t,h,x=M,apres=3)=>{for(const l of couper(s,f,t,PW-M-x)){place(t*1.4);y-=t*1.4;ecrire(x,y,l,f,t,h)}y-=apres};
 const ENC='#0f2f3b',GRIS='#4d6670',LIGNE='#d5e0e2';
 page();para(d.titre,'F2',20,ENC);d.sous.forEach(s=>para(s,'F1',10.5,GRIS,M,0));y-=14;
 // courbe : humeur de 0 à 10, puis sommeil
 const nb=d.jours.length,G=M+24,pas=(PW-M-G)/nb,X=i=>G+(i+.5)*pas,ht=y,hh=130,Y=m=>ht-hh+m/10*hh,bs=ht-hh-74,S=h=>bs+Math.min(h,12)/12*48;
 c+=`0.850 0.932 0.910 rg ${n(G)} ${n(Y(3.5))} ${n(PW-M-G)} ${n(Y(6.5)-Y(3.5))} re f\n`;
 [0,5,10].forEach(v=>ecrire(G-7-larg(v,'F1',9),Y(v)-3,v,'F1',9,GRIS));
 ecrire(G,bs+54,'Sommeil, en heures','F1',9,GRIS);ecrire(G-7-larg('8 h','F1',9),S(8)-3,'8 h','F1',9,GRIS);
 c+=`${coul(LIGNE)} RG 0.7 w ${n(G)} ${n(S(8))} m ${n(PW-M)} ${n(S(8))} l S\n`;
 let av=-1;d.jours.forEach((e,i)=>{if(!e)return;
  if(e.sleepH!=null){const w=Math.min(14,Math.max(1,pas-1.5));c+=`${coul(e.sleepH<6?'#1f5567':'#93b3bd')} rg ${n(X(i)-w/2)} ${n(bs)} ${n(w)} ${n(S(e.sleepH)-bs)} re f\n`}
  if(av>=0){const a=X(av),b=X(i),q=(a+b)/2,ya=Y(d.jours[av].mood),yb=Y(e.mood),trou=i-av>1;
   c+=`q ${coul(trou?'#8a9ba2':ENC)} RG ${trou?'0.8 w [2 3] 0 d':'1.4 w'} ${n(a)} ${n(ya)} m ${n(q)} ${n(ya)} ${n(q)} ${n(yb)} ${n(b)} ${n(yb)} c S Q\n`}av=i});
 const r=nb>120?1.4:nb>45?2.2:nb>20?3.2:4.4,k=r*.5523;
 d.jours.forEach((e,i)=>{if(!e)return;const a=X(i),b=Y(e.mood);
  c+=`${coul(d.couleurs[e.mood])} rg ${n(a+r)} ${n(b)} m ${n(a+r)} ${n(b+k)} ${n(a+k)} ${n(b+r)} ${n(a)} ${n(b+r)} c ${n(a-k)} ${n(b+r)} ${n(a-r)} ${n(b+k)} ${n(a-r)} ${n(b)} c ${n(a-r)} ${n(b-k)} ${n(a-k)} ${n(b-r)} ${n(a)} ${n(b-r)} c ${n(a+k)} ${n(b-r)} ${n(a+r)} ${n(b-k)} ${n(a+r)} ${n(b)} c f\n`;
  if(e.rud>=3)ecrire(a-2,ht+2,'!','F2',12,'#bd3a22')});
 const [r0,r1,r2]=d.reperes;ecrire(G,bs-13,r0,'F1',9,GRIS);ecrire((G+PW-M)/2-larg(r1,'F1',9)/2,bs-13,r1,'F1',9,GRIS);ecrire(PW-M-larg(r2,'F1',9),bs-13,r2,'F1',9,GRIS);
 y=bs-20;para('Humeur de 0 à 10, zone d\'équilibre de 4 à 6 en vert. Nuits de moins de 6 h en foncé.'+(d.jours.some(e=>e&&e.rud>=3)?' « ! » : idées noires à 3 sur 7 ou plus.':''),'F1',9,GRIS);y-=4;
 // synthèse : titres en majuscules, puces « • »
 d.texte.split('\n').forEach(l=>{if(!l.trim())return;
  if(l.startsWith('• ')){place(15);const x=M+12;couper(l.slice(2),'F1',10.5,PW-M-x).forEach((s,i)=>{place(14.7);y-=14.7;if(!i)ecrire(M+2,y,'•','F1',10.5,'#0c6470');ecrire(x,y,s,'F1',10.5,ENC)});y-=2}
  else if(l===l.toUpperCase()){place(52);y-=10;para(l[0]+l.slice(1).toLowerCase(),'F2',12.5,ENC,M,2)}
  else para(l,'F1',10.5,ENC)});
 pages.push(c);
 pages.forEach((_,i)=>{c='';ecrire(M,M-14,d.pied,'F1',8,GRIS);const t=`${i+1} / ${pages.length}`;ecrire(PW-M-larg(t,'F1',8),M-14,t,'F1',8,GRIS);pages[i]+=c});
 // assemblage ; le code marche avec ou sans espaces. Sans code : PDF ordinaire, à la demande de la personne
 const nu=(code||'').replace(/\D/g,''),{cle,dict}=code==null?{cle:null,dict:'null'}:await serrure(te.encode(nu),te.encode(nu.replace(/(.{4})(?=.)/g,'$1 ')));
 const obj=[brut('<</Type/Catalog/Pages 2 0 R/Extensions<</ADBE<</BaseVersion/1.7/ExtensionLevel 8>>>>>>'),
  brut(`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>`${6+2*i} 0 R`).join(' ')}]>>`),
  ...['Helvetica','Helvetica-Bold'].map(f=>brut(`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`)),brut(dict)];
 for(let i=0;i<pages.length;i++){const iv=hasard(16),ct=cle?joindre(iv,await aes(cle,iv,brut(pages[i]))):brut(pages[i]);
  obj.push(brut(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${7+2*i} 0 R>>`),
   joindre(brut(`<</Length ${ct.length}>>\nstream\n`),ct,brut('\nendstream')))}
 const m=[brut('%PDF-1.7\n%\xe2\xe3\xcf\xd3\n')],pos=[];let p=m[0].length;const add=u=>{m.push(u);p+=u.length};
 obj.forEach((o,i)=>{pos.push(p);add(brut(`${i+1} 0 obj\n`));add(o);add(brut('\nendobj\n'))});
 const xr=p,id=hex(hasard(16));
 add(brut(`xref\n0 ${obj.length+1}\n0000000000 65535 f \n${pos.map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${obj.length+1}/Root 1 0 R${cle?'/Encrypt 5 0 R':''}/ID[${id}${id}]>>\nstartxref\n${xr}\n%%EOF\n`));
 return new Blob(m,{type:'application/pdf'})};
})();
