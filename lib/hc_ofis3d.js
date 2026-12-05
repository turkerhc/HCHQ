/*! HC OFİS 3B v1 (27.11.2026) — LOKİ ve ekibinin yaşadığı 3B diorama. three.js (lib/hc3o.js).
   Her eşyanın bir kullanımı var: masa→oturup çalışır (ekranında işi), kase→yer/içer, yatak→uyur, top→oynar, kanepe/kulübe→dinlenir, ekran→brifing.
   Köpekler A* ile yol bulup yürür. © Türker HC */
(function(){
const HCOfis3D={kok:'lib/'};
function yukle(){ if(window.HC3O) return Promise.resolve(true); return new Promise(r=>{ const s=document.createElement('script'); s.src=HCOfis3D.kok+'hc3o.js?v=2'; s.onload=()=>r(!!window.HC3O); s.onerror=()=>r(false); document.head.appendChild(s); }); }
HCOfis3D.kur=async function(kap,opt){
 if(!(await yukle())){ kap.innerHTML='<div style="padding:30px;text-align:center;color:#999">3B ofis bu cihazda açılamadı.</div>'; return null; }
 const T=window.HC3O, V3=T.Vector3, Color=T.Color; opt=opt||{};
 const mob=matchMedia('(max-width:700px)').matches;
 const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 ren.setPixelRatio(Math.min(devicePixelRatio||1,mob?1.75:2)); ren.shadowMap.enabled=true; ren.shadowMap.type=T.PCFSoftShadowMap; ren.outputColorSpace=T.SRGBColorSpace; ren.toneMapping=T.ACESFilmicToneMapping; ren.toneMappingExposure=1.05;
 kap.appendChild(ren.domElement); ren.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none';
 const sc=new T.Scene(); sc.background=new Color('#1a1d2b');
 const cam=new T.OrthographicCamera(-10,10,10,-10,-100,200); const camHedef={c:new V3(14,0,8),z:16}, camAn={c:new V3(14,0,8),z:16}; let aci=Math.PI/4;
 const hemi=new T.HemisphereLight('#fff6e8','#3b3448',1.1); sc.add(hemi);
 const gunes=new T.DirectionalLight('#fff1dc',2.2); gunes.castShadow=true; const sm=mob?1024:2048; gunes.shadow.mapSize.set(sm,sm);
 Object.assign(gunes.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:90}); gunes.shadow.bias=-0.0004; gunes.shadow.radius=3; gunes.position.set(28,32,24); gunes.target.position.set(14,0,8); sc.add(gunes,gunes.target);
 /* ---------- yardımcılar ---------- */
 const GRAD=(()=>{ const d=new Uint8Array([90,170,255,255]); const t=new T.DataTexture(d,4,1,T.RedFormat); t.minFilter=t.magFilter=T.NearestFilter; t.needsUpdate=true; return t; })();
 const MC={}; const M=(c,o)=>{ const k=c+JSON.stringify(o||{}); if(MC[k]) return MC[k]; const q=Object.assign({},o||{}); delete q.roughness; delete q.metalness; return MC[k]=new T.MeshToonMaterial(Object.assign({color:c,gradientMap:GRAD},q)); };
 const CIZGI=new T.MeshBasicMaterial({color:'#1a1410',side:T.BackSide});
 function cizgile(kok,kal){ const L=[]; kok.traverse(o=>{ if(o.isMesh&&o.castShadow&&!o.userData.cz&&o.material!==CIZGI&&!(o.material&&o.material.transparent)) L.push(o); }); L.forEach(o=>{ const c=new T.Mesh(o.geometry,CIZGI); c.userData.cz=1; o.geometry.computeBoundingSphere(); const r=o.geometry.boundingSphere.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)||.1; const f=1+Math.min(.12,kal/Math.max(r,.02)); c.scale.setScalar(f); o.add(c); }); }
 const RB=(w,h,d,r)=>new T.RoundedBoxGeometry(w,h,d,3,Math.max(.002,Math.min(r==null?.04:r,Math.min(w,h,d)/2-.002)));
 function kutu(p,w,h,d,c,x,y,z,o){ const m=new T.Mesh(RB(w,h,d,o&&o.r),M(c,o&&o.m)); m.position.set(x,y+h/2,z); m.castShadow=!(o&&o.gs===0); m.receiveShadow=true; p.add(m); return m; }
 function sil(p,r,h,c,x,y,z,o){ const m=new T.Mesh(new T.CylinderGeometry(r,(o&&o.r2!=null)?o.r2:r,h,(o&&o.s)||20),M(c,o&&o.m)); m.position.set(x,y+h/2,z); m.castShadow=true; m.receiveShadow=true; p.add(m); return m; }
 function kure(p,r,c,x,y,z,s,o){ const n=(o&&o.s)||18; const m=new T.Mesh(new T.SphereGeometry(r,n,Math.max(6,n-4)),M(c,o&&o.m)); m.position.set(x,y,z); if(s) m.scale.set(s[0],s[1],s[2]); m.castShadow=true; m.receiveShadow=true; p.add(m); return m; }
 function doku(w,h,ciz){ const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d'); const t=new T.CanvasTexture(cv); t.colorSpace=T.SRGBColorSpace; t.anisotropy=4;
   const o={t,yenile(...a){ g.clearRect(0,0,w,h); ciz(g,w,h,...a); t.needsUpdate=true; }}; o.yenile(); return o; }
 function levha(p,w,h,x,y,z,ry,d){ const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:d.t,toneMapped:false})); m.position.set(x,y,z); m.rotation.y=ry||0; p.add(m); return m; }
 function ekran(p,w,h,x,y,z,ry,ciz){ const d=doku(512,Math.round(512*h/w),ciz); d.m=levha(p,w,h,x,y,z,ry,d); return d; }
 /* ---------- plan (1 birim = 1 m) ---------- */
 const W=28, D=17, HUC=.5, GX=W/HUC, GZ=D/HUC; const engel=new Uint8Array(GX*GZ);
 const COLT=[]; const COL=[]; let YRY=null; function engelle(x0,z0,x1,z1,h){ COL.push({x0,z0,x1,z1,h:h==null?2.6:h}); for(let gx=Math.floor(x0/HUC);gx<Math.ceil(x1/HUC);gx++) for(let gz=Math.floor(z0/HUC);gz<Math.ceil(z1/HUC);gz++) if(gx>=0&&gz>=0&&gx<GX&&gz<GZ) engel[gz*GX+gx]=1; }
 const ODA={ofis:{x0:0,z0:0,x1:11,z1:8},toplanti:{x0:11,z0:0,x1:19,z1:8},mutfak:{x0:19,z0:0,x1:28,z1:8},oyun:{x0:0,z0:8,x1:9,z1:17},uyku:{x0:9,z0:8,x1:17,z1:17},bahce:{x0:17,z0:8,x1:28,z1:17}};
 const dun=new T.Group(); sc.add(dun);
 const ZEM={ofis:['#b98b5e','#a97c51'],toplanti:['#8f6c4f','#7f5f45'],mutfak:['#ece6d8','#d6cdbb'],oyun:['#c7a77f','#b8976f'],uyku:['#6d5f8a','#62557d']};
 for(const id in ODA){ if(id==='bahce') continue; const o=ODA[id], z=ZEM[id];
   if(id==='mutfak'){ for(let i=o.x0;i<o.x1;i++) for(let j=o.z0;j<o.z1;j++) kutu(dun,1,.06,1,(i+j)%2?z[0]:z[1],i+.5,-.06,j+.5,{r:.01,gs:0}); }
   else for(let j=o.z0,n=0;j<o.z1;j+=.5,n++) kutu(dun,o.x1-o.x0,.06,.49,n%2?z[0]:z[1],(o.x0+o.x1)/2,-.06,j+.25,{r:.01,gs:0}); }
 kutu(dun,11,.1,9,'#6fbf5f',22.5,-.1,12.5,{r:.02,gs:0}); for(let i=0;i<8;i++) kutu(dun,.7,.04,.5,'#cfc6b2',17.5+i*1.05,0,12.6+Math.sin(i)*.3,{r:.12,gs:0});
 const DUV='#ece6dc';
 kutu(dun,19,2.6,.2,DUV,9.5,0,-.1); kutu(dun,.2,2.6,17,'#d9d1c4',-.1,0,8.5); kutu(dun,9,2.6,.2,'#f3ede2',23.5,0,-.1);
 kutu(dun,28,.12,.24,'#8d6c4e',14,0,.02,{gs:0}); kutu(dun,.24,.12,17,'#8d6c4e',.02,0,8.5,{gs:0});
 engelle(0,0,28,.35); engelle(0,0,.35,17); engelle(27.6,0,28,17); engelle(0,16.6,28,17);
 const bolme=(x0,z0,x1,z1,kapi)=>{ const h=.55, dik=x0===x1, a0=dik?z0:x0, L=dik?z1-z0:x1-x0;
   const parca=(a,b)=>{ if(b-a<=.05) return; if(dik){ kutu(dun,.16,h,b-a,DUV,x0,0,(a+b)/2,{r:.03}); engelle(x0-.3,a,x0+.3,b,.6); } else { kutu(dun,b-a,h,.16,DUV,(a+b)/2,0,z0,{r:.03}); engelle(a,z0-.3,b,z0+.3,.6); } };
   parca(a0,kapi-.8); parca(kapi+.8,a0+L); };
 bolme(11,0,11,8,4.5); bolme(19,0,19,8,6.5); bolme(9,8,9,17,12.5); bolme(17,8,17,17,11.5);
 bolme(0,8,11,8,7.5); bolme(11,8,19,8,13); bolme(19,8,28,8,21.5);
 for(let x=17.3;x<28;x+=.5) kutu(dun,.08,.5,.08,'#f4efe6',x,0,16.85,{r:.02}); kutu(dun,10.7,.06,.06,'#f4efe6',22.6,.35,16.85,{r:.02,gs:0});
 const PEN=[]; const GOK={gunduz:['#8fd0f5','#d8f0fc'],batim:['#ff9a62','#ffd59a'],gece:['#0b1230','#1c2550'],bulut:['#9fb0c2','#d6dde6']};
 const pencere=(x,y,w,h)=>{ kutu(dun,w+.16,h+.16,.06,'#fbfaf7',x,y-.08,.02,{r:.02,gs:0});
   const d=doku(256,Math.round(256*h/w),(g,a,b,mod,hv)=>{ mod=mod||'gunduz'; const G=GOK[hv&&mod==='gunduz'&&hv!=='acik'?'bulut':mod]||GOK.gunduz; const gr=g.createLinearGradient(0,0,0,b); gr.addColorStop(0,G[0]); gr.addColorStop(1,G[1]); g.fillStyle=gr; g.fillRect(0,0,a,b);
     if(mod==='gece'){ for(let i=0;i<28;i++){ g.fillStyle='rgba(255,255,240,'+(.4+((i*37)%60)/100)+')'; g.fillRect((i*53)%a,(i*29)%(b*.75),2,2); } g.fillStyle='#fff6d0'; g.beginPath(); g.arc(a*.78,b*.25,10,0,7); g.fill(); }
     else if(mod==='batim'){ g.fillStyle='#ffcf6a'; g.beginPath(); g.arc(a*.7,b*.72,18,0,7); g.fill(); }
     else { g.fillStyle='#ffffffcc'; g.beginPath(); g.ellipse(a*.3,b*.35,a*.15,b*.07,0,0,7); g.fill(); }
     if(hv==='yagmur'){ g.strokeStyle='rgba(220,235,255,.7)'; g.lineWidth=2; for(let i=0;i<30;i++){ const x=(i*41)%a, y=(i*67)%b; g.beginPath(); g.moveTo(x,y); g.lineTo(x-5,y+14); g.stroke(); } }
     if(hv==='kar'){ g.fillStyle='#fff'; for(let i=0;i<34;i++){ g.beginPath(); g.arc((i*41)%a,(i*67)%b,2.5,0,7); g.fill(); } }
     g.fillStyle=mod==='gece'?'#1d3a2a':'#7cb86b'; g.fillRect(0,b*.82,a,b*.18); }); PEN.push(d);
   levha(dun,w,h,x,y+h/2,.07,0,d); kutu(dun,.05,h,.03,'#fbfaf7',x,y,.09,{gs:0}); kutu(dun,w,.05,.03,'#fbfaf7',x,y+h/2,.09,{gs:0}); };
 pencere(3.5,1,2.2,1.2); pencere(15,1.1,2.6,1); pencere(25.5,1,1.8,1.1);
 /* ---------- mobilya + kullanımlar ---------- */
 const KUL=[], ekranlar={}, SAND={};
 /* 27.11 · gerçek ofis koltuğu: 5 kollu ayak + tekerlek, amortisör, minderli oturak, bel destekli sırt, kolçak (masaya dönük, boşken masanın altına itilir) */
 function koltuk(PR,x,z,ry,c,pat){ const g=new T.Group(); g.position.set(x,0,z); g.rotation.y=ry; PR.add(g); const kf='#23262e';
   for(let i=0;i<5;i++){ const a=i/5*Math.PI*2+.3, ay=kutu(g,.3,.035,.05,kf,Math.cos(a)*.14,.04,Math.sin(a)*.14,{r:.012}); ay.rotation.y=-a; kure(g,.032,'#111',Math.cos(a)*.28,.032,Math.sin(a)*.28,null,{s:10}); }
   sil(g,.045,.08,'#3a3e48',0,.06,0); sil(g,.028,.22,'#a9b0bb',0,.14,0); kutu(g,.3,.03,.3,kf,0,.34,0,{r:.01});
   kutu(g,.56,.09,.52,c,0,.37,-.01,{r:.045}); kutu(g,.5,.02,.46,c,0,.455,-.01,{r:.03,gs:0});
   kutu(g,.07,.3,.035,kf,0,.4,.27,{r:.012});
   const sr=kutu(g,.52,pat?.66:.44,.08,c,0,.6,.3,{r:.05}); sr.rotation.x=.1; if(pat){ kutu(g,.36,.14,.07,c,0,1.2,.36,{r:.05}).rotation.x=.12; }
   kutu(g,.34,.12,.04,c,0,.68,.255,{r:.03,gs:0});
   for(const sx of [-1,1]){ kutu(g,.035,.22,.035,kf,sx*.28,.4,.03,{r:.01}); kutu(g,.065,.03,.3,pat?c:kf,sx*.28,.62,.02,{r:.012}); }
   return g; }

 function masa(x,z,ad,pat,par){ const PR=par||dun; const w=pat?2.2:1.5, d=pat?1:.8, c=pat?'#5b3a26':'#c89b6d';
   kutu(PR,w,.06,d,c,x,.74,z,{r:.02});
   if(pat){ kutu(PR,.5,.7,d-.1,'#4a2e1d',x-w/2+.3,0,z); kutu(PR,.5,.7,d-.1,'#4a2e1d',x+w/2-.3,0,z); }
   else for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]]) kutu(PR,.06,.74,.06,'#8a6a4a',x+dx*(w/2-.08),0,z+dz*(d/2-.08));
   const ez=z-d/2+.2, mw=pat?.95:.75;
   kutu(PR,.08,.25,.08,'#2a2d36',x,.8,ez); kutu(PR,.25,.02,.18,'#2a2d36',x,.8,ez); kutu(PR,mw+.06,.5,.04,'#16181f',x,1.02,ez,{r:.02});
   ekranlar[ad]=ekran(PR,mw,.44,x,1.27,ez+.025,0,(g,a,b,yazi,aktif,renk)=>{ g.fillStyle=aktif?'#0d1726':'#0b0d12'; g.fillRect(0,0,a,b);
     if(!aktif){ g.fillStyle='#1f2a3a'; g.font='800 40px system-ui'; g.textAlign='center'; g.fillText('HC',a/2,b/2+14); return; }
     const t=performance.now(); g.strokeStyle=renk||'#2ce0b0'; g.lineWidth=4; g.beginPath(); for(let i=0;i<=24;i++){ const xx=20+i*(a-40)/24, yy=b*.66-Math.sin(i*.7+t/700)*b*.1-i*2.5; i?g.lineTo(xx,yy):g.moveTo(xx,yy); } g.stroke();
     g.fillStyle='#e8eefc'; g.font='700 26px system-ui'; g.textAlign='left'; g.fillText((yazi||'').slice(0,28),18,40);
     g.fillStyle='#ffffff44'; for(let i=0;i<3;i++) g.fillRect(18,b-62+i*16,60+((i*53+Math.floor(t/350))%220),7); });
   kutu(PR,.45,.02,.15,'#e9e9ee',x-(pat?.35:0),.8,z+.08,{r:.01,gs:0}); kure(PR,.05,'#e9e9ee',x+.38,.83,z+.1,[1,.5,1.4]);
   if(!pat){ sil(PR,.06,.12,['#fff','#ffd34d','#e0465a','#3b6fd6'][Object.keys(ekranlar).length%4],x-.55,.77,z+.1); }
   else { sil(PR,.07,.13,'#fff',x+.75,.77,z+.1); kutu(PR,.3,.04,.22,'#c0392b',x-.75,.77,z+.1,{r:.01}); kutu(PR,.3,.04,.22,'#2e86de',x-.75,.81,z+.1,{r:.01}); }
   const sz=z+d/2+.35+(ad==='den'?.12:0), sr=pat?'#7a1f2a':'#3d4a66'; const bk=ad==='den'?1.32:1; SAND['masa-'+ad]={g:koltuk(PR,x,sz,0,sr,pat),bk,ic:z+d/2+.12+(ad==='den'?.12:0),dis:sz,ax:'z',sap:(Object.keys(SAND).length*.37)%.5-.25}; SAND['masa-'+ad].g.scale.setScalar(bk);
   if(!par){ engelle(x-w/2,z-d/2,x+w/2,z+d/2,.8);
   KUL.push({id:'masa-'+ad,oda:'ofis',tip:'yaz',x,z:sz-(bk>1?.12:.05),y:.48*bk+(bk>1?.02:0),yon:Math.PI/2,ekran:ad,ileri:.16}); } }
 const masaG=(g,ad)=>masa(0,0,ad,1,g);
 const KL=[]; let MASAJ=null, SALIN=null, MANGAL=null, TAHTA=null; const FIKIR=[];
 masa(2.4,3,'avci'); masa(5.2,3,'veri'); masa(2.4,5.6,'den'); masa(5.2,5.6,'fikir'); masa(9.6,6.0,'april'); /* 04.12 · 🎀 April'in masası */ kutu(dun,.18,.12,.12,'#ff7eb6',9.6+.55,.77,6.0-.2,{r:.03}); kure(dun,.05,'#ffd1e3',9.6+.55,.92,6.0-.2); { const g=new T.Group(); g.position.set(8.9,0,3.6); g.rotation.y=Math.PI/2; dun.add(g); masaG(g,'loki'); engelle(8.4,2.5,9.4,4.7); KUL.push({id:'masa-loki',oda:'ofis',tip:'yaz',x:9.75,z:3.6,y:.48,yon:Math.PI,ekran:'loki',ileri:.16}); }
 /* masa ayrıntıları: kâğıtlar, kişisel eşyalar */
 for(const [x,z] of [[2.4,3],[5.2,3],[2.4,5.6],[5.2,5.6]]){ kutu(dun,.21,.01,.29,'#fbfbf6',x+.45,.77,z-.05,{r:.002,gs:0}); kutu(dun,.21,.01,.29,'#f1f1ea',x+.48,.78,z-.02,{r:.002,gs:0}).rotation.y=.2; }
 kure(dun,.06,'#d7f04a',2.4+.58,.83,3-.18);                          /* Tobey'nin tenis topu */
 sil(dun,.06,.06,'#ff8fb3',5.2+.6,.77,3-.2,{r2:.07});                 /* Venus'un pembe kalemliği */
 sil(dun,.05,.08,'#cf7b55',5.2+.6,.77,5.6-.2); kure(dun,.07,'#4fbf72',5.2+.6,.9,5.6-.2,null,{s:10});   /* Badem'in kaktüsü */
 { const kb=new T.Group(); kb.position.set(1.15,0,6.3); kb.rotation.y=.6; dun.add(kb); sil(kb,.03,.32,'#f4efe3',0,.03,0).rotation.z=Math.PI/2; for(const x of [-.17,.17]) for(const z of [-.04,.04]) kure(kb,.045,'#f4efe3',x,.04,z); }   /* Haydut'un kemiği */
 const tab=doku(512,128,(g,a,b)=>{ g.fillStyle='#1b1d26'; g.fillRect(0,0,a,b); g.fillStyle='#ffcf5a'; g.font='800 58px system-ui'; g.textAlign='center'; g.fillText('LOKİ',a/2,b/2+20); });
 levha(dun,1.1,.4,8.9,2.1,.08,0,tab);
 kutu(dun,2.4,.015,2.8,'#7a1f2a',9.2,0,3.6,{r:.01,gs:0});
 { const g=new T.Group(); g.position.set(10.55,0,1.4); g.rotation.y=-Math.PI/2; dun.add(g); kutu(g,1.2,1.9,.35,'#6b4a30',0,0,0); const R=['#c0392b','#2e86de','#f5b041','#27ae60','#8e44ad','#ecf0f1'];
   for(let r=0;r<4;r++){ kutu(g,1.12,.03,.32,'#5a3d27',0,.2+r*.44,0,{gs:0}); for(let i=0;i<7;i++) kutu(g,.11,.28+((i*7+r)%3)*.04,.24,R[(i+r*2)%6],-.45+i*.15,.24+r*.44,0,{r:.01,gs:0}); } engelle(10.2,.7,11,2.1); }
 const bitki=(x,z,s)=>{ s=s||1; sil(dun,.22*s,.4*s,'#d9775a',x,0,z,{r2:.17*s}); for(let i=0;i<7;i++) kure(dun,.22*s,i%2?'#3aa46c':'#4fc27f',x+Math.cos(i)*.15*s,(.55+(i%3)*.15)*s,z+Math.sin(i)*.15*s,[1,1.3,1],{s:10}); engelle(x-.3,z-.3,x+.3,z+.3); };
 bitki(.75,.75); bitki(6.8,.75,.8); bitki(.75,7.3); KUL.push({id:'bitki-of',oda:'ofis',tip:'kokla',x:1.4,z:7.3,y:0,yon:Math.PI},{id:'oku',oda:'ofis',tip:'oku',x:9.95,z:1.4,y:0,yon:0},{id:'pencere-0',oda:'ofis',tip:'bak',x:3.5,z:.9,y:0,yon:Math.PI/2},{id:'pencere-1',oda:'toplanti',tip:'bak',x:15.6,z:2.2,y:0,yon:Math.PI/2}); bitki(18.3,.75); bitki(16.3,16.3,.9);
 sil(dun,.22,.9,'#e8edf3',5.4,0,7.3); sil(dun,.2,.45,'#7cc7f3',5.4,.9,7.3,{m:{transparent:true,opacity:.75}}); engelle(5.1,7,5.7,7.6);   /* 29.11 · sebil ofis→mutfak kapısının (x 6,7–8,3) önündeydi, köpekler geçemiyordu → x 5,4 */
 KUL.push({id:'sebil',oda:'ofis',tip:'ic',x:5.4,z:6.7,y:0,yon:-Math.PI/2});
 /* toplantı */
 kutu(dun,4.6,.07,1.5,'#5d4030',15,.72,4.4,{r:.05}); kutu(dun,.5,.72,.9,'#3e2a1e',13.4,0,4.4); kutu(dun,.5,.72,.9,'#3e2a1e',16.6,0,4.4); engelle(12.7,3.65,17.3,5.15);
 kutu(dun,3.2,1.9,.06,'#111',15,.9,.1,{r:.03,gs:0});
 let panoMesh=null, argeMesh=null, panoVeri=null, BRF_OK=false;
 /* 28.11 · Türker seçimi A: duvarda AR-GE geri sayım panosu (04:20·10:20·16:20·22:20 TSİ) */
 const ARGE_S=[4,10,16,22];
 function argeSonraki(){ const t=Date.now()/1000+3*3600, gun=Math.floor(t/86400)*86400; for(let d=0;d<2;d++) for(const h of ARGE_S){ const x=gun+d*86400+h*3600+1200; if(x>t) return {kalan:x-t,h}; } return {kalan:0,h:4}; }
 const argeD=doku(1024,588,(g,a,b)=>{ if(!BRF_OK){ g.fillStyle='#0d111c'; g.fillRect(0,0,a,b); return; } g.scale(2,2); a/=2; b/=2; g.fillStyle='#0d111c'; g.fillRect(0,0,a,b); const R=C_.arge||{}, son=R.son||{}, nx=argeSonraki(), cal=!!R.calisiyor;
   g.fillStyle='#8fa3c7'; g.font='700 22px ui-monospace,monospace'; g.textAlign='center'; g.fillText('AR-GE · '+(cal?'TUR ÇALIŞIYOR':'SONRAKİ TUR'),a/2,48);
   if(cal){ g.fillStyle='#2ce0b0'; g.font='800 64px ui-monospace,monospace'; const n=Math.floor(Date.now()/600)%4; g.fillText('deneyler'+'.'.repeat(n),a/2,150); }
   else{ const k=Math.floor(nx.kalan), hh=Math.floor(k/3600), mm=Math.floor(k%3600/60), ss=k%60, z=v=>String(v).padStart(2,'0'); g.fillStyle='#ffcf5a'; g.font='800 92px ui-monospace,monospace'; g.fillText(z(hh)+':'+z(mm)+':'+z(ss),a/2,160);
     const yuz=Math.max(0,Math.min(1,1-nx.kalan/(6*3600))); g.fillStyle='#2a3148'; g.fillRect(60,190,a-120,10); g.fillStyle='#2ce0b0'; g.fillRect(60,190,(a-120)*yuz,10); }
   g.fillStyle='#c9d3ea'; g.font='600 20px system-ui'; const say=R.say||{}; g.fillText(String(nx.h).padStart(2,'0')+':20 TSİ · aday '+(say.aday||0)+' · uygulanan '+(say.uygulandi||0),a/2,238);
   if(son.ts){ const d=new Date(son.ts*1000); g.fillStyle='#8fa3c7'; g.font='500 17px system-ui'; g.fillText('son tur '+d.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Istanbul'})+' · '+(son.n||0)+' deney · '+(son.aday||0)+' aday',a/2,268); }
   g.setTransform(1,0,0,1,0,0); });
 argeMesh=levha(dun,3.05,1.75,15,1.85,.15,0,argeD); KL.push({ne:'arge',m:argeMesh});
 /* 28.11 · günlük brifing: yerde ayaklı tablo (şövale), LOKİ'nin sunum noktasının yanında */
 const brif=doku(640,560,(g,w,h,v)=>{ g.fillStyle='#f4ead6'; g.fillRect(0,0,w,h); if(!BRF_OK) return; g.fillStyle='#1b1d26'; g.fillRect(0,0,w,70); g.fillStyle='#ffcf5a'; g.font='800 32px ui-monospace,monospace'; g.textAlign='left'; g.fillText('GÜNLÜK BRİFİNG',24,46);
   const tr=new Date().toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',timeZone:'Europe/Istanbul'}); g.fillStyle='#8fa3c7'; g.font='500 22px ui-monospace,monospace'; g.textAlign='right'; g.fillText(tr+' · 09:00',w-24,46); g.textAlign='left';
   const V=VERI||{}, KI=V.kapi_ihtimal, KB=V.kapi_beri||{}; let y=112; const sat=(t,renk,f)=>{ if(renk){ g.fillStyle=renk; g.beginPath(); g.arc(34,y-8,9,0,7); g.fill(); } g.fillStyle='#1b1512'; g.font=f||'600 24px system-ui'; g.fillText(String(t).slice(0,40),renk?54:28,y); y+=38; };
   let k='Kapı '+(C_.kapiAcik?'AÇIK':'KAPALI')+(KB.gun?' · '+KB.gun+'. gün':''); if(KI&&KI.p30!=null){ const p=KI.p30>1?KI.p30:KI.p30*100; k+=' · %'+Math.round(p)+(KI.acik?' kapanma':' açılma'); } sat(k,C_.kapiAcik?'#27ae60':'#e2524a');
   const fg=C_.fg; if(fg!=null){ const gu=fg<50?100-fg:fg, ad=fg<=30?'aşırı korku':fg<45?'korku':fg<=55?'nötr':fg<70?'açgözlülük':'aşırı açgözlülük'; sat('Duygu: '+ad+' (güç '+Math.round(gu)+')','#f5b041'); }
   g.fillStyle='#cfc3a8'; g.fillRect(24,y-18,w-48,2); y+=14; g.fillStyle='#6b5a44'; g.font='700 20px system-ui'; g.fillText('BUGÜNÜN GÜNDEMİ',24,y); y+=36;
   const L=(v&&v.length)?v:['Henüz brifing yok']; L.slice(0,5).forEach(s=>sat('• '+s,null,'500 22px system-ui'));
   const R=C_.arge||{}, say=R.say||{}, nx=argeSonraki(); g.fillStyle='#cfc3a8'; g.fillRect(24,y-18,w-48,2); y+=14; g.fillStyle='#6b5a44'; g.font='700 20px system-ui'; g.fillText('AR-GE (1. ÖNCELİK)',24,y); y+=36;
   sat((say.aday?'⭐ '+say.aday+' aday doğrulama bekliyor':'Aday yok')+' · sonraki tur '+String(nx.h).padStart(2,'0')+':20',null,'500 22px system-ui'); });
 { const g=new T.Group(); g.position.set(17.85,0,2.55); g.rotation.y=-.3; dun.add(g); const ah='#6b4a2e';
   [[-.55,.18],[.55,.18]].forEach(([x,z])=>{ const m=kutu(g,.06,1.95,.06,ah,x,0,z); m.rotation.z=x<0?.1:-.1; m.rotation.x=-.06; }); const ar=kutu(g,.06,1.9,.06,'#5a3d27',0,0,-.35); ar.rotation.x=.22;
   kutu(g,1.15,.06,.12,'#7a5233',0,.62,.24); kutu(g,1.18,1.0,.04,'#1a1410',0,.66,.2); panoMesh=levha(g,1.1,.96,0,1.16,.225,0,brif); engelle(17.3,2.0,18.4,3.1,1.8); }
 [[13.3,3.1,0],[14.6,3.1,0],[15.9,3.1,0],[13.3,5.7,1],[14.6,5.7,1],[15.9,5.7,1]].forEach(([x,z,arka],i)=>{ SAND['top-'+i]={g:koltuk(dun,x,z,arka?0:Math.PI,'#3d4a66'),ic:arka?z-.25:z+.25,dis:z,ax:'z',sap:((i*.41)%.4)-.2};
   KUL.push({id:'top-'+i,oda:'toplanti',tip:'dinle',x,z,y:.48,yon:arka?Math.PI/2:-Math.PI/2,ileri:.16}); });
 KUL.push({id:'kuvet',oda:'uyku',tip:'banyo',x:10.35,z:16.05,y:.12,yon:-Math.PI/2}); KUL.push({id:'rapor-loki',oda:'ofis',tip:'rapor',x:7.75,z:3.6,y:0,yon:0},{id:'pano-0',oda:'toplanti',tip:'pano',x:14.2,z:1.05,y:0,yon:Math.PI/2},{id:'pano-1',oda:'toplanti',tip:'pano',x:15.8,z:1.05,y:0,yon:Math.PI/2});
 KUL.push({id:'top-sun',oda:'toplanti',tip:'sun',x:17.2,z:1.3,y:0,yon:Math.PI*.75,patron:1});
 /* mutfak */
 kutu(dun,5.2,.9,.7,'#e9e3d6',22.6,0,.6); kutu(dun,5.3,.05,.76,'#3d3d47',22.6,.9,.6); for(let i=0;i<5;i++) kutu(dun,.95,.7,.02,'#ddd5c4',20.6+i*1.02,.1,.96,{gs:0}); engelle(19.9,.2,25.3,1.1);
 KL.push({ne:'kahve',m:kutu(dun,.4,.5,.36,'#2b2b33',21,.95,.55,{r:.05})}); kutu(dun,.3,.08,.2,'#555',21,1.05,.75); sil(dun,.06,.1,'#fff',21,.97,.78);
 kutu(dun,.5,.3,.35,'#c8c8d0',23.2,.95,.55,{r:.05}); kure(dun,.12,'#e0465a',24.2,1.05,.5); kure(dun,.1,'#f5b041',24.4,1.02,.65);
 const buhar=[]; for(let i=0;i<5;i++){ const m=new T.Mesh(new T.SphereGeometry(.05,8,6),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.5})); dun.add(m); buhar.push(m); }
 kutu(dun,.9,2,.7,'#dfe6ee',26.9,0,.55,{r:.06}); const kapak=new T.Group(); kapak.position.set(26.45,0,.92); dun.add(kapak); kutu(kapak,.9,1.96,.06,'#e9eef4',.45,.02,0,{r:.03}); kutu(kapak,.04,.5,.04,'#999',.08,1.1,.05); KL.push({ne:'dolap',m:kapak}); const dolapIs=new T.PointLight('#e8f4ff',0,2.2); dolapIs.position.set(26.9,1.3,1.1); sc.add(dolapIs); engelle(26.3,.1,27.5,1.2);
 for(let i=0;i<6;i++){ const x=20.4+i*.75, z=7.1; KL.push({ne:'mama',k:['loki','avci','veri','den','fikir','april'][i],m:null}); kutu(dun,.5,.012,.5,'#6b5a4a',x,0,z,{r:.05,gs:0}); sil(dun,.12,.1,'#3a2e26',x,0,z,{r2:.14}); const bk_=i===3?1.3:1; KL[KL.length-1].m=sil(dun,.16*bk_,.08,['#e0465a','#3b6fd6','#f5b041','#27ae60','#8e44ad','#ff7eb6'][i],x,.1,z,{r2:.12*bk_}); kure(dun,.12*bk_,'#8b5a2b',x,.17,z,[1,.25,1]); KUL.push({id:'mama-'+i,oda:'mutfak',tip:'ye',x,z:z-.45,y:0,yon:-Math.PI/2}); }
 for(let i=0;i<2;i++){ const x=25.7+i*.8, z=7.1; sil(dun,.16,.08,'#cfd8e3',x,0,z,{r2:.12}); sil(dun,.12,.01,'#7cc7f3',x,.07,z); KUL.push({id:'su-'+i,oda:'mutfak',tip:'ic',x,z:z-.45,y:0,yon:-Math.PI/2}); }
 KUL.push({id:'kahve',oda:'mutfak',tip:'kahve',x:21,z:1.6,y:0,yon:Math.PI/2});
 sil(dun,.6,.05,'#c89b6d',23.5,.72,4,{s:28}); sil(dun,.06,.72,'#5a3d27',23.5,0,4); engelle(22.8,3.3,24.2,4.7); kure(dun,.12,'#f2d16b',23.4,.84,3.9,[1,.6,1]);
 /* oyun */
 sil(dun,2.2,.015,'#4f7fd1',4.5,0,12.5,{s:40}); sil(dun,1.6,.02,'#6c97e0',4.5,0,12.5,{s:40});
 const top=kure(dun,.13,'#b9e64a',4.5,.13,12.5); KL.push({ne:'top',m:top}); COLT.push({x0:8.7,z0:11.5,x1:9.3,z1:13.5,h:2},{x0:6.5,z0:7.7,x1:8.5,z1:8.3,h:2}); const TOPB={m:top,r:.13,p:new V3(4.5,.13,12.5),v:new V3(),e:.6}; const topIz={x:4.5,z:12.5,vx:1,vz:.6};
 kutu(dun,2.8,.45,.9,'#d14f7a',4.5,0,16.1,{r:.12}); kutu(dun,2.8,.6,.25,'#b93f69',4.5,.4,16.45,{r:.1}); kutu(dun,.25,.65,.9,'#b93f69',3.2,0,16.1,{r:.1}); kutu(dun,.25,.65,.9,'#b93f69',5.8,0,16.1,{r:.1}); engelle(3,15.6,6,16.7);
 KUL.push({id:'kanepe-0',oda:'oyun',tip:'uzan',x:4,z:16,y:.46,yon:-Math.PI/2},{id:'kanepe-1',oda:'oyun',tip:'uzan',x:5,z:16,y:.46,yon:-Math.PI/2});
 kutu(dun,.45,.45,1.6,'#2b2b33',.6,0,12.5,{r:.04}); kutu(dun,.06,.95,1.7,'#111',.5,.48,12.5,{gs:0});
 let tvAcik=false; const tv=ekran(dun,1.6,.86,.54,.95,12.5,Math.PI/2,(g,a,b,acik)=>{ if(!acik){ g.fillStyle='#08090d'; g.fillRect(0,0,a,b); return; } const t=performance.now()/1000; g.fillStyle='#1b6ad8'; g.fillRect(0,0,a,b); g.fillStyle='#ffd34d'; g.beginPath(); g.arc(a/2+Math.sin(t)*140,b/2+Math.cos(t*1.3)*60,28,0,7); g.fill(); g.fillStyle='#fff'; g.font='800 30px system-ui'; g.fillText('TOP AVI',20,44); });
 engelle(0,11.6,.9,13.4);
 for(let i=0;i<3;i++) KUL.push({id:'izle-'+i,oda:'oyun',tip:'izle',x:2.1+(i%2)*.2,z:11.6+i*.9,y:0,yon:Math.PI}); KUL.push({id:'tunel',oda:'oyun',tip:'tunel',x:6.3,z:10,x2:8.5,z2:10,y:0,yon:0},{id:'buzdolabi',oda:'mutfak',tip:'ac',x:26.9,z:1.75,y:0,yon:Math.PI/2}); for(let i=0;i<4;i++) KUL.push({id:'oyna-'+i,oda:'oyun',tip:'oyna',x:3+i*.9,z:11+(i%2)*2.6,y:0,yon:0});
 { const tn=new T.Mesh(new T.CylinderGeometry(.35,.35,1.4,20,1,true),M('#ff8a3d',{side:T.DoubleSide})); tn.rotation.z=Math.PI/2; tn.position.set(7.4,.35,10); tn.castShadow=true; dun.add(tn); }
 /* uyku */
 function yatakYap(k,x,z,r){ /* kişiye özel yatak: LOKİ peluş simit · Tobey hasır sepet · Haydut büyük minder · Cocker'lar yuvarlak minder */
   if(k==='loki'){ const b=sil(dun,.56,.12,'#efe2cf',x,0,z,{s:28}); const t=new T.Mesh(new T.TorusGeometry(.5,.13,12,28),M('#e6d3bb')); t.rotation.x=Math.PI/2; t.position.set(x,.15,z); t.castShadow=true; dun.add(t); return b; }
   if(k==='avci'){ const b=sil(dun,.6,.3,'#a0703a',x,0,z,{s:24}); for(let i=0;i<3;i++) sil(dun,.605,.02,'#7a5233',x,.06+i*.09,z,{s:24}); sil(dun,.53,.05,'#2e86de',x,.1,z,{s:24}); return b; }
   if(k==='den'){ const b=kutu(dun,1.45,.14,1.0,'#5d6d7e',x,0,z,{r:.08}); kutu(dun,1.45,.12,.2,'#4a5866',x,.1,z-.42,{r:.06}); return b; }
   const b=sil(dun,.58,.1,r,x,0,z,{s:28}); const t=new T.Mesh(new T.TorusGeometry(.52,.09,10,28),M(r)); t.rotation.x=Math.PI/2; t.position.set(x,.12,z); t.castShadow=true; dun.add(t); sil(dun,.46,.05,'#f3ece0',x,.08,z,{s:28}); return b; }
 const YAD=['LOKİ','TOBEY','VENUS','HAYDUT','BADEM','APRIL'], YR=['#7a1f2a','#2e86de','#e59866','#5d6d7e','#a569bd','#ff7eb6'], YK=['loki','avci','veri','den','fikir','april'];
 YAD.forEach((a,i)=>{ const x=10.6+(i%3)*2.2, z=i<3?10.3:13.7; KL.push({m:yatakYap(YK[i],x,z,YR[i]),ne:'yatak',k:YK[i]});
   const tb=doku(256,64,(g,w,h)=>{ g.fillStyle='#f4ead6'; g.fillRect(0,0,w,h); g.fillStyle='#3a2a1a'; g.font='800 38px system-ui'; g.textAlign='center'; g.fillText(a,w/2,46); }); levha(dun,.6,.15,x,.26,z+.66,0,tb);
   KUL.push({id:'yatak-'+i,oda:'uyku',tip:'uyu',x,z,y:.16,yon:-Math.PI*.8,sahip:YK[i]}); });
 sil(dun,.08,1.3,'#ddd',16.3,0,9); kure(dun,.22,'#fff2b0',16.3,1.4,9,null,{m:{emissive:'#ffd27a',emissiveIntensity:.6}}); const gl=new T.PointLight('#ffcf7a',0,7); gl.position.set(16.3,1.4,9); sc.add(gl);
 kutu(dun,4,.015,2.6,'#8f7fbf',12.8,0,15.5,{r:.01,gs:0});
 /* bahçe */
 sil(dun,.18,1.6,'#7a5233',20,0,10); for(let i=0;i<6;i++) kure(dun,.7,i%2?'#3aa46c':'#4fbf72',20+Math.cos(i)*.45,2.1+(i%3)*.3,10+Math.sin(i)*.45,null,{s:12}); engelle(19.6,9.6,20.4,10.4);
 { const k=new T.Group(); k.position.set(26.5,0,10); dun.add(k); KL.push({ne:'kulube',m:k}); kutu(k,1.4,.9,1.2,'#c9774b',0,0,0,{r:.05}); const c=new T.Mesh(new T.ConeGeometry(1.15,.7,4),M('#7a3b2a')); c.rotation.y=Math.PI/4; c.position.y=1.25; c.castShadow=true; k.add(c);
   const ag=kutu(k,.05,.55,.5,'#3a2418',-.71,0,0,{r:.02}); engelle(25.8,9.4,27.2,10.6);
   const kt=doku(256,64,(g,w,h)=>{ g.fillStyle='#f4ead6'; g.fillRect(0,0,w,h); g.fillStyle='#7a3b2a'; g.font='800 34px system-ui'; g.textAlign='center'; g.fillText('HAYDUT',w/2,44); }); levha(dun,.6,.15,25.77,1.05,10,-Math.PI/2,kt); }
 sil(dun,1.1,.25,'#9aa5b1',23.5,0,14.2,{s:28}); sil(dun,.95,.02,'#5ab4e8',23.5,.24,14.2,{s:28,m:{roughness:.1}}); engelle(22.3,13,24.7,15.4);
 for(let i=0;i<14;i++){ const x=17.6+(i*.77)%10.2, z=16.25-(i%2)*.3; sil(dun,.015,.25,'#3a8a3a',x,0,z); kure(dun,.08,['#ff6b8b','#ffd34d','#fff','#b28cff'][i%4],x,.28,z,null,{s:8}); }
 kutu(dun,1.6,.08,.45,'#8b5a2b',19.4,.42,15.2,{r:.03}); kutu(dun,.08,.42,.4,'#5a3d27',18.7,0,15.2); kutu(dun,.08,.42,.4,'#5a3d27',20.1,0,15.2); engelle(18.5,14.9,20.3,15.5);
 KUL.push({id:'havuz',oda:'bahce',tip:'ic',x:23.5,z:12.7,y:0,yon:-Math.PI/2},{id:'kulube',oda:'bahce',tip:'kulube',x:25.2,z:10,y:0,yon:Math.PI},{id:'agac',oda:'bahce',tip:'kokla',x:20,z:11,y:0,yon:Math.PI/2},
   {id:'cicek',oda:'bahce',tip:'kokla',x:22,z:15.6,y:0,yon:-Math.PI/2},{id:'bank',oda:'bahce',tip:'uzan',x:19.4,z:15.2,y:.5,yon:-Math.PI/2},{id:'kos-0',oda:'bahce',tip:'gez',x:24,z:11,y:0,yon:0},{id:'kos-1',oda:'bahce',tip:'gez',x:21.5,z:13.5,y:0,yon:0});
 /* ---------- köpekler (cins özellikleriyle) ---------- */
 const CINS={loki:{f:'#d8a062',k:'#c48a4c',a:'#e6b97e',kulak:'malti',boy:.8,kuyruk:'kivrik',kravat:1,tuy:1},
   avci:{f:'#f7f3ec',k:'#a8622a',a:'#ffffff',kulak:'katlanik',boy:.86,kuyruk:'dik',leke:1,tasma:'#d94b4b'},
   veri:{f:'#e2a95f',k:'#c08a48',a:'#f3d7a6',kulak:'cocker',boy:.92,kuyruk:'kisa',tasma:'#e0569a'},
   den:{f:'#dcc6a1',k:'#2c241f',a:'#efe0c4',kulak:'kangal',boy:1.35,kuyruk:'kivrik',maske:1,tasma:'#2b2b33',civi:1},
   fikir:{f:'#a9734a',k:'#7b4b2b',a:'#d2a47a',kulak:'cocker',boy:.92,kuyruk:'kisa',tasma:'#27ae60'},
   april:{f:'#f1e2cc',k:'#e3cdb0',a:'#fbf1e2',kulak:'malti',boy:.68,kuyruk:'kivrik',tuy:1,toka:'#ff4f9a',py:'#efdcc2',pa:'#fbf0e0',tasma:'#ff7eb6'}};
 const AD={loki:'LOKİ',avci:'TOBEY',veri:'VENUS',den:'HAYDUT',fikir:'BADEM',april:'APRIL'};
 /* 27.11 · IRK ANATOMİSİ (gerçek oranlar, çizgi roman yüzeyi): göğüs+kalça ayrı küreler (bel incelir), boyun, kafatası+stop+namlu+çene, ırka özgü kulak/kuyruk/tüy/desen */
 const IRK={
   loki:{ph:.25,rc:.15,rh:.14,bl:.17,boy:.11,hx:.33,hy:.55,kr:.135,ml:.06,mr:.06,sx:1,kul:'malti',kuy:'pelus'},
   april:{ph:.24,rc:.14,rh:.13,bl:.16,boy:.1,hx:.32,hy:.55,kr:.135,ml:.055,mr:.055,sx:1,kul:'malti',kuy:'pelus'},
   avci:{ph:.27,rc:.135,rh:.12,bl:.19,boy:.1,hx:.33,hy:.53,kr:.12,ml:.11,mr:.055,sx:1.05,kul:'jrt',kuy:'jrt',desen:'jrt'},
   veri:{ph:.27,rc:.155,rh:.14,bl:.17,boy:.1,hx:.32,hy:.56,kr:.13,ml:.09,mr:.07,sx:1.06,kul:'cocker',kuy:'kutuk',tuy:'cocker'},
   fikir:{ph:.27,rc:.155,rh:.14,bl:.17,boy:.1,hx:.32,hy:.56,kr:.13,ml:.09,mr:.07,sx:1.06,kul:'cocker',kuy:'kutuk',tuy:'cocker'},
   den:{ph:.33,rc:.16,rh:.14,bl:.24,boy:.12,hx:.38,hy:.6,kr:.13,ml:.12,mr:.068,sx:1.1,kul:'kangal',kuy:'kangal',desen:'maske',tuy:'yele'}};
 function kopek(k){ const c=CINS[k], B=IRK[k], s=c.boy, g=new T.Group(), gv=new T.Group(); g.add(gv);
   const mf=M(c.f), mk=M(c.k), ma=M(c.a), siyah=M('#141010'), pemb=M('#d9606b');
   const add=(p,m,x,y,z)=>{ m.position.set(x,y,z); m.castShadow=true; p.add(m); return m; };
   const Sp=(p,r,m,x,y,z,sx,sy,sz,seg)=>{ const q=add(p,new T.Mesh(new T.SphereGeometry(r*s,seg||18,Math.max(8,(seg||18)-4)),m),x*s,y*s,z*s); q.scale.set(sx||1,sy||1,sz||1); return q; };
   const Cp=(p,r,l,m,x,y,z,rz,rx)=>{ const q=add(p,new T.Mesh(new T.CapsuleGeometry(r*s,l*s,5,12),m),x*s,y*s,z*s); q.rotation.z=rz||0; q.rotation.x=rx||0; return q; };
   const by=B.ph+B.rc*.55;
   /* gövde: göğüs derin, bel ince, kalça yuvarlak */
   Sp(gv,B.rc,mf,B.bl*.55,by+.01,0,1.15,1.08,.95); Sp(gv,B.rh,mf,-B.bl*.6,by+.02,0,1.05,1,.95);
   Cp(gv,B.rh*.88,B.bl*.9,mf,0,by+.02,0,Math.PI/2).scale.set(1,1,.92);
   Sp(gv,B.rc*.82,ma,B.bl*.75,by-.03,0,1,1.05,.85);                                 /* göğüs önü (açık renk) */
   /* boyun */
   const bx=B.hx, byy=B.hy; Cp(gv,B.rc*.62,B.boy,mf,(B.bl*.75+bx)/2,(by+byy)/2,0,-.75);
   /* bacaklar: kalça/omuz kası + üst + alt + pati */
   const bacak=[]; [[B.bl*.62,.085],[B.bl*.62,-.085],[-B.bl*.62,.08],[-B.bl*.62,-.08]].forEach(([x,z],i)=>{ const on=i<2, p=new T.Group(); p.position.set(x*s,B.ph*s,z*s); gv.add(p);
     if(!on) Sp(p,B.rh*.62,mf,-.015,.03,0,1.25,1.2,.75);                                /* arka bacak uyluk */
     else Sp(p,B.rc*.5,mf,.01,.02,0,1,1.2,.75);
     const um=(c.desen==='jrt'||k==='avci')?ma:mf, alt=(B.desen==='jrt'||on)?ma:mf;
     Cp(p,.042,B.ph*.42,um,on?0:-.02,-B.ph*.33,0,on?0:.12); Cp(p,.034,B.ph*.38,alt,on?.005:-.03,-B.ph*.72,0,on?0:-.1);
     Sp(p,.048,alt,.022,-B.ph+.022,0,1.45,.55,1.05,12); bacak.push(p);
     if(B.tuy==='cocker'){ Sp(p,.05,mf,-.035,-B.ph*.45,0,.7,2.1,.75,12); }               /* cocker bacak saçağı */ });
   /* kafa */
   const bas=new T.Group(); bas.position.set(bx*s,byy*s,0); gv.add(bas);
   const kafa=Sp(bas,B.kr,mf,0,0,0,1.05,B.kul==='cocker'?1.02:.94,.95);              /* kafatası (cocker: kubbeli) */
   Sp(bas,B.kr*.75,mf,B.kr*.45,B.kr*.25,0,1,.8,.9);                                   /* alın + stop */
   const nm=(B.desen==='maske')?mk:(k==='avci'?ma:mf);
   const nam=Cp(bas,B.mr,B.ml,nm,B.kr*.8+B.ml*.45,-B.kr*.28,0,Math.PI/2); nam.scale.set(1,1,1.05);   /* namlu */
   Sp(bas,B.mr*.85,nm,B.kr*.75+B.ml*.4,-B.kr*.52,0,1.3,.6,.9);                      /* alt çene */
   if(B.kul==='cocker'||k==='den'){ for(const z of [1,-1]) Sp(bas,B.mr*.55,nm,B.kr*.85+B.ml*.55,-B.kr*.5,z*B.mr*.55,1.2,1.1,.6); }   /* sarkık dudak (flews) */
   const burun=Sp(bas,B.mr*.55,siyah,B.kr*.82+B.ml*.95+B.mr*.55,-B.kr*.22,0,.8,.75,1.05,12);
   const ag=Sp(bas,.035,pemb,B.kr*.8+B.ml*.6,-B.kr*.66,0,1.2,.4,.8); ag.visible=false;
   /* desenler */
   if(B.desen==='jrt'){ for(const z of [1,-1]){ const l=Sp(bas,B.kr*1.01,mk,-.01,.01,z*.035,1.03,.95,.62); l.scale.z=.6; } Sp(gv,B.rh*.75,mk,-B.bl*.8,by+.08,0,1,.7,1.05); }   /* kafada iki yanda kahve + kuyruk dibi yaması (ortada beyaz şerit) */
   if(B.desen==='maske'){ for(const z of [1,-1]) Sp(bas,B.kr*.42,mk,B.kr*.62,.005,z*B.kr*.42,1,.8,.7); Sp(bas,B.mr*1.04,mk,B.kr*.8+B.ml*.42,-B.kr*.28,0,1.25,1,1); }   /* kangal kara maske */
   /* gözler: koyu badem göz + parlak nokta + kaş çıkıntısı */
   for(const z of [1,-1]){ const ex=B.kr*.78, ey=B.kr*.12, ez=z*B.kr*.48; Sp(bas,.03,siyah,ex,ey,ez,.8,1,1.1,12); Sp(bas,.009,M('#ffffff',{emissive:'#ffffff',emissiveIntensity:.6}),ex+.018,ey+.012,ez*.97,1,1,1,6); Sp(bas,.028,B.desen==='maske'?mk:mf,ex-.004,ey+.03,ez,1.1,.45,1.2,10); }
   /* kulaklar */
   const kul=[]; for(const sg of [1,-1]){ const p=new T.Group(); p.position.set(-.01*s,B.kr*.62*s,sg*B.kr*.62*s); bas.add(p); let m;
     if(B.kul==='jrt'){ m=new T.Mesh(new T.ConeGeometry(.055*s,.1*s,3),mk); m.castShadow=true; p.add(m); m.position.set(.035*s,-.01*s,sg*.015*s); m.rotation.set(sg*-1.35,0,-1.75); m.scale.set(1,1,.35); }   /* düğme kulak: yukarı kalkıp öne katlanır */
     else if(B.kul==='cocker'){ m=new T.Group(); p.add(m); p.position.y=B.kr*.28*s; for(const [y,r,x,zz] of [[-.05,.06,0,.02],[-.13,.068,.005,.03],[-.21,.07,0,.035],[-.28,.06,.01,.03]]){ const q=new T.Mesh(new T.SphereGeometry(r*s,16,12),mk); q.position.set(x*s,y*s,sg*zz*s); q.scale.set(.95,1.25,.5); q.castShadow=true; m.add(q); } }   /* uzun, alçak takılı, dalgalı tüylü kulak */
     else if(B.kul==='kangal'){ m=new T.Mesh(new T.ConeGeometry(.07*s,.16*s,4),mk); m.castShadow=true; p.add(m); m.position.set(.02*s,-.07*s,sg*.03*s); m.rotation.set(0,0,Math.PI); m.scale.set(1,1,.3); }   /* üçgen, kara, yanağa yakın sarkık */
     else { m=new T.Group(); p.add(m); const em=M('#c99359'); for(const [y,r,zz] of [[-.05,.07,.03],[-.13,.075,.045],[-.2,.065,.05]]){ const q=new T.Mesh(new T.SphereGeometry(r*s,18,14),em); q.position.set(.005*s,y*s,sg*zz*s); q.scale.set(.85,1.15,.7); q.castShadow=true; m.add(q); } }
     kul.push(p); }
   /* kuyruk */
   const kuy=new T.Group(); kuy.position.set(-(B.bl*.6+B.rh*.9)*s,(by+.06)*s,0); gv.add(kuy);
   if(B.kuy==='jrt'){ Cp(kuy,.028,.12,ma,.01,.08,0,-.25); Sp(kuy,.03,mk,.04,.15,0); }             /* dik, kısa */
   else if(B.kuy==='kutuk'){ Cp(kuy,.035,.05,mf,0,.04,0,.6); Sp(kuy,.05,mf,-.03,.06,0,1.4,.8,.8,12); }   /* kesik cocker kuyruğu + tüy */
   else if(B.kuy==='kangal'){ const t=add(kuy,new T.Mesh(new T.TorusGeometry(.09*s,.04*s,10,18,4.6),mf),.02*s,.12*s,0); t.rotation.z=.3; Sp(kuy,.05,mk,.1,.14,0,1,1,.9,10); }   /* sırta kıvrılan kalın kuyruk, kara uç */
   else { const t=add(kuy,new T.Mesh(new T.TorusGeometry(.08*s,.035*s,8,16,4.4),mf),-.02,.1*s,0); t.rotation.z=.6; }
   /* tüy */
   if(B.tuy==='cocker'){ Sp(gv,B.rc*.75,mf,0,by-B.rc*.6,0,2.1,.55,.95,14); Sp(gv,B.rc*.7,mf,B.bl*.8,by-B.rc*.45,0,.9,1.1,.9,14); Sp(bas,B.kr*.55,mf,-.005,B.kr*.75,0,1.1,.5,1,12); }   /* göbek saçağı + göğüs yelesi + perçem */
   if(B.tuy==='yele'){ Sp(gv,B.rc*.78,ma,(B.bl*.75+bx)/2-.04,(by+byy)/2-.03,0,1.1,1.15,1.1,16); }   /* kangal boyun yelesi */
   /* tasma: boyun ortasında */
   const nx=((B.bl*.75+bx)/2)*s, ny=((by+byy)/2)*s;
   const halka=(renk)=>{ const t=add(gv,new T.Mesh(new T.TorusGeometry(B.rc*.66*s,.02*s,8,22),M(renk)),nx,ny,0); t.rotation.y=Math.PI/2; t.rotation.x=.75; return t; };
   if(c.tasma){ halka(c.tasma); if(c.civi) for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; const cv=add(gv,new T.Mesh(new T.ConeGeometry(.012*s,.04*s,6),M('#d9d9e0')),nx+Math.sin(a)*Math.sin(.75)*B.rc*.66*s*-.6,ny+Math.sin(a)*Math.cos(.75)*B.rc*.7*s,Math.cos(a)*B.rc*.7*s); cv.lookAt(nx,ny,0); cv.rotateX(-Math.PI/2); } }
   if(c.kravat){ halka('#ffffff'); const kr=add(gv,new T.Mesh(new T.ConeGeometry(.045*s,.2*s,4),M('#c8323c')),nx+.03*s,ny-.13*s,0); kr.rotation.z=Math.PI; kr.scale.z=.35;
     const gm=M('#1b1512'); for(const z of [1,-1]){ const r=add(bas,new T.Mesh(new T.TorusGeometry(.04*s,.008*s,6,16),gm),B.kr*.82*s,B.kr*.12*s,z*B.kr*.48*s); r.rotation.y=Math.PI/2; } }
   if(c.toka){ /* 04.12 · 🎀 April'in kurdela tokası (kafanın üstünde, sol yan) */ const tk=new T.Group(); tk.position.set(-.01*s,B.kr*1.02*s,B.kr*.42*s); tk.rotation.x=-.5; bas.add(tk); const tm=M(c.toka);
     for(const sg of [1,-1]){ const kn=new T.Mesh(new T.ConeGeometry(.055*s,.11*s,4),tm); kn.rotation.z=sg*Math.PI/2; kn.position.set(sg*.055*s,0,0); kn.scale.set(1,1,.45); kn.castShadow=true; tk.add(kn); }
     const dg=new T.Mesh(new T.SphereGeometry(.028*s,12,10),M('#ffd1e3')); tk.add(dg); }
   if(c.tuy){ /* Maltipoo peluş katman */
     const yum=M(c.py||'#dcaa70'), acik=M(c.pa||'#ecc794');
     const P=(par,r,x,y,z,sx,sy,sz,m)=>{ const q=new T.Mesh(new T.SphereGeometry(r*s,22,16),m||yum); q.position.set(x*s,y*s,z*s); q.scale.set(sx||1,sy||1,sz||1); q.castShadow=true; par.add(q); return q; };
     P(gv,.17,0,by,0,1.55,.95,1.08); P(gv,.15,.17,by+.01,0,1,1.05,1.05,acik);
     P(bas,.15,-.01,.01,0,1,.98,1.05); P(bas,.09,-.02,.12,0,1.2,.7,1.1);
     P(bas,.07,.13,-.05,.05,1,.9,1,acik); P(bas,.07,.13,-.05,-.05,1,.9,1,acik); P(bas,.06,.15,-.1,0,1,.8,1.1,acik);
     bacak.forEach(p=>P(p,.06,0,-.12,0,1,1.7,1)); P(kuy,.09,-.02,.12,0,1,1.1,.9); P(kuy,.075,.05,.2,0,1,1,.9,acik); }
   const bat=new T.Mesh(new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI*.55),M({loki:'#c8323c',avci:'#2e86de',veri:'#3aa6a0',den:'#d98c2b',fikir:'#4fa36b',april:'#ff9cc7'}[k]||'#888',{side:T.DoubleSide}));
   bat.scale.set((B.bl*.95+B.rh*.7)*s,(B.rc*1.5)*s,(B.rc*1.5)*s); bat.position.set(-B.bl*.35*s,(by-B.rc*.3)*s,0); bat.visible=false; bat.castShadow=true; gv.add(bat);
   const kv=new T.Mesh(new T.TorusGeometry(1,.06,6,28,Math.PI*2),M('#f3ece0')); kv.rotation.x=Math.PI/2; kv.scale.set(bat.scale.x,bat.scale.z,1); kv.position.copy(bat.position); kv.position.y+=.01; kv.visible=false; gv.add(kv);
   return {g,gv,bacak,bas,kul,kuy,ag,s,bat,kv}; }
 /* ---------- A* ---------- */
 const hucre=(x,z)=>[Math.max(0,Math.min(GX-1,Math.floor(x/HUC))),Math.max(0,Math.min(GZ-1,Math.floor(z/HUC)))];
 function bos(gx,gz){ if(!engel[gz*GX+gx]) return [gx,gz]; for(let r=1;r<8;r++) for(let dx=-r;dx<=r;dx++) for(let dz=-r;dz<=r;dz++){ const x=gx+dx,z=gz+dz; if(x>=0&&z>=0&&x<GX&&z<GZ&&!engel[z*GX+x]) return [x,z]; } return [gx,gz]; }
 const D8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
 /* yol: engellere yakın hücreler pahalı (köpek kenardan değil ortadan yürür) + görüş hattı ile yumuşatma (köşe kesmez, eşyaya girmez) */
 const yakin_=new Uint8Array(GX*GZ); for(let z=0;z<GZ;z++) for(let x=0;x<GX;x++){ if(engel[z*GX+x]) continue; let n=0; for(let dz=-1;dz<=1;dz++) for(let dx=-1;dx<=1;dx++){ const X=x+dx,Z=z+dz; if(X<0||Z<0||X>=GX||Z>=GZ||engel[Z*GX+X]) n++; } yakin_[z*GX+x]=n?1:0; }
 function serbestNokta(x,z,r){ for(const [ox,oz] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]]){ const [hx,hz]=hucre(x+ox,z+oz); if(engel[hz*GX+hx]) return false; } return true; }
 function gorus(a,b){ const d=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.ceil(d/.1); for(let i=1;i<n;i++){ const q=i/n; if(!serbestNokta(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,.24)) return false; } return true; }
 function yol(x0,z0,x1,z1){ const [ax,az]=bos(...hucre(x0,z0)), [bx,bz]=bos(...hucre(x1,z1)); const N=GX*GZ, g=new Float32Array(N).fill(1e9), from=new Int32Array(N).fill(-1), kp=new Uint8Array(N), s=az*GX+ax, e=bz*GX+bx; g[s]=0; const ac=[[0,s]];
   while(ac.length){ let bi=0; for(let i=1;i<ac.length;i++) if(ac[i][0]<ac[bi][0]) bi=i; const u=ac.splice(bi,1)[0][1]; if(u===e) break; if(kp[u]) continue; kp[u]=1; const ux=u%GX, uz=(u/GX)|0;
     for(const [dx,dz,c] of D8){ const vx=ux+dx, vz=uz+dz; if(vx<0||vz<0||vx>=GX||vz>=GZ) continue; const v=vz*GX+vx; if(engel[v]||kp[v]) continue; if(dx&&dz&&(engel[uz*GX+vx]||engel[vz*GX+ux])) continue; const ng=g[u]+c+(yakin_[v]&&v!==e?2.5:0); if(ng<g[v]){ g[v]=ng; from[v]=u; ac.push([ng+Math.hypot(bx-vx,bz-vz),v]); } } }
   const H=[[x0,z0]]; if(from[e]>=0||e===s){ const P=[]; for(let u=e;u!==s&&u>=0;u=from[u]) P.push([(u%GX+.5)*HUC,(((u/GX)|0)+.5)*HUC]); P.reverse(); H.push(...P); } H.push([x1,z1]);
   /* görüş hattı yumuşatma */ const S=[H[0]]; let i=0; while(i<H.length-1){ let j=H.length-1; while(j>i+1&&!gorus(H[i],H[j])) j--; S.push(H[j]); i=j; } return S.slice(1); }
 /* ---------- ajanlar: KALICI YAŞAM + İHTİYAÇLAR ----------
    Dünya sayfadan bağımsızdır: beş köpeğin günü (TR saati) aynı tohumdan, BİRLİKTE (aynı eşyayı aynı anda iki köpek kullanmaz) üretilir.
    Her köpeğin bedeni ve ruhu var: ENERJİ · TOKLUK · SU · KEYİF. İhtiyaçlar zamanla azalır; köpek en çok neye ihtiyacı varsa o eşyaya gider (fayda tabanlı karar, The Sims mantığı).
    İyi hisseden köpek daha verimli çalışır (performans). Sayfayı ne zaman/hangi cihazda açarsan aç aynı an görünür. */
 const K=['loki','avci','veri','den','fikir','april'], A={};
 const katman=document.createElement('div'); katman.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden'; kap.appendChild(katman);
 const HIZ={loki:1.15,avci:1.45,veri:1.2,den:1.0,fikir:1.2,april:1.3}, YAR={loki:.3,avci:.26,veri:.28,den:.38,fikir:.28,april:.25};
 K.forEach((k,i)=>{ const m=kopek(k); sc.add(m.g); const et=document.createElement('div'); et.className='o3-et'; et.innerHTML=`<i></i><b>${AD[k]}</b><s class="o3-ih">${['⚡','🍖','💧','💛','🗣'].map(e=>`<span>${e}</span><u><em></em></u>`).join('')}</s>`; katman.appendChild(et);
   A[k]={k,i,m,et,poz:'ayakta',faz:i*1.7+.4,yon:0,bal:'',balT:0,oda:'ofis',seg:0,ofs:[0,0]}; });
 const saat=()=>{ const d=new Date(Date.now()+3*3600e3); return d.getUTCHours()+d.getUTCMinutes()/60; };
 let VERI=null;
 const ISY={avci:'Hata kayıtlarını tarıyorum',veri:'Servisleri ölçüyorum',den:'Sayfaları denetliyorum',fikir:'Demo karnesine bakıyorum',april:'Bugünün 100 $\'ını kazanmaya çalışıyorum',loki:'Ekibi izliyor, rapor yazıyorum'};
 const SOZ={satranc:['Hamle sırası sende!','Şah!','Bu oyunu ben alırım.'],yapboz:['Bu parça nereye gidiyor?','Kenarlardan başlayalım.'],masaj:['Ahh, sırtım…','Tam ihtiyacım olan buydu.'],salincak:['Wiii!','Sallan sallan…'],mangal:['Mangal kokusu geldi!','Bana da bir sucuk!'],teleskop:['Yıldızlar ne güzel.','Orada Ay var!'],beyin:['Bir fikrim var!','Şunu deneyelim mi?','Tahtaya yazıyorum.'],ye:['Karnım acıktı, mama vakti!','Mmm, nefis.'],ic:['Susadım.','Ohh, serinledim.'],kahve:['Kahvesiz patron olmaz ☕'],oyna:['Biraz oyun, kafam dağılsın!','Topu at!'],uzan:['Yoruldum, kısa bir mola.','Beş dakika…'],kokla:['Burada ne var?','Hmm…'],gez:['Hava almaya çıkıyorum.'],dinle:['Dinliyorum patron.'],sun:['Toparlanın, brifing başlıyor!'],izle:['Biraz TV, keyfim yerine gelsin.'],sohbet:['Naber, nasıl gidiyor?','Bugün piyasa nasıl?','Bir mola verelim mi?','Raporu bitirdin mi?'],oku:['Biraz okuma…'],ac:['Dolapta atıştırmalık var mı?'],bak:['Yağmuru izliyorum…','Bugün bahçe yok galiba.'],kemik:['Kemiğimi saklamalıyım…','Burası iyi bir yer.'],yuruyus:['Sabah yürüyüşü!','Haydi ekip, bir tur!'],banyo:['Banyo mu? Ahh…','Köpük köpük oldum.'],tunel:['Tünelden geçiyorum!'],uyu:['İyi geceler.'],kulube:['Kulübemde dinleniyorum.']};
 function rng(str){ let h=1779033703^str.length; for(let i=0;i<str.length;i++){ h=Math.imul(h^str.charCodeAt(i),3432918353); h=h<<13|h>>>19; } return ()=>{ h=Math.imul(h^h>>>16,2246822507); h=Math.imul(h^h>>>13,3266489909); h^=h>>>16; return (h>>>0)/4294967296; }; }
 const YC=new Map(); function yolU(x0,z0,x1,z1){ const k=[x0,z0,x1,z1].map(v=>v.toFixed(2)).join(','); let P=YC.get(k); if(!P){ P=[[x0,z0]].concat(yol(x0,z0,x1,z1)); YC.set(k,P); if(YC.size>4000) YC.clear(); }
   const L=[0]; for(let i=1;i<P.length;i++) L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])); return {P,L,u:L[L.length-1]}; }
 const KD=id=>KUL.find(u=>u.id===id);
 const durak=u=>{ const il=u.ileri||0; return [u.x+Math.cos(u.yon)*il,u.z-Math.sin(u.yon)*il]; };
 const POZ={satranc:'otur',yapboz:'egil',masaj:'yat',salincak:'yat',mangal:'ayakta',teleskop:'ayakta',beyin:'ayakta',kemik:'kaz',yuruyus:'yuru',banyo:'ayakta',rapor:'ayakta',pano:'ayakta',arsiv:'ayakta',sohbet:'ayakta',yaz:'otur',dinle:'otur',ye:'egil',ic:'egil',kahve:'ayakta',oyna:'oyna',uzan:'yat',uyu:'uyu',kokla:'egil',gez:'yuru',sun:'ayakta',izle:'yat',oku:'ayakta',ac:'ayakta',bak:'ayakta',tunel:'yuru',kulube:'yat'};
 /* ihtiyaç etkileri (dakika başına): e=enerji t=tokluk s=su k=keyif */
 const ETKI={satranc:{e:-.06,t:-.08,s:-.1,k:2,o:4},yapboz:{e:-.06,t:-.08,s:-.1,k:2.4,o:1},masaj:{e:3.4,t:-.06,s:-.08,k:1.6},salincak:{e:1.4,t:-.08,s:-.1,k:2.2},mangal:{e:-.05,t:10,s:-.15,k:2,o:5},teleskop:{e:-.04,t:-.07,s:-.09,k:2.6},beyin:{e:-.12,t:-.08,s:-.12,k:.8,o:4},kemik:{e:-.2,t:-.1,s:-.15,k:3},yuruyus:{e:-.15,t:-.1,s:-.18,k:2.5,o:1.5},banyo:{e:-.1,t:-.08,s:-.1,k:-.3},rapor:{e:-.1,t:-.08,s:-.1,k:.8,o:3},pano:{e:-.12,t:-.08,s:-.12,k:.4,o:.5},arsiv:{e:-.1,t:-.08,s:-.1,k:.2},sohbet:{e:-.02,t:-.08,s:-.12,k:1.5,o:9},yuru:{e:-.12,t:-.09,s:-.13,k:0},yaz:{e:-.16,t:-.09,s:-.14,k:-.1},dinle:{e:-.08,t:-.08,s:-.1,k:.3},sun:{e:-.12,t:-.08,s:-.12,k:.3},ye:{e:0,t:28,s:-.1,k:2},ic:{e:0,t:-.05,s:45,k:1},kahve:{e:6,t:0,s:6,k:2},
   oyna:{e:-.4,t:-.15,s:-.3,k:4},izle:{e:1.2,t:-.08,s:-.1,k:2.5},uzan:{e:3.2,t:-.06,s:-.08,k:.6},kulube:{e:3.2,t:-.06,s:-.08,k:.8},uyu:{e:.32,t:-.03,s:-.04,k:.02},kokla:{e:-.05,t:-.08,s:-.1,k:3},gez:{e:-.2,t:-.1,s:-.2,k:3.5},
   oku:{e:.4,t:-.08,s:-.1,k:2},ac:{e:0,t:14,s:3,k:1.5},bak:{e:.5,t:-.08,s:-.1,k:2},tunel:{e:-.3,t:-.1,s:-.15,k:6}};
 const sinir=n=>{ for(const q in n) n[q]=Math.max(0,Math.min(100,n[q])); return n; };
 const SOS={dinle:.7,sun:.7,oyna:.3,yaz:-.12,uyu:-.02};
 const uygula=(n,tip,sn)=>{ const E=ETKI[tip]||ETKI.yuru, m=sn/60; return sinir({e:n.e+E.e*m,t:n.t+E.t*m,s:n.s+E.s*m,k:n.k+E.k*m,o:n.o+(E.o!=null?E.o:(SOS[tip]!=null?SOS[tip]:-.07))*m}); };
 const perf=n=>Math.round(Math.max(0,Math.min(100,.25*n.e+.15*n.t+.15*n.s+.25*n.k+.2*n.o)));
 /* sabit takvim */
 /* BAĞLAM: gerçek dünyadan gelenler (ofis bulguları · demo · kapı · İstanbul havası · ortak olaylar) — hepsi aynı veriden, her cihazda aynı */
 let C_={bulgu:{},onemli:{},demo:[],kapiDeg:null,hava:null,olay:[]}, C_SIG=''; BRF_OK=true;
 function baglam(){ const v=VERI||{}, O=v.ofis||{}, B=(O.loki&&O.loki.B)||[], c={bulgu:{},onemli:{},demo:(O.demo||[]).slice(-20),kapiDeg:null,hava:O.hava||null,olay:(OLAY||[]).slice(-30)};
   for(const b of B){ if(b.o>=2){ if(!c.bulgu[b.a]) c.bulgu[b.a]=b.b; c.onemli[b.a]=1; c.onemli.loki=1; } }
   const KT=v.kapi_tarih||[]; if(KT.length>=2&&KT[KT.length-1].a!==KT[KT.length-2].a) c.kapiDeg=KT[KT.length-1].a?'ac':'kapa';
   c.yagis=!!(c.hava&&(c.hava.tur==='yagmur'||c.hava.tur==='kar'));
   c.haf=O.hafiza||{}; c.arge=O.arge||null; c.top=O.toplanti&&Date.now()/1000-O.toplanti.ts<8*86400?O.toplanti:null; c.kasa=O.kasa||0; c.xp=O.xp||{}; c.hafta_en=O.hafta_en||null; c.gunlukler=O.gunlukler||{}; c.kapiAcik=!!(v.piyasa&&v.piyasa.kapi&&v.piyasa.kapi.acik); c.vts=v.uretildi||v.ts||0; c.alarm=B.filter(b=>b.o===3).map(b=>b.b); c.fg=v.piyasa&&v.piyasa.fg&&v.piyasa.fg.deger;
   const sig=JSON.stringify([K.map(k=>Math.round((((c.haf||{})[k]||{}).g||50)/10)),Object.keys(c.bulgu).sort(),c.demo.map(x=>x.ts),c.kapiDeg,c.yagis,c.olay.map(x=>x.ts)]);
   if(sig!==C_SIG){ C_SIG=sig; GUN=null; } C_=c; dunyaGuncelle(); if(A.loki&&typeof olayIzle==='function') try{ olayIzle(); }catch(e){} }
 let OLAY=[];
 function sabitler(g0){ const S=[]; const s=h=>g0+h*3600, dow=new Date((g0+3*3600)*1000).getUTCDay(), hs=dow===0||dow===6;
   S.push([s(0),s(7),'uyku']); if(!C_.yagis) S.push([s(7.65),s(7.95),'yuruyus']); S.push([s(13.65),s(13.97),'sekerleme']); if(dow===6) K.forEach((k,i)=>S.push([s(11.15+i*.25),s(11.35+i*.25),'banyo',k]));
   if(C_.kapiDeg&&g0+86400>Date.now()/1000) S.push([s(9),s(9.75),'acil']); else if(!hs) S.push([s(9),s(9.5),'brif']); if(dow===1) S.push([s(10),s(10.5),'haftalik']);
   for(let h=7;h<23.5;h+=hs?2:.5){ if(h>=9&&h<9.75) continue; S.push([s(h),s(h)+480,'tur']); }
   S.push([s(23.5),s(24),'uyku']);
   for(const o of C_.olay){ const t=o.ts/1000; if(t<s(7)||t>s(23.3)||t<g0||t>=g0+86400) continue; S.push([t+5,t+(o.tip==='top'?240:150),o.tip==='top'?'top':o.tip==='odul'?'odul':'mama']); }
   for(const x of C_.demo){ if(x.ts<s(7)||x.ts>s(23.3)||x.ts<g0) continue; S.push([x.ts,x.ts+150,'demo',null,x]); }
   S.sort((a,b)=>a[0]-b[0]); return {S,hs}; }
 function birlestir(S){ const T=[]; for(const x of S){ const p=T[T.length-1]; if(p&&x[0]<p[1]&&p[2]!=='uyku'){ if(['brif','acil','haftalik'].includes(p[2])&&x[2]!=='uyku'){ if(x[1]>p[1]&&x[2]==='tur') T.push([p[1],x[1],x[2]]); continue; } if(['mama','top','odul','demo','acil'].includes(x[2])){ p[1]=x[0]; T.push(x); } else if(x[1]>p[1]) T.push([p[1],x[1],x[2]]); } else T.push(x); } return T.filter(x=>x[1]>x[0]+1); }
 const GRUP={satranc:['satranc-0','satranc-1'],yapboz:['yapboz-0','yapboz-1'],masaj:['masaj'],salincak:['salincak'],mangal:['mangal-0','mangal-1'],teleskop:['teleskop'],beyin:['tahta-0','tahta-1'],kemik:['gom-0','gom-1','gom-2'],rapor:['rapor-loki'],pano:['pano-0','pano-1'],arsiv:['oku'],ic:['sebil','su-0','su-1','havuz'],uzan:['kanepe-0','kanepe-1','bank'],kokla:['agac','cicek','bitki-of'],izle:['izle-0','izle-1','izle-2'],oyna:['oyna-0','oyna-1','oyna-2','oyna-3'],bak:['pencere-0','pencere-1'],gez:['kos-0','kos-1']};
 /* fayda: ihtiyaç ne kadar düşükse ilgili eylem o kadar cazip; iyi hisseden köpek işini sever */
 const NBT=c=>{ const h=((c+3*3600)%86400)/3600; return h<6?'den':h<12?'avci':h<18?'veri':'fikir'; };   /* 29.11 · demo nöbeti vardiyası (ofis_demo.py ile aynı) */
 function fayda(a,n,tip){ const k=a.k, d=q=>Math.pow(1-n[q]/100,2)*100, gv=((C_.haf||{})[k]||{}).g||50;   /* güven: hafızadan (doğru/yanlış alarm) */
   switch(tip){ case 'yaz': return 70+(NBT(a.c)===k?90:0)+(k==='loki'?15:0)+(n.e>40&&n.k>40?20:0)-(n.e<25||n.t<20||n.s<20?40:0)+(C_.bulgu[k]?120:k==='loki'&&C_.onemli.loki?60:0)-(a.hs?20:0);
     case 'ye': return d('t')*1.3; case 'ac': return d('t')*.7+5; case 'ic': return d('s')*1.3; case 'kahve': return k==='loki'?d('e')*.9+12:0;
     case 'uzan': return d('e')*1.1; case 'kulube': return k==='den'?d('e')*1.1:0; case 'izle': return d('k')*.8+d('e')*.4;
     case 'oyna': return d('k')*(k==='avci'?1.3:.9)-(n.e<30?30:0); case 'gez': return d('k')*.5-(n.e<30?25:0); case 'kokla': return d('k')*.6+4;
     case 'satranc': return d('k')*.5+d('o')*.6+(k==='veri'||k==='fikir'||k==='loki'?12:0)-(n.e<25?30:0);
    case 'yapboz': return d('k')*.6+(k==='fikir'||k==='veri'?10:4)-(n.e<20?20:0);
    case 'masaj': return d('e')*.95+(k==='loki'||k==='den'?10:0);
    case 'salincak': return C_.yagis?0:d('e')*.45+d('k')*.55+(k==='avci'?8:0);
    case 'mangal': { const hs=((a.c+3*3600)%86400)/3600; return C_.yagis||hs<11||hs>21?0:d('t')*.8+d('o')*.5+6; }
    case 'teleskop': { const hs=((a.c+3*3600)%86400)/3600; return hs>=20||hs<4?d('k')*.6+(C_.yagis?0:14):0; }
    case 'beyin': return k==='loki'?0:(C_.bulgu[k]?45:12)+d('o')*.35+((C_.arge&&(C_.arge.say||{}).aday)?10:0)-(n.e<25?30:0);
    case 'kemik': return C_.yagis?0:(k==='den'||k==='avci'?d('k')*.6+8:d('k')*.25);
     case 'rapor': return k==='loki'?0:(C_.bulgu[k]?75:18)+(gv-50)*.5+Math.min(60,(a.c-(a.rap||0))/3600*9)-(n.e<25?30:0);
     case 'pano': return k==='loki'?0:(C_.bulgu[k]||C_.onemli[k]?30:12)+Math.min(40,(a.c-(a.pan||0))/3600*5)-(n.e<25?30:0);
     case 'arsiv': return k==='loki'?0:16+(C_.bulgu[k]?10:0)+(50-gv)*.7-(n.e<25?30:0);
     case 'tunel': return k==='avci'?d('k')*.7+6:d('k')*.2; case 'oku': return k==='loki'?d('k')*.8+10:0; case 'bak': return 0; }   /* 29.11 · pencereden bakma kalktı (Haydut hep camdaydı) */
   return 0; }
 const SURE={satranc:[480,1200],yapboz:[300,780],masaj:[300,600],salincak:[240,600],mangal:[300,600],teleskop:[240,540],beyin:[300,720],yaz:[900,2100],ye:[100,180],ic:[45,90],kahve:[150,300],oyna:[300,660],izle:[480,1200],uzan:[600,1500],kulube:[900,1800],oku:[600,1200],ac:[30,60],rapor:[90,200],kemik:[150,300],bak:[120,300],pano:[240,540],arsiv:[480,1080]};   /* gez/kokla/bak/tünel YOK: amaçsız dolaşma yok */
 let GUN=null;
 const DOST={}; K.forEach((a,i)=>K.forEach((b,j)=>{ if(i<j){ const r=rng(a+'♥'+b)(); DOST[a+b]=DOST[b+a]=Math.round(35+r*40); } }));
 function gunHepsi(gn){ const g0=gn*86400-3*3600, SB=sabitler(g0), R={}, rez={}, out={}, dost=Object.assign({},DOST);
   const bosmu=(id,t0,t1)=>!(rez[id]||[]).some(([a,b])=>t0<b&&t1>a), ayir=(id,t0,t1)=>(rez[id]=rez[id]||[]).push([t0,t1]);
   const D={}; K.forEach((k,i)=>{ const r=rng(k+'|'+gn); R[k]=r; D[k]={k,i,hs:SB.hs,S:birlestir(SB.S.filter(x=>(x[2]!=='demo'||k==='loki')&&(x[2]!=='banyo'||x[3]===k)).map(x=>x.slice())),di:0,c:g0,yer:durak(KD('yatak-'+i)),ust:KD('yatak-'+i),n:sinir({e:88+r()*10,t:40+r()*15,s:45+r()*15,k:62+r()*15,o:50+r()*20}),seg:[],si:0}; out[k]=D[k].seg; });
   const ekle=(d,s)=>{ s.n0=Object.assign({},d.n); s.n1=uygula(d.n,s.tip==='tunel'?'tunel':s.tip==='yuru'?'yuru':s.tip,s.t1-s.t0); d.n=s.n1; d.seg.push(s); d.c=s.t1; };
   const git=(d,u)=>{ const p=durak(u); if(Math.hypot(p[0]-d.yer[0],p[1]-d.yer[1])>.05){ const Y=yolU(d.yer[0],d.yer[1],p[0],p[1]); ekle(d,{t0:d.c,t1:d.c+Y.u/HIZ[d.k],tip:'yuru',Y,u}); } d.yer=p; d.ust=u; };
   const kal=(d,u,t1,tip)=>{ if(t1>d.c+1){ ayir(u.id,d.c,t1); ekle(d,{t0:d.c,t1,tip:tip||u.tip,u}); } };
   const fixU=(d,n)=>n==='yuruyus'?KD('kos-0'):n==='banyo'?KD('kuvet'):n==='uyku'||n==='sekerleme'?KD('yatak-'+d.i):(n==='brif'||n==='acil'||n==='haftalik')?(d.k==='loki'?KD('top-sun'):KD('top-'+(d.i-1))):n==='mama'||n==='odul'?KD('mama-'+d.i):n==='top'?KD('oyna-'+(d.i%4)):KD('masa-'+d.k);
   const fixT=(d,n)=>n==='yuruyus'?'yuruyus':n==='banyo'?'banyo':n==='uyku'||n==='sekerleme'?'uyu':(n==='brif'||n==='acil'||n==='haftalik')?(d.k==='loki'?'sun':'dinle'):n==='mama'||n==='odul'?'ye':n==='top'?'oyna':'yaz';
   let guv=0; while(guv++<6000){ let d=null; for(const k of K) if(D[k].c<g0+86400-1&&(!d||D[k].c<d.c)) d=D[k]; if(!d) break; const r=R[d.k];
     const S=d.S; while(d.si<S.length&&S[d.si][1]<=d.c) d.si++; const F=S[d.si];
     while(d.di<C_.demo.length&&C_.demo[d.di].ts<=d.c){ const x=C_.demo[d.di++]; if(x.o==='kapat'&&x.kz!=null) d.n.k=Math.max(0,Math.min(100,d.n.k+(x.kz>0?14:-8))); }
     if(F&&F[0]<=d.c+1){ const u=fixU(d,F[2]); git(d,u); const sg_=d.seg.length; kal(d,u,Math.max(d.c+5,F[1]),fixT(d,F[2])); if(d.seg.length>sg_){ const z=d.seg[d.seg.length-1]; z.ozel=F[2]; if(F[4]) z.demo=F[4]; } d.si++; continue; }
     const bos_=(F?F[0]:g0+86400)-d.c;
     /* sosyal: başka bir köpek dinleniyor/yiyor/içiyorsa yanına gidip sohbet eder (diğer köpek kendini 'reklam' eder) */
     const so=Math.pow(1-d.n.o/100,2)*130+r()*10+(d.hs?10:0);
     if(so>(d.k==='veri'||d.k==='fikir'?35:45)){ let en=null; for(const k2 of K){ if(k2===d.k) continue; const S2=D[k2].seg; for(let q=S2.length-1;q>=0;q--){ const x=S2[q]; if(x.t0<=d.c+20&&x.t1>d.c+90&&['ye','ic','kahve','uzan','izle','kulube','yaz','pano','arsiv','oku','satranc','yapboz','mangal','beyin','salincak'].includes(x.tip)&&x.u&&!x.ortak){ const p2=durak(x.u);
         for(const [ox,oz] of [[.75,0],[-.75,0],[0,.75],[0,-.75],[.55,.55],[-.55,.55],[.55,-.55],[-.55,-.55]]){ const px=p2[0]+ox, pz=p2[1]+oz; if(serbestNokta(px,pz,.25)){ const tah=Math.hypot(px-d.yer[0],pz-d.yer[1])*1.5/HIZ[d.k]; const sk=tah-dost[d.k+k2]*.8; if(d.c+tah<x.t1-60&&(!en||sk<en.sk)) en={k2,x,px,pz,tah,sk,yon:Math.atan2(-(p2[1]-pz),p2[0]-px)}; break; } } break; } if(x.t0<d.c) break; } }
       if(en&&en.tah<90&&(!F||d.c+en.tah+60<F[0])){ const u={id:'sohbet-'+d.k+'-'+Math.floor(d.c),tip:'sohbet',x:en.px,z:en.pz,y:0,yon:en.yon,ortak:en.k2}; git(d,u); const t1=Math.min(en.x.t1-5,F?F[0]:en.x.t1,d.c+120+r()*240); if(t1>d.c+20){ ekle(d,{t0:d.c,t1,tip:'sohbet',u,ile:en.k2,ekip:['yaz','pano','arsiv','oku'].includes(en.x.tip)}); en.x.ortak=d.k; dost[d.k+en.k2]=dost[en.k2+d.k]=Math.min(100,dost[d.k+en.k2]+4); continue; } } }
     const ad=Object.keys(SURE).map(tip=>[tip,fayda(d,d.n,tip)+r()*12]).sort((x,y)=>y[1]-x[1]).slice(0,4).map(x=>[x[0],x[1]*(.75+r()*.5)]).sort((x,y)=>y[1]-x[1]);
     let sec=null; for(const [tip] of ad){ let L=GRUP[tip]?GRUP[tip].map(KD):[{yaz:KD('masa-'+d.k),ye:KD('mama-'+d.i),kahve:KD('kahve'),kulube:KD('kulube'),oku:KD('oku'),ac:KD('buzdolabi'),tunel:KD('tunel')}[tip]];
       L=L.filter(u=>u&&!(C_.yagis&&u.oda==='bahce'&&u.tip!=='kulube')); for(let j=0;j<L.length;j++){ const u=L[(j+Math.floor(r()*L.length))%L.length]; const p=durak(u), tah=Math.hypot(p[0]-d.yer[0],p[1]-d.yer[1])*1.5/HIZ[d.k];
         const [m0,m1]=SURE[tip]||[0,0]; let sur=m0+r()*(m1-m0); const t0=d.c+tah; if(bosmu(u.id,t0-5,t0+sur+5)){ sec={u,tip,sur,tah}; break; } } if(sec) break; }
     if(!sec||bos_<sec.tah+40){ const fu=F?fixU(d,F[2]):d.ust; git(d,fu); if(F&&d.c<F[0]) kal(d,fu,F[0],fu.tip==='uyu'?'uyu':'yaz'); else if(!F) kal(d,fu,g0+86400,'uyu'); continue; }
     if(sec.tip==='tunel'){ const g=KD('tunel'); git(d,g); const Y=yolU(g.x,g.z,g.x2,g.z2); ekle(d,{t0:d.c,t1:d.c+Y.u/(HIZ[d.k]*.6),tip:'tunel',Y}); d.yer=[g.x2,g.z2]; continue; }
     if(sec.tip==='rapor') d.rap=d.c; if(sec.tip==='pano') d.pan=d.c; git(d,sec.u); kal(d,sec.u,Math.min(d.c+sec.sur,F?F[0]:d.c+sec.sur),sec.tip); }
   return {gn,out,dost,sig:C_SIG}; }
 function anlik(a,t){ const gn=Math.floor((t+3*3600)/86400); if(!GUN||GUN.gn!==gn||GUN.sig!==C_SIG){ GUN=gunHepsi(gn); K.forEach(k=>A[k].seg=0); }
   const S=GUN.out[a.k]; let i=a.seg; if(!S[i]||S[i].t0>t) i=0; while(i<S.length-1&&S[i].t1<=t) i++; a.seg=i; return S[i]; }
 const NEDEN={satranc:'satranç oynadı',yapboz:'yapboz çözdü',masaj:'masaj koltuğunda dinlendi',salincak:'salıncakta sallandı',mangal:'bahçede mangal başında toplandı',teleskop:'teleskopla gökyüzüne baktı',beyin:'fikir tahtasında beyin fırtınası yaptı',kemik:'bahçede iz sürüp kemiğini gömdü',yuruyus:'ekiple sabah yürüyüşüne çıktı',banyo:'banyo yaptı, sonra silkindi',rapor:'LOKİ\'ye rapor götürdü',pano:'toplantı panosuna bulgularını işledi',arsiv:'arşivde geçmiş verileri taradı',ye:'acıktı, mamasını yedi',ic:'susadı, su içti',kahve:'kahve yaptı',uzan:'yoruldu, dinlenmeye çekildi',kulube:'kulübesinde dinlendi',izle:'TV izledi',oyna:'top oynadı',kokla:'etrafı kokladı',gez:'bahçede gezdi',oku:'kitap okudu',ac:'buzdolabını açtı',bak:'pencereden dışarı baktı',tunel:'tünelden geçti',yaz:'masasında çalıştı',dinle:'brifingi dinledi',sun:'brifing verdi',uyu:'uyudu'};
 function gunluk(t,n){ const gn=Math.floor((t+3*3600)/86400); if(!GUN||GUN.gn!==gn||GUN.sig!==C_SIG) GUN=gunHepsi(gn); const L=[]; for(const k of K) for(const s of GUN.out[k]){ if(s.t0>t||s.tip==='yuru') continue; let m=NEDEN[s.tip]; if(s.ozel==='mama') m='ikram edilen mamayı yedi'; if(s.ozel==='odul') m='ödül maması aldı'; if(s.ozel==='sekerleme') m='öğle şekerlemesi yaptı'; if(s.ozel==='haftalik') m=s.tip==='sun'?'haftalık değerlendirme toplantısını yönetti':'haftalık değerlendirme toplantısına katıldı'; if(s.ozel==='top') m='atılan topun peşinden koştu'; if(s.ozel==='acil') m=s.tip==='sun'?'ACİL kapı toplantısı yaptı':'acil kapı toplantısına katıldı'; if(s.ozel==='demo'&&s.demo) m='demo işlemi duyurdu: '+(s.demo.c||'')+(s.demo.o==='ac'?' açıldı':' kapandı'+(s.demo.kz!=null?' ('+(s.demo.kz>0?'+':'')+s.demo.kz+' $)':'')); if(s.tip==='sohbet') m=s.ekip?(AD[s.ile]||'')+' ile masasında analizi konuştu':(AD[s.ile]||'')+' ile sohbet etti'; if(!m) continue; L.push({t:s.t0,k,m,p:perf(s.n0)}); }
   L.sort((a,b)=>b.t-a.t); const T=[]; for(const x of L){ const p=T[T.length-1]; if(p&&p.k===x.k&&p.m===x.m) continue; T.push(x); if(T.length>=n) break; } return T; }
 function ihtiyac(a,t){ const s=anlik(a,t); if(!s||!s.n0) return null; const q=Math.max(0,Math.min(1,(t-s.t0)/((s.t1-s.t0)||1))), n={}; for(const k in s.n0) n[k]=s.n0[k]+(s.n1[k]-s.n0[k])*q; n.p=perf(n); return n; }
 function yolNokta(Y,f){ const d=Y.u*Math.max(0,Math.min(1,f)); let i=1; while(i<Y.L.length-1&&Y.L[i]<d) i++; const a=Y.P[i-1], b=Y.P[i]||a, l=(Y.L[i]-Y.L[i-1])||1, q=(d-Y.L[i-1])/l; return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,Math.atan2(-(b[1]-a[1]),b[0]-a[0])]; }
 const topYer=t=>[4.5+1.7*Math.sin(t*.55)+.4*Math.sin(t*1.7),12.5+1.3*Math.sin(t*.83+1)];
 function guncelleAjan(a,t){ const s=anlik(a,t), g=a.hedef||(a.hedef=new V3()); if(!s) return; a.kov=false; a.koku=false; if(a.oz&&ozelAdim(a,t,g)) return;
   if(s!==a.sonSeg){ a.oncTip=a.sonSeg&&a.sonSeg.tip; a.gecT=a.sonSeg&&t-s.t0<4?performance.now()/1000:0; a.sonSeg=s; if(s.tip!=='yuru'&&t-s.t0<8){ let L=s.tip==='yaz'?[C_.bulgu[a.k]?'Önemli bulgu: '+C_.bulgu[a.k].slice(0,40):ISY[a.k]+'…']:SOZ[s.tip]; if(s.tip==='yaz'&&C_.arge&&Math.random()<.6) L=[argeSoz(a.k)];
       if(s.tip==='sohbet') L=sohbetSoz(); const bg=C_.bulgu[a.k];
       if(s.tip==='rapor') L=[bg&&((C_.haf||{})[a.k]||{}).g>=70?'Patron, bundan eminim: '+bg.slice(0,40):bg?'Patron, bulgu: '+bg.slice(0,46):'Patron, '+ISY[a.k].toLowerCase()+' — rapor hazır.'];
       if(s.tip==='pano') L=[bg?'Panoya işliyorum: '+bg.slice(0,40):'Panoyu güncelliyorum: '+ISY[a.k].toLowerCase()+'.'];
       if(s.tip==='arsiv'){ const hz=(C_.haf||{})[a.k]; L=hz&&hz.ders&&hz.ders.length?['Ders aldım: '+hz.ders[hz.ders.length-1].slice(0,70)]:['Arşivde benzer günleri arıyorum.','Geçmiş kayıtlarla karşılaştırıyorum.']; } if(s.ozel==='mama') L=['Mama geldi! Teşekkürler!']; if(s.ozel==='odul') L=['Ödül! Hav hav!']; if(s.ozel==='top') L=['Top atıldı! Benim!'];
       if(s.ozel==='acil') L=[a.k==='loki'?(C_.kapiDeg==='ac'?'KAPI AÇILDI! Herkes toplantıya!':'Kapı kapandı, toplanın!'):'Geliyorum patron!'];
       if(s.ozel==='demo'&&s.demo) L=[s.demo.o==='ac'?'Yeni demo işlem: '+(s.demo.c||'')+(s.demo.y==='S'?' short':' long'):(s.demo.c||'')+' kapandı'+(s.demo.kz!=null?' · '+(s.demo.kz>0?'+':'')+s.demo.kz+' $':'')];
       if(s.ozel==='top') topAt(); if(L){ a.bal=L[Math.floor(s.t0%97)%L.length]; a.balT=performance.now()+5500; SES&&SES.olay(s.tip,s.ozel); }
       ekipYaz(a.k,s,a.bal); } }
   a.n=ihtiyac(a,t)||a.n;
   a.is=s.tip; a.kul=s.u||null; a.tunel=false;
   if(s.tip==='yuru'||s.tip==='tunel'){ const [x,z,y]=yolNokta(s.Y,(t-s.t0)/(s.t1-s.t0)); g.set(x,0,z); a.yon=y; a.poz='yuru'; a.koku=!!(s.u&&s.u.tip==='kemik'); a.tunel=s.tip==='tunel'; a.yurur=true; return; }
   a.yurur=false; const u=s.u, d=durak(u);
   if(s.tip==='yuruyus'){ if(!YRY){ const W_=[[18.4,9.2],[25.2,9.1],[25.3,12.3],[21.4,12.4],[18.4,12.2],[18.4,9.2]], P=[]; for(let j=1;j<W_.length;j++){ const Y=yolU(W_[j-1][0],W_[j-1][1],W_[j][0],W_[j][1]); P.push(...(j>1?Y.P.slice(1):Y.P)); } const L=[0]; for(let j=1;j<P.length;j++) L.push(L[j-1]+Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1])); YRY={P,L,u:L[L.length-1]}; }
     const f=Math.max(0,Math.min(1,(t-s.t0)/4,(s.t1-t)/5)); let dd=(t-s.t0)*1.0-a.i*.9; dd=((dd%YRY.u)+YRY.u)%YRY.u; const [x,z,y]=yolNokta(YRY,dd/YRY.u); g.set(d[0]+(x-d[0])*f,0,d[1]+(z-d[1])*f); a.yon=y; a.poz='yuru'; a.yurur=true; a.kov=f<1; return; }
   if(s.tip==='oyna'){ const f=Math.max(0,Math.min(1,(t-s.t0)/2,(s.t1-t)/6)); const ob=a.oyB=(a.k==='avci'?TOPB:FZ[1+(a.i%3)]); let tp=ob.p; if(ob.tas===a.k){ if(!a.oyH||performance.now()>(a.oyHT||0)){ a.oyH={x:1.5+Math.random()*6,z:9.2+Math.random()*6}; a.oyHT=performance.now()+2500; } tp=a.oyH; } else if(ob.tas) tp={x:ob.p.x+.8,z:ob.p.z+.3};
     const ox=d[0]+(tp.x-d[0])*f, oz=d[1]+(tp.z-d[1])*f; g.set(ox,0,oz); a.kov=f>.05; a.poz=f<.05?'ayakta':'oyna'; a.yurur=a.kov; return; }
   if(s.tip==='gez'){ if(!s.gY){ const r=rng(a.k+'g'+Math.floor(s.t0)), W_=[d]; for(let j=0;j<4;j++) for(let q=0;q<40;q++){ const x=18+r()*9, z=9+r()*7; if(serbestNokta(x,z,.35)){ W_.push([x,z]); break; } } W_.push(d);
       const P=[]; for(let j=1;j<W_.length;j++){ const Y=yolU(W_[j-1][0],W_[j-1][1],W_[j][0],W_[j][1]); P.push(...(j>1?Y.P.slice(1):Y.P)); } const L=[0]; for(let j=1;j<P.length;j++) L.push(L[j-1]+Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1])); s.gY={P,L,u:L[L.length-1]}; }
     const f=(t-s.t0)/((s.t1-s.t0)||1); const [x,z,y]=yolNokta(s.gY,f); g.set(x,0,z); a.yon=y; a.poz='yuru'; a.yurur=true; return; }
   g.set(d[0],u.y||0,d[1]); a.yon=u.yon; a.poz=POZ[s.tip]||'ayakta'; if(s.tip==='uyu'&&t-s.t0<2.6&&t-s.t0>0){ a.yon=u.yon+(t-s.t0)/2.6*Math.PI*6; a.poz='yuru'; } if(s.tip==='sohbet'){ a.poz='ayakta'; a.ile=s.ile; } else a.ile=null; }
 /* çarpışma: yürüyen köpekler birbirinin içinden geçmez (deterministik itme, duvara/eşyaya itmez) */
 function ayir(dt){ const P=K.map(k=>A[k]); for(let i=0;i<P.length;i++) for(let j=i+1;j<P.length;j++){ const a=P[i], b=P[j]; if(a.tunel||b.tunel) continue; const ha=a.hedef, hb=b.hedef; if(Math.abs((ha.y||0)-(hb.y||0))>.3) continue;
     const dx=hb.x-ha.x, dz=hb.z-ha.z, d=Math.hypot(dx,dz), min=YAR[a.k]+YAR[b.k]+.06; if(d>=min||(!a.yurur&&!b.yurur)) continue;
     let nx=d>1e-4?dx/d:Math.cos(i+j), nz=d>1e-4?dz/d:Math.sin(i+j); const pay=(min-d);
     const wa=a.yurur?(b.yurur?.5:1):0, wb=1-wa;
     const ita=[ha.x-nx*pay*wa,ha.z-nz*pay*wa], itb=[hb.x+nx*pay*wb,hb.z+nz*pay*wb];
     if(wa&&serbestNokta(ita[0],ita[1],.2)){ ha.x=ita[0]; ha.z=ita[1]; } if(wb&&serbestNokta(itb[0],itb[1],.2)){ hb.x=itb[0]; hb.z=itb[1]; } } }
 const kullan=id=>K.some(k=>{ const a=A[k]; return a.kul&&a.kul.id===id&&a.is!=='yuru'; });
 const L_=(a,b,t)=>a+(b-a)*t;
 function pozla(a,dt,t){ const m=a.m, s=m.s, f=a.faz, b=m.bacak, P=a.poz, k_=1-Math.exp(-dt*9), N=a.n||{e:70,k:70}, ke=N.k/100, en=N.e/100; let gy=0, eg=0, bz=0, bx=0, ks=Math.sin(t*(3+7*ke)+f)*(.15+.55*ke), kl=0;
   if(P==='yuru'||P==='oyna'){ const w=Math.sin(t*(P==='oyna'?15:8+4*en)+f); b[0].rotation.z=b[3].rotation.z=w*.6; b[1].rotation.z=b[2].rotation.z=-w*.6; gy=Math.abs(w)*.02*s; ks=Math.sin(t*13+f)*.7; kl=w*.15; if(a.tunel) gy-=.08*s; }
   else for(const x of b) x.rotation.z=L_(x.rotation.z,0,k_);
   if(P==='otur'){ eg=.5; b[2].rotation.z=b[3].rotation.z=1.15; b[0].rotation.z=b[1].rotation.z=-.45; gy=-.06*s; bz=-.3; bx=a.is==='yaz'?Math.sin(t*.8+f)*.15:a.is==='dinle'?Math.sin(t*.4+f)*.08:0; }
   if(P==='egil'){ eg=-.12; bz=.85; ks=Math.sin(t*9+f)*.8; }
   if(P==='yat'||P==='uyu'){ gy=-.21*s; for(let i=0;i<4;i++) b[i].rotation.z=i<2?1.45:1.25; bz=P==='uyu'?.45:a.is==='izle'?-.15:.05; ks=P==='uyu'?0:Math.sin(t*3+f)*.3; }
   if(P==='ayakta'&&(a.is==='oku'||a.is==='ac'||a.is==='bak'||a.is==='kahve')){ bz=-.25; }
   if(P==='ayakta'&&a.is==='sun'){ bx=Math.sin(t*1.2)*.25; ks=Math.sin(t*5)*.6; }
   if((P==='ayakta'||P==='otur'||P==='yuru')&&en<.28) bz+=.22; if(ke<.3) kl-=.35;   /* yorgunsa başı düşer, keyifsizse kulaklar iner */
   let esn=0; { const tn=performance.now()/1000, gec=tn-(a.gecT||0);
     if(a.oncTip==='uyu'&&gec<2.2&&!a.oz){ eg=-.32; b[0].rotation.z=b[1].rotation.z=1.0; b[2].rotation.z=b[3].rotation.z=-.3; bz=-.4; gy=-.04*s; esn=1; }
     if(a.oncTip==='banyo'&&gec<1.8) m.gv.rotation.x=Math.sin(t*45)*.35*(1-gec/1.8); else m.gv.rotation.x=L_(m.gv.rotation.x,0,k_);
     if(P==='kaz'){ eg=-.18; bz=.75; b[0].rotation.z=Math.sin(t*26)*.9+.5; b[1].rotation.z=Math.sin(t*26+Math.PI)*.9+.5; ks=Math.sin(t*10)*.6; }
     if(a.koku&&P==='yuru') bz=.55;
     const hz=Math.floor(t/11+f*7), fz=(t+f*7)%11; if((P==='ayakta'||P==='otur')&&a.is!=='sun'){ if(hz%6===0&&fz<1.4){ bz=-.55; esn=1; } else if(hz%6===1&&P==='ayakta'&&fz<1.6){ b[2].rotation.z=Math.sin(t*32)*.45+.9; bx=.35; } } }
   m.gv.scale.y=P==='uyu'?1+Math.sin(t*1.6+f)*.035:1;
   m.ag.visible=esn||P==='kaz'||P==='yuru'||P==='oyna'||a.is==='sun'||(P==='ayakta'&&Math.sin(t*.5+f)>.6);
   m.gv.position.y=L_(m.gv.position.y,gy,k_); m.gv.rotation.z=L_(m.gv.rotation.z,eg,k_);
   m.bas.rotation.z=L_(m.bas.rotation.z,-bz,k_); m.bas.rotation.x=L_(m.bas.rotation.x,bx,k_); m.kuy.rotation.x=ks; m.kuy.visible=P!=='otur'; for(const q of m.kul) q.rotation.x=kl;
   let dy=a.yon-m.g.rotation.y; while(dy>Math.PI) dy-=Math.PI*2; while(dy<-Math.PI) dy+=Math.PI*2; m.g.rotation.y+=dy*Math.min(1,dt*10); }
 { const t0=Date.now()/1000; K.forEach(k=>{ const a=A[k]; guncelleAjan(a,t0); a.m.g.position.copy(a.hedef); a.konum=1; a.m.g.rotation.y=a.yon; }); }
 /* ---------- kamera ---------- */
 let takip=null;
 function odaSec(id){ takip=null; const o=ODA[id]; if(o){ camHedef.c.set((o.x0+o.x1)/2,0,(o.z0+o.z1)/2+.3); camHedef.z=Math.max(o.x1-o.x0,o.z1-o.z0)*.9; } else { camHedef.c.set(14,0,8.5); camHedef.z=24; } }
 odaSec(opt.oda||'ofis'); camAn.c.copy(camHedef.c); camAn.z=camHedef.z;
 function camGuncelle(r){ const asp=r.width/(r.height||1); let w=camAn.z, h=w/asp; if(h<camAn.z*.62){ h=camAn.z*.62; w=h*asp; } cam.left=-w/2; cam.right=w/2; cam.top=h/2; cam.bottom=-h/2; cam.updateProjectionMatrix();
   const c=camAn.c, u=30; cam.position.set(c.x+Math.sin(aci)*u,u*.9,c.z+Math.cos(aci)*u); cam.lookAt(c.x,0,c.z); }
 const el=ren.domElement, P=new Map(); let sur=null, pinch=null;
 function kaydir(dx,dy){ const r=el.getBoundingClientRect(), pw=(cam.right-cam.left)/r.width; takip=null; const sa=Math.sin(aci), ca=Math.cos(aci);
   const sx=-dx*pw, sy=dy*pw*1.4; camHedef.c.x+=ca*sx+(-sa)*sy; camHedef.c.z+=(-sa)*sx+(-ca)*sy; camHedef.c.x=Math.max(-2,Math.min(30,camHedef.c.x)); camHedef.c.z=Math.max(-2,Math.min(19,camHedef.c.z)); camAn.c.copy(camHedef.c); }
 function yakin(f){ takip=null; camHedef.z=Math.max(3,Math.min(30,camHedef.z*f)); camAn.z=camHedef.z; }
 el.addEventListener('pointerdown',e=>{ el.setPointerCapture(e.pointerId); P.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(P.size===1) sur={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,b:e.button,sh:e.shiftKey,top:0};
   if(P.size===2){ const [a,b]=[...P.values()]; pinch={d:Math.hypot(a.x-b.x,a.y-b.y),an:Math.atan2(b.y-a.y,b.x-a.x),z:camHedef.z,aci}; if(sur) sur.top=99; } });
 el.addEventListener('pointermove',e=>{ if(!P.has(e.pointerId)) return; P.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(P.size===2&&pinch){ const [a,b]=[...P.values()]; const d=Math.hypot(a.x-b.x,a.y-b.y), an=Math.atan2(b.y-a.y,b.x-a.x); camHedef.z=Math.max(3,Math.min(30,pinch.z*pinch.d/d)); camAn.z=camHedef.z; aci=pinch.aci-(an-pinch.an); takip=null; return; }
   if(!sur) return; const dx=e.clientX-sur.lx, dy=e.clientY-sur.ly; sur.lx=e.clientX; sur.ly=e.clientY; sur.top+=Math.abs(dx)+Math.abs(dy);
   if(sur.b===2||sur.sh) aci-=dx*.008; else kaydir(dx,dy); });
 const birak=e=>{ const vardi=P.has(e.pointerId); P.delete(e.pointerId); if(P.size<2) pinch=null; if(!vardi||!sur) return; if(P.size===0){ const kis=sur.top<8; sur=null; if(kis&&e.type==='pointerup') tikla(e); } };
 el.addEventListener('pointerup',birak); el.addEventListener('pointercancel',birak); el.addEventListener('contextmenu',e=>e.preventDefault());
 el.addEventListener('wheel',e=>{ e.preventDefault(); if(e.ctrlKey) yakin(Math.exp(e.deltaY*.01)); else if(e.shiftKey) aci-=e.deltaY*.003; else yakin(Math.exp(e.deltaY*.0015)); },{passive:false});
 const ray=new T.Raycaster();
 function tikla(e){ const r=el.getBoundingClientRect(), p=new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1); ray.setFromCamera(p,cam);
   let en=null, ed=1e9; K.forEach(k=>{ const h=ray.intersectObject(A[k].m.g,true); if(h.length&&h[0].distance<ed){ ed=h[0].distance; en=k; } });
   if(!en){ ed=46; K.forEach(k=>{ const v=A[k].m.g.position.clone(); v.y=.4; v.project(cam); const d=Math.hypot((v.x-p.x)*r.width,(v.y-p.y)*r.height)/2; if(d<ed){ ed=d; en=k; } }); }
   if(!en&&panoMesh&&ray.intersectObject(panoMesh).length){ if(opt.pano) opt.pano(panoVeri); return; }
   if(!en&&opt.bilgi){ const L=KL.concat(Object.keys(ekranlar).map(k=>({ne:'ekran',k,m:ekranlar[k].m}))).filter(x=>x.m); let hit=null, hd=1e9; for(const x of L){ const h=ray.intersectObject(x.m,true); if(h.length&&h[0].distance<hd){ hd=h[0].distance; hit=x; } } if(hit){ opt.bilgi(bilgiMetin(hit)); return; } }
   if(opt.secildi) opt.secildi(en); }
 /* ---------- döngü ---------- */
 /* ---------- SİSTEMİN BEDENİ + BÜYÜYEN OFİS + ZİYARETÇİLER ---------- */
 const svl=x=>1+Math.floor(Math.sqrt((x||0)/40));
 /* 28.11 · 🔬 Ar-Ge (1. öncelik demo): masada çalışırken kendi Ar-Ge rolünü söyler */
 function argeSoz(k){ const A=C_.arge||{}, L=A.L||[], ad=L.find(x=>x.karar==='aday'), sy=A.say||{}; const R={fikir:ad?'Yeni strateji önerim aday oldu: '+ad.baslik.slice(0,50):'Yeni demo stratejileri düşünüyorum — bu gece '+((A.son||{}).n||'')+' deney.',veri:'Ar-Ge testlerini ölçüyorum: '+(sy.aday||0)+' aday, '+(sy.red||0)+' red.',avci:'Deneylerde şans avındayım — kâr birkaç işleme mi dayanıyor?',den:'Aşırı uyum bekçisiyim: her yıl daha iyi mi?',loki:ad?'Ar-Ge adayı var, Türker\'e sunacağım.':'Demo stratejilerini geliştirmek 1. önceliğimiz.'}; return A.calisiyor&&k!=='loki'?'🔬 Ar-Ge turu sürüyor…':(R[k]||'Ar-Ge'); }
 function sohbetSoz(){ const L=[], v=VERI||{}, d=(C_.demo||[]).filter(x=>x.o==='kapat').slice(-1)[0];
   if(d) L.push(`${d.c} işlemi ${d.kz>0?'+':''}${d.kz} $ ile kapandı, duydun mu?`);
   L.push(C_.kapiAcik?'Kapı açık, piyasa nefes alıyor.':'Kapı hâlâ kapalı, sabırlı olacağız.');
   if(C_.fg!=null) L.push(`Piyasa duygusu ${Math.round(C_.fg)}, ${C_.fg<30?'herkes korkuyor':C_.fg>70?'herkes çok iyimser':'ortalarda'}.`);
   const b=Object.values(C_.bulgu)[0]; if(b) L.push('Masadaki bulguya bakmamız lazım: '+b.slice(0,40));
   if(C_.hava) L.push(`Dışarısı ${C_.hava.t}°C, ${({acik:'güzel bir gün',bulut:'bulutlu',yagmur:'yağmur yağıyor',kar:'kar yağıyor',sis:'sisli'})[C_.hava.tur]||''}.`);
   return L.length?L:SOZ.sohbet; }
 /* piyasa kapısı = ofisin ön kapısı (sol duvar) */
 const kapiG=new T.Group(); kapiG.position.set(.12,0,3.6); dun.add(kapiG); kutu(kapiG,.08,2.1,1,'#7a5233',0,0,.5,{r:.02}); kure(kapiG,.04,'#d9c27a',.06,1,.88,null,{m:{metalness:.8,roughness:.3}});
 kutu(dun,.1,.08,1.15,'#5a3d27',.08,2.1,4.1,{gs:0});
 const kapiLam=new T.Mesh(new T.SphereGeometry(.09,12,10),new T.MeshStandardMaterial({color:'#444',emissive:'#000'})); kapiLam.position.set(.15,2.35,4.1); dun.add(kapiLam);
 { const kt=doku(256,64,(g,w,h)=>{ g.fillStyle='#1b1d26'; g.fillRect(0,0,w,h); g.fillStyle='#e8eefc'; g.font='800 26px system-ui'; g.textAlign='center'; g.fillText('PİYASA KAPISI',w/2,42); }); levha(dun,.9,.22,.08,2.65,4.1,Math.PI/2,kt); }
 KL.push({ne:'kapi',m:kapiG});
 /* alarm lambası (kritik bulgu) */
 const alarm=new T.Mesh(new T.CylinderGeometry(.1,.12,.14,16),new T.MeshStandardMaterial({color:'#5a1c1c',emissive:'#000'})); alarm.position.set(6.2,2.35,.12); dun.add(alarm); const alarmIs=new T.PointLight('#ff3030',0,5); alarmIs.position.set(6.2,2.2,.5); sc.add(alarmIs); KL.push({ne:'alarm',m:alarm});
 /* elektrik kesintisi şeridi */
 const elk=document.createElement('div'); elk.style.cssText='position:absolute;left:50%;top:10px;transform:translateX(-50%);background:rgba(20,10,10,.85);color:#ffd27a;font:700 12px system-ui;padding:6px 12px;border-radius:99px;display:none;z-index:2'; katman.appendChild(elk);
 /* büyüyen ofis: kasa eşikleri · mevsim süsleri · haftanın çalışanı kupası */
 const EK={}; let kupaM=null;
 function dunyaGuncelle(){ const ks=C_.kasa||0, ay=new Date(Date.now()+3*3600e3).getUTCMonth()+1;
   if(ks>=500&&!EK.akv){ const g=EK.akv=new T.Group(); g.position.set(18.3,0,6.9); dun.add(g); kutu(g,.5,.7,.9,'#3a2a1e',0,0,0); const cam_=new T.Mesh(new T.BoxGeometry(.48,.45,.88),new T.MeshStandardMaterial({color:'#6fc3ea',transparent:true,opacity:.45,roughness:.05})); cam_.position.y=.95; g.add(cam_); g.balik=[0,1,2].map(i=>{ const b=new T.Mesh(new T.SphereGeometry(.035,8,6),M(['#ff8a3d','#ffd34d','#ff5fa2'][i])); b.scale.set(1.6,1,.6); g.add(b); return b; }); engelle(18,6.4,18.6,7.4); YC.clear(); GUN=null; KL.push({ne:'akv',m:g}); }
   if(ks>=1500&&!EK.hamak){ const g=EK.hamak=new T.Group(); dun.add(g); sil(g,.07,1.4,'#7a5233',21.2,0,9.4); sil(g,.07,1.4,'#7a5233',23.4,0,9.4); engelle(21,9.2,23.6,9.6); YC.clear(); GUN=null; const h=new T.Mesh(new T.CylinderGeometry(.35,.35,2.1,16,1,true,Math.PI,Math.PI),M('#e0465a',{side:T.DoubleSide})); h.rotation.z=Math.PI/2; h.position.set(22.3,.75,9.4); h.castShadow=true; g.add(h); KL.push({ne:'hamak',m:g}); }
   if(ks>=3000&&!EK.altin){ EK.altin=1; KL.filter(x=>x.ne==='kahve').forEach(x=>x.m.material=M('#d4af37',{metalness:.8,roughness:.25})); }
   if((ay===12||ay===1)&&!EK.cam){ const g=EK.cam=new T.Group(); g.position.set(11.8,0,7.1); dun.add(g); sil(g,.06,.3,'#7a5233',0,0,0); for(let i=0;i<3;i++){ const c=new T.Mesh(new T.ConeGeometry(.5-i*.13,.6,10),M('#2e7d4f')); c.position.y=.55+i*.38; c.castShadow=true; g.add(c); } g.isik=[...Array(10)].map((_,i)=>{ const m=new T.Mesh(new T.SphereGeometry(.035,8,6),new T.MeshBasicMaterial({color:['#ff5a5a','#ffd34d','#5ab4ff'][i%3]})); const a=i*2.1, y=.5+i*.11, r=.42-i*.035; m.position.set(Math.cos(a)*r,y,Math.sin(a)*r); g.add(m); return m; }); const y_=new T.Mesh(new T.OctahedronGeometry?new T.SphereGeometry(.07,8,6):new T.SphereGeometry(.07,8,6),new T.MeshBasicMaterial({color:'#ffd34d'})); y_.position.y=1.75; g.add(y_); engelle(11.3,6.6,12.3,7.6); YC.clear(); GUN=null; }
   if((ay===12||ay<=2)&&!EK.kardan){ const g=EK.kardan=new T.Group(); g.position.set(25.2,0,15.4); dun.add(g); kure(g,.32,'#ffffff',0,.3,0); kure(g,.23,'#ffffff',0,.78,0); kure(g,.16,'#ffffff',0,1.12,0); const bn=new T.Mesh(new T.ConeGeometry(.04,.18,8),M('#ff8a3d')); bn.rotation.z=-Math.PI/2; bn.position.set(.22,1.12,0); g.add(bn); kure(g,.025,'#111',.13,1.17,.06); kure(g,.025,'#111',.13,1.17,-.06); sil(g,.17,.04,'#c0392b',0,.96,0); engelle(24.8,15,25.6,15.8); YC.clear(); GUN=null; }
   if(ks>=5000&&!EK.havuz){ const g=EK.havuz=new T.Group(); g.position.set(26.8,0,14.6); dun.add(g); kutu(g,1.4,.16,1.9,'#d9d2c4',0,0,0,{gs:0}); const su=new T.Mesh(new T.BoxGeometry(1.2,.02,1.7),new T.MeshStandardMaterial({color:'#3fb6e6',transparent:true,opacity:.8,roughness:.1})); su.position.y=.17; g.add(su); g.su=su; engelle(26.1,13.65,27.5,15.55); YC.clear(); GUN=null; KL.push({ne:'havuz',m:g}); }
   if(ks>=10000&&!EK.lab){ const g=EK.lab=new T.Group(); g.position.set(18,0,9.15); dun.add(g); kutu(g,1.3,.06,1.2,'#c8ccd2',0,0,0,{gs:0}); const cm=new T.Mesh(new T.BoxGeometry(1.25,1.1,1.15),new T.MeshStandardMaterial({color:'#bfe6ff',transparent:true,opacity:.28,roughness:.05})); cm.position.y=.62; g.add(cm); kutu(g,1.32,.05,1.22,'#5a6470',0,1.17,0,{gs:0}); kutu(g,.6,.4,.05,'#111',0,.45,-.45); const e=new T.Mesh(new T.PlaneGeometry(.55,.34),new T.MeshBasicMaterial({color:'#18c08a'})); e.position.set(0,.65,-.42); g.add(e); const lt=doku(256,48,(q,w,h)=>{ q.fillStyle='#1b1d26'; q.fillRect(0,0,w,h); q.fillStyle='#7ff0c8'; q.font='800 26px system-ui'; q.textAlign='center'; q.fillText('AR-GE LAB',w/2,34); }); levha(g,.8,.15,0,1.32,.62,0,lt); engelle(17.3,8.5,18.7,9.8); YC.clear(); GUN=null; KL.push({ne:'lab',m:g}); }
   /* 04.12 · 🏛 şeref duvarı (toplantı odası arka duvarı, pencere ile kapı arası) */
   { const SR=(C_.seref||[]).slice(0,8), sg=SR.map(x=>x.h+x.k).join('|'); if(EK.srSig!==sg){ EK.srSig=sg; (EK.sr||[]).forEach(m=>m.parent&&m.parent.remove(m)); EK.sr=[]; SR.forEach((x,i)=>{ const px=16.95+(i%4)*.44, py=i<4?2.0:1.5; const f=kutu(dun,.38,.46,.03,'#d4af37',px,py-.23,.03,{gs:0,m:{metalness:.6,roughness:.35}}); const l=levha(dun,.32,.4,px,py,.05,0,FOTO(x.k,'H'+String(x.h).slice(-2))); EK.sr.push(f,l); KL.push({ne:'seref',m:l,x}); }); } }
   /* 04.12 · 🎁 LOKİ'nin verdiği ödüller masalarda */
   const OD=C_.odul||{}; EK.od=EK.od||{};
   Object.keys(OD).forEach(k=>{ const m=KUL.find(u=>u.id==='masa-'+k); if(!m) return; (OD[k]||[]).forEach((o,i)=>{ const id=k+'|'+o.e; if(EK.od[id]) return; const g=new T.Group(); dun.add(g); EK.od[id]=g; const x=m.x, z=m.z;
     if(o.e==='bitki'){ g.position.set(x+.55,.77,z-.95); sil(g,.06,.12,'#b5673b',0,0,0); kure(g,.1,'#3c9a5f',0,.2,0); kure(g,.07,'#4fb874',.05,.28,.03); }
     else if(o.e==='lamba'){ g.position.set(x+.35,.77,z-1.05); sil(g,.05,.02,'#333',0,0,0); sil(g,.012,.28,'#333',0,.02,0); const b=new T.Mesh(new T.ConeGeometry(.08,.1,12,1,true),M('#f1c40f',{side:T.DoubleSide})); b.position.y=.32; g.add(b); const l=new T.PointLight('#ffd27a',.35,1.6); l.position.y=.28; g.add(l); }
     else if(o.e==='monitor2'){ g.position.set(x-.35,.77,z-1.05); kutu(g,.05,.12,.05,'#222',0,0,0); kutu(g,.42,.26,.03,'#111',0,.12,0); const e=new T.Mesh(new T.PlaneGeometry(.38,.22),new T.MeshBasicMaterial({color:'#2a6f9e'})); e.position.set(0,.25,.017); g.add(e); }
     else if(o.e==='kitap'){ g.position.set(x+.9,0,z-1.2); kutu(g,.5,.9,.25,'#6b4423',0,0,0); ['#c0392b','#2980b9','#27ae60','#f39c12','#8e44ad'].forEach((c,j)=>kutu(g,.07,.22,.18,c,-.17+j*.085,.62,0,{gs:0})); }
     else if(o.e==='koltuk'){ g.position.set(x,.0,z-.45); kutu(g,.5,.08,.04,'#5a3218',0,.95,.2,{gs:0}); }
     else if(o.e==='isimlik'){ g.position.set(x,.77,z-.7); kutu(g,.3,.07,.03,'#d4af37',0,0,0,{m:{metalness:.85,roughness:.25}}); }
     KL.push({ne:'odul',m:g,o,k}); }); });
   const he=C_.hafta_en; if(kupaM&&kupaM.k!==he){ kupaM.parent.remove(kupaM); kupaM=null; }
   if(he&&!kupaM){ const m=KUL.find(u=>u.id==='masa-'+he); if(m&&he!=='loki'){ const g=new T.Group(); g.position.set(m.x-.5,.77,m.z-.95); dun.add(g); sil(g,.025,.06,'#d4af37',0,0,0,{m:{metalness:.85,roughness:.25}}); sil(g,.012,.07,'#d4af37',0,.06,0,{m:{metalness:.85,roughness:.25}}); sil(g,.06,.09,'#d4af37',0,.13,0,{r2:.03,m:{metalness:.85,roughness:.25}}); g.k=he; kupaM=g; KL.push({ne:'kupa',m:g}); } }
   K.forEach(k=>{ const b=A[k]&&A[k].et.querySelector('b'); if(b) b.textContent=AD[k]+(k!=='loki'&&C_.xp[k]?' · Sv'+svl(C_.xp[k]):'')+(he===k?' 🏆':''); }); }
 /* ziyaretçiler: sen ve HQ'da çevrimiçi olanlar ofise gelir */
 const ZY={}; const TEN=['#f1c9a5','#e0ac80','#c98e64'], GOM=['#3b6fd6','#27ae60','#8e44ad','#e67e22'];
 function insan(ad,i){ const g=new T.Group(), r_=rng('z'+ad); const gm=M(GOM[Math.floor(r_()*4)]), tn=M(TEN[Math.floor(r_()*3)]);
   for(const z of [-.08,.08]){ const b=new T.Mesh(new T.CapsuleGeometry(.055,.42,4,8),M('#2b2f3a')); b.position.set(0,.27,z); b.castShadow=true; g.add(b); }
   const gv=new T.Mesh(new T.CapsuleGeometry(.16,.36,6,12),gm); gv.position.y=.86; gv.castShadow=true; g.add(gv);
   for(const z of [-.21,.21]){ const k=new T.Mesh(new T.CapsuleGeometry(.045,.34,4,8),gm); k.position.set(0,.88,z); k.castShadow=true; g.add(k); }
   const bs=new T.Mesh(new T.SphereGeometry(.13,16,12),tn); bs.position.y=1.32; bs.castShadow=true; g.add(bs); const sc_=new T.Mesh(new T.SphereGeometry(.135,16,12,0,Math.PI*2,0,1.3),M('#3a2a1e')); sc_.position.y=1.34; g.add(sc_);
   const et=document.createElement('div'); et.className='o3-et o3-zy'; et.innerHTML=`<i style="display:none"></i><b>${ad}</b>`; katman.appendChild(et); g.et=et; return g; }
 function ziyaret(L){ L=[]; const ad=new Set((L||[]).map(x=>x.ad)); for(const k in ZY) if(!ad.has(k)){ dun.remove(ZY[k]); ZY[k].et.remove(); delete ZY[k]; }
   (L||[]).forEach((x,i)=>{ if(ZY[x.ad]) return; const g=insan(x.ad,i); g.position.set(.85+Math.floor(i/2)*.6,0,4.35+(i%2)*.75); g.rotation.y=0; dun.add(g); ZY[x.ad]=g; nobet('Hav! '+x.ad+' geldi!'); const lk=A.loki; if(lk){ lk.bal='Hoş geldin '+x.ad+'!'; lk.balT=performance.now()+6000; } K.forEach(k=>{ if(k!=='loki'&&Math.random()<.5){ A[k].bal='Hav! 🐾'; A[k].balT=performance.now()+3000; } }); }); }
 function sistemCiz(t,now){ const ac=C_.kapiAcik; kapiG.rotation.y=L_(kapiG.rotation.y,ac?1.15:0,.04); kapiLam.material.color.set(ac?'#18c08a':'#e2524a'); kapiLam.material.emissive.set(ac?'#0a6':'#a00');
   const al=(C_.alarm||[]).length>0, bl=al&&Math.sin(t*6)>0; alarm.material.emissive.set(bl?'#ff2020':'#000'); alarmIs.intensity=bl?4:0;
   /* 28.11 · 'elektrik kesik' artık HCCORTEX'in nabzından (bekçi → Worker /cx/durum, 30 dk'da bir): HQ verisi yalnız yeni taramada (4 saatte bir) gönderildiği için veri yaşı yanlış alarm veriyordu */
   const hd=(VERI||{}).hcd, simd=Date.now()/1000; let kes=false, ne='';
   if(hd&&hd.ts){ const y=simd-hd.ts/(hd.ts>1e12?1000:1); if(!hd.hc){ kes=true; ne='HCCORTEX kapalı'; } else if(y>80*60){ kes=true; ne='Mac '+Math.round(y/60)+' dk\'dır haber vermiyor'; } }
   else if(C_.vts&&simd-C_.vts>5*3600){ kes=true; ne='HQ verisi '+Math.round((simd-C_.vts)/60)+' dk\'dır yenilenmedi'; }
   elk.style.display=kes?'':'none'; if(kes) elk.textContent='⚡ Elektrik kesik — '+ne;
   if(EK.akv) EK.akv.balik.forEach((b,i)=>{ const a=t*(.4+i*.15)+i*2; b.position.set(Math.sin(a)*.17,.85+i*.09+Math.sin(t+i)*.03,Math.cos(a*1.3)*.35); b.rotation.y=-a; });
   if(EK.cam) EK.cam.isik.forEach((m,i)=>{ m.visible=Math.sin(t*3+i)>-.3; });
   for(const k in ZY){ const g=ZY[k], v=g.position.clone(); v.y=1.6; v.project(cam); const r=kap.getBoundingClientRect(); g.et.style.transform=`translate(${((v.x+1)/2*r.width).toFixed(1)}px,${((1-v.y)/2*r.height).toFixed(1)}px) translate(-50%,-100%)`; g.rotation.y=Math.atan2(-(A.loki.m.g.position.z-g.position.z),A.loki.m.g.position.x-g.position.x)*.2; }
   return kes; }
 const BATIM=new Color('#ffb27a'), GUNR_=new Color('#fff1dc'); let penMod='';
 const YG=new T.InstancedMesh(new T.BoxGeometry(.015,.28,.015),new T.MeshBasicMaterial({color:'#cfe6ff',transparent:true,opacity:.6}),160); YG.visible=false; sc.add(YG);
 const KR=new T.InstancedMesh(new T.SphereGeometry(.04,6,4),new T.MeshBasicMaterial({color:'#ffffff'}),160); KR.visible=false; sc.add(KR);
 const YP=[...Array(160)].map((_,i)=>[17.2+((i*7.31)%10.6),((i*3.7)%4),8.2+((i*5.13)%8.6)]); const MT=new T.Matrix4();
 function yagisCiz(dt,t){ const tr=C_.hava&&C_.hava.tur; YG.visible=tr==='yagmur'; KR.visible=tr==='kar'; const M_=tr==='yagmur'?YG:tr==='kar'?KR:null; if(!M_) return; const v=tr==='yagmur'?7:.9;
   YP.forEach((p,i)=>{ p[1]-=v*dt; if(p[1]<0) p[1]+=4; const x=p[0]+(tr==='kar'?Math.sin(t+i)*.2:0); MT.makeTranslation(x,p[1],p[2]); M_.setMatrixAt(i,MT); }); M_.instanceMatrix.needsUpdate=true; }
 /* ses: tarayıcıda üretilir (dosya yok) — varsayılan KAPALI */
 var SES={ac:null,on:false,ortam:null,
   bas(){ if(this.ac) return; const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; const a=this.ac=new AC(), n=a.createBuffer(1,a.sampleRate*2,a.sampleRate), d=n.getChannelData(0); let l=0; for(let i=0;i<d.length;i++){ l=(l+.02*(Math.random()*2-1))/1.02; d[i]=l*3; }
     const s_=a.createBufferSource(); s_.buffer=n; s_.loop=true; const f=a.createBiquadFilter(); f.type='lowpass'; f.frequency.value=420; const g=a.createGain(); g.gain.value=0; s_.connect(f).connect(g).connect(a.destination); s_.start(); this.ortam=g; },
   ayar(on){ this.on=!!on; if(on){ this.bas(); if(this.ac&&this.ac.state==='suspended') this.ac.resume(); } if(this.ortam) this.ortam.gain.setTargetAtTime(on?.05:0,this.ac.currentTime,.4); },
   ton(f0,f1,sur,tip,vol){ if(!this.on||!this.ac) return; const a=this.ac, o=a.createOscillator(), g=a.createGain(); o.type=tip||'sine'; o.frequency.setValueAtTime(f0,a.currentTime); o.frequency.exponentialRampToValueAtTime(f1,a.currentTime+sur); g.gain.setValueAtTime(vol||.08,a.currentTime); g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+sur); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime+sur+.05); },
   hav(){ this.ton(520,260,.12,'sawtooth',.05); setTimeout(()=>this.ton(560,280,.1,'sawtooth',.045),170); },
   olay(tip,oz){ if(!this.on) return; if(tip==='ye') this.ton(1800,1500,.18,'triangle',.05); else if(tip==='oyna'||oz==='top'||oz==='acil'||tip==='sohbet') this.hav(); else if(tip==='kahve') this.ton(300,120,.6,'sine',.03); else if(tip==='ac') this.ton(900,700,.08,'square',.02); } };
 let son=performance.now(), cal=true, sT=0, eT=0, secili=null; const geceR=new Color('#0c0e1a'), gunR=new Color('#1a1d2b');
 /* 27.11 · FİZİK MOTORU (kendi, hafif): yerçekimi, zıplama, yuvarlanma sürtünmesi, eşya/duvar çarpışması (daire↔kutu, masa üstüne düşme),
    köpekler kinematik cisim: topa çarpınca iter, oynarken tekmeler. Alt adım 8 ms. */
 function itAABB(p,r,L){ for(const c of L){ const qx=Math.max(c.x0,Math.min(p.x,c.x1)), qz=Math.max(c.z0,Math.min(p.z,c.z1)); let dx=p.x-qx, dz=p.z-qz; const d=Math.hypot(dx,dz);
     if(d>=r) continue; if(d<1e-5){ const Q=[p.x-c.x0,c.x1-p.x,p.z-c.z0,c.z1-p.z], i=Q.indexOf(Math.min(...Q)); p.x+=[-1,1,0,0][i]*(Q[i]+r); p.z+=[0,0,-1,1][i]*(Q[i]+r); } else { p.x+=dx/d*(r-d); p.z+=dz/d*(r-d); } } }
 function topAt(){ const a=Math.random()*Math.PI*2, h=3+Math.random()*2.5; TOPB.v.set(Math.cos(a)*h,3.2+Math.random()*1.5,Math.sin(a)*h); }
 function fizikTek(b,dt){ const n=Math.max(1,Math.ceil(dt/.008)), h=dt/n;
   for(let st=0;st<n;st++){ b.v.y-=9.8*h; b.p.addScaledVector(b.v,h);
     if(b.p.y<b.r){ b.p.y=b.r; if(b.v.y<-.5){ b.v.y=-b.v.y*b.e; if(SES&&SES.tik&&-b.v.y>1.2) SES.tik(); } else b.v.y=0; }
     const yer=b.p.y<=b.r+.002, f=Math.exp(-h*(yer?1.4:.05)); b.v.x*=f; b.v.z*=f;
     for(const L of [COL,COLT]) for(const c of L){ const qx=Math.max(c.x0,Math.min(b.p.x,c.x1)), qz=Math.max(c.z0,Math.min(b.p.z,c.z1)); let dx=b.p.x-qx, dz=b.p.z-qz, d=Math.hypot(dx,dz);
       if(b.p.y-b.r>=c.h) continue;
       if(d<1e-5&&b.p.y-b.r>c.h-.12&&b.v.y<=0){ b.p.y=c.h+b.r; b.v.y=-b.v.y*b.e*.7; continue; }   /* masa/kanepe üstüne düştü */
       if(d>=b.r) continue; if(d<1e-5){ const Q=[b.p.x-c.x0,c.x1-b.p.x,b.p.z-c.z0,c.z1-b.p.z], i=Q.indexOf(Math.min(...Q)); dx=[-1,1,0,0][i]; dz=[0,0,-1,1][i]; b.p.x+=dx*(Q[i]+b.r); b.p.z+=dz*(Q[i]+b.r); }
       else { dx/=d; dz/=d; b.p.x+=dx*(b.r-d); b.p.z+=dz*(b.r-d); }
       const vn=b.v.x*dx+b.v.z*dz; if(vn<0){ b.v.x-=(1+b.e)*vn*dx; b.v.z-=(1+b.e)*vn*dz; } } }
   for(const k of K){ const a=A[k], p=a.m.g.position; if(a.tunel||b.p.y>.7||p.y>.3) continue; const rr=YAR[k]+b.r, dx=b.p.x-p.x, dz=b.p.z-p.z, d=Math.hypot(dx,dz); if(d>=rr) continue;
     const nx=d>1e-4?dx/d:1, nz=d>1e-4?dz/d:0; b.p.x=p.x+nx*rr; b.p.z=p.z+nz*rr; const av=a.hiz||{x:0,z:0}, vn=(b.v.x-av.x)*nx+(b.v.z-av.z)*nz;
     if(vn<0){ b.v.x-=1.7*vn*nx; b.v.z-=1.7*vn*nz; }
     if(a.poz==='oyna'&&a.oyB===b&&b.tip!=='top'&&!b.tas&&Math.random()<.05){ b.tas=k; b.tasBit=performance.now()/1000+3+Math.random()*3; a.oyHT=0; }
     if(a.poz==='oyna'&&b.tip==='top'&&Math.hypot(b.v.x,b.v.z)<1.2){ const an=Math.atan2(nz,nx)+(Math.random()-.5)*1.6, hz=2.5+Math.random()*2.5; b.v.set(Math.cos(an)*hz,1+Math.random()*1.8,Math.sin(an)*hz); } }
   b.m.position.copy(b.p); b.m.rotation.z-=b.v.x*dt/b.r; b.m.rotation.x+=b.v.z*dt/b.r; }
 function sandalyeCiz(dt){ const q=1-Math.exp(-dt*6); for(const id in SAND){ const S=SAND[id], u=K.some(k=>{ const a=A[k]; if(!a.kul||a.kul.id!==id) return false; if(a.is!=='yuru') return true; const p=durak(a.kul); return Math.hypot(a.m.g.position.x-p[0],a.m.g.position.z-p[1])<1.6; });
     S.g.position[S.ax]=L_(S.g.position[S.ax],u?S.dis:S.ic,q); const r0=S.g.userData.r0==null?(S.g.userData.r0=S.g.rotation.y):S.g.userData.r0; S.g.rotation.y=L_(S.g.rotation.y,r0+(u?0:S.sap),q); } }
 /* ===== 27.11 · YAŞAM ALANI v2: oyuncaklar (fizik + ağızda taşıma), köpek kapısı perdesi, kapılar, kişiye özel yatak/battaniye, tımar köşesi,
    kemik gömme, pencere nöbeti, kurye, konfeti, kritik alarm toplantısı, kar izleri, ekip fotoğrafları, akşam ışıkları ===== */
 const V0=new V3();
 /* --- oyuncaklar: sepet + ip, kemik, kauçuk tavuk (gerçek cisim) --- */
 { kutu(dun,.6,.32,.45,'#a0703a',7.9,0,16.3,{r:.06}); kutu(dun,.62,.04,.47,'#7a5233',7.9,.3,16.3,{r:.02}); engelle(7.55,16.05,8.25,16.55,.35); KL.push({ne:'sepet',m:null}); }
 function oyuncak(tip,x,z){ const g=new T.Group(); dun.add(g);
   if(tip==='ip'){ const c=new T.Mesh(new T.CapsuleGeometry(.035,.3,4,10),M('#e0465a')); c.rotation.z=Math.PI/2; c.castShadow=true; g.add(c); for(const s_ of [-1,1]) kure(g,.05,'#f4efe3',s_*.19,0,0,null,{s:10}); }
   else if(tip==='kemik'){ sil(g,.025,.24,'#f4efe3',0,-.12,0).rotation.z=Math.PI/2; for(const xx of [-.13,.13]) for(const zz of [-.03,.03]) kure(g,.04,'#f4efe3',xx,0,zz,null,{s:10}); g.children[0].position.set(0,0,0); }
   else { kure(g,.08,'#ffd34d',0,0,0,[1.2,1,1],{s:14}); kure(g,.05,'#ffd34d',.09,.06,0,null,{s:12}); const b=new T.Mesh(new T.ConeGeometry(.02,.05,6),M('#ff8a3d')); b.rotation.z=-Math.PI/2; b.position.set(.15,.06,0); g.add(b); kure(g,.02,'#e0465a',.08,.12,0,null,{s:8}); }
   const o={m:g,r:.08,p:new V3(x,.08,z),v:new V3(),e:.35,tip,tas:null}; g.position.copy(o.p); return o; }
 const FZ=[TOPB,oyuncak('ip',7.4,15.7),oyuncak('kemik',8.3,15.6),oyuncak('tavuk',7.7,15.3)]; KL.push({ne:'top',m:FZ[1].m},{ne:'top',m:FZ[2].m},{ne:'top',m:FZ[3].m});
/* 28.11 · YAŞAM ALANI v3 (Türker: 'hemen hemen her şeyi kullanabilsinler'): satranç · yapboz · masaj koltuğu · salıncak · mangal · teleskop · fikir tahtası */
{ /* ♟ satranç masası (oyun odası) — iki kişilik */
  kutu(dun,.7,.5,.7,'#5a3d27',2.2,0,9.4,{r:.04}); const sd=doku(256,256,(g,w,h)=>{ for(let i=0;i<8;i++) for(let j=0;j<8;j++){ g.fillStyle=(i+j)%2?'#3a2a1e':'#f0e2c4'; g.fillRect(i*32,j*32,32,32); } ['#111','#111','#fff','#fff'].forEach((c,q)=>{ for(let i=0;i<8;i++){ g.fillStyle=c; g.beginPath(); g.arc(i*32+16,[16,48,208,240][q],10,0,7); g.fill(); g.strokeStyle='#888'; g.stroke(); } }); });
  const ms=levha(dun,.62,.62,2.2,.505,9.4,0,sd); ms.rotation.x=-Math.PI/2; KL.push({ne:'akt',tip:'satranc',m:ms});
  [[1.45,0],[2.95,Math.PI]].forEach(([x,yon],q)=>{ sil(dun,.24,.42,'#8e44ad',x,0,9.4,{r2:.2}); KUL.push({id:'satranc-'+q,oda:'oyun',tip:'satranc',x,z:9.4,y:.42,yon}); }); engelle(1.8,9.0,2.6,9.8,.6); }
{ /* 🧩 yapboz (oyun halısının kenarı) */
  const yd=doku(256,256,(g,w,h)=>{ const R=['#e0465a','#3b6fd6','#f5b041','#27ae60','#8e44ad','#2ce0b0']; for(let i=0;i<6;i++) for(let j=0;j<6;j++){ if((i*7+j*3)%5===0) continue; g.fillStyle=R[(i*3+j)%6]; g.fillRect(i*42+3,j*42+3,38,38); g.beginPath(); g.arc(i*42+22,j*42+3,7,0,7); g.fill(); } });
  const ym=levha(dun,.9,.9,4.5,.045,14.3,0,yd); ym.rotation.x=-Math.PI/2; KL.push({ne:'akt',tip:'yapboz',m:ym});
  [[3.85,0],[5.15,Math.PI]].forEach(([x,yon],q)=>KUL.push({id:'yapboz-'+q,oda:'oyun',tip:'yapboz',x,z:14.3,y:0,yon})); }
{ /* 💆 masaj koltuğu (uyku odası) */
  const g=new T.Group(); g.position.set(13.2,0,16.05); dun.add(g); kutu(g,1.1,.3,.8,'#2b2b33',0,0,0,{r:.08}); kutu(g,1.1,.12,.8,'#c0392b',0,.3,0,{r:.06}); kutu(g,1.1,.6,.18,'#c0392b',0,.3,.36,{r:.06}); kutu(g,.16,.3,.8,'#2b2b33',-.55,.3,0,{r:.04}); kutu(g,.16,.3,.8,'#2b2b33',.55,.3,0,{r:.04});
  g.isik=kure(g,.04,'#2ce0b0',.5,.62,-.3); KL.push({ne:'akt',tip:'masaj',m:g}); engelle(12.6,15.6,13.8,16.5,.4); KUL.push({id:'masaj',oda:'uyku',tip:'masaj',x:13.2,z:15.95,y:.42,yon:Math.PI/2}); MASAJ=g; }
{ /* 🪢 salıncak (bahçe) */
  const g=new T.Group(); g.position.set(19.0,0,12.9); dun.add(g); [[-.75,-.35],[-.75,.35],[.75,-.35],[.75,.35]].forEach(([x,z])=>{ const m=sil(g,.05,2.05,'#7a5233',x,0,z); m.rotation.x=z<0?.16:-.16; }); sil(g,.05,1.6,'#7a5233',0,1.95,0).rotation.z=Math.PI/2;
  const sl=new T.Group(); sl.position.y=1.95; g.add(sl); [-.4,.4].forEach(x=>sil(sl,.012,1.5,'#d9c27a',x,-1.5,0)); kutu(sl,1.0,.06,.5,'#c9774b',0,-1.5,0,{r:.03}); g.sl=sl; SALIN=g;
  KL.push({ne:'akt',tip:'salincak',m:g}); engelle(18.2,12.5,18.3,13.3,2); engelle(19.7,12.5,19.8,13.3,2); KUL.push({id:'salincak',oda:'bahce',tip:'salincak',x:19.0,z:12.9,y:.46,yon:0}); }
{ /* 🍖 mangal (bahçe) */
  const g=new T.Group(); g.position.set(26.6,0,12.2); dun.add(g); [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]].forEach(([x,z])=>sil(g,.025,.6,'#333',x,0,z)); sil(g,.32,.22,'#222',0,.6,0,{r2:.24}); sil(g,.3,.02,'#777',0,.82,0);
  g.kor=sil(g,.26,.02,'#ff6a00',0,.79,0); g.kor.material=new T.MeshStandardMaterial({color:'#ff6a00',emissive:'#ff3a00',emissiveIntensity:0}); [-.1,.1].forEach(x=>kutu(g,.16,.04,.08,'#8b3a2b',x,.84,0,{r:.02}));
  MANGAL=g; KL.push({ne:'akt',tip:'mangal',m:g}); engelle(26.25,11.85,26.95,12.55,1); KUL.push({id:'mangal-0',oda:'bahce',tip:'mangal',x:25.95,z:12.2,y:0,yon:0},{id:'mangal-1',oda:'bahce',tip:'mangal',x:26.6,z:12.85,y:0,yon:Math.PI/2}); }
{ /* 🔭 teleskop (toplantı odası köşesi) */
  const g=new T.Group(); g.position.set(12.0,0,1.15); dun.add(g); [0,2.1,4.2].forEach(a=>{ const m=sil(g,.02,1.0,'#444',Math.cos(a)*.15,0,Math.sin(a)*.15); m.rotation.z=Math.cos(a)*.16; m.rotation.x=-Math.sin(a)*.16; });
  const tb=sil(g,.07,.75,'#e8e8f0',0,1.0,0,{r2:.05}); tb.rotation.x=-.9; tb.position.set(0,1.15,.05); KL.push({ne:'akt',tip:'teleskop',m:g}); engelle(11.85,1.0,12.15,1.3,1.3); KUL.push({id:'teleskop',oda:'toplanti',tip:'teleskop',x:12.0,z:1.85,y:0,yon:Math.PI/2}); }
{ /* 💡 fikir tahtası (ofis kuzey duvarı) — ekibin beyin fırtınası */
  const td=doku(512,300,(g,w,h)=>{ g.fillStyle='#fbfbf6'; g.fillRect(0,0,w,h); g.strokeStyle='#999'; g.lineWidth=8; g.strokeRect(0,0,w,h); g.font='700 30px system-ui'; g.fillStyle='#2e86de'; g.fillText('💡 FİKİR TAHTASI',20,44);
    const L=FIKIR.length?FIKIR:['Ar-Ge: yeni deney?','Kapı açılınca plan','Hata kalıpları']; g.font='500 24px system-ui'; L.slice(0,5).forEach((t,i)=>{ g.fillStyle=['#e0465a','#27ae60','#8e44ad','#d98c2b','#2e86de'][i]; g.fillText('→ '+String(t).slice(0,30),24,96+i*42); });
    g.strokeStyle='#e0465a'; g.lineWidth=3; g.beginPath(); g.arc(440,220,40,0,7); g.stroke(); });
  TAHTA=td; const tm=levha(dun,1.35,.8,.37,1.6,6.1,Math.PI/2,td); KL.push({ne:'akt',tip:'beyin',m:tm}); kutu(dun,.08,.04,1.35,'#999',.4,1.18,6.1);   /* batı duvarı: kapı (z 3.6–4.6) ile bitki (z 7.3) arası */
  KUL.push({id:'tahta-0',oda:'ofis',tip:'beyin',x:1.1,z:5.75,y:0,yon:Math.PI},{id:'tahta-1',oda:'ofis',tip:'beyin',x:1.1,z:6.45,y:0,yon:Math.PI}); }
 TOPB.tip='top';
 function agiz(a,out){ return a.m.bas.localToWorld(out.set(.26*a.m.s,-.08*a.m.s,0)); }
 /* --- köpek kapısı: mutfak↔bahçe geçişinde şerit perde --- */
 const PERDE=[]; { const x0=20.75, z=8; kutu(dun,1.6,.06,.12,'#5a3d27',21.5,.7,z,{r:.02}); for(let i=0;i<7;i++){ const p=new T.Group(); p.position.set(x0+.04+i*.21,.7,z); dun.add(p); const s_=new T.Mesh(new T.BoxGeometry(.19,.66,.012),new T.MeshBasicMaterial({color:'#bfe3f2',transparent:true,opacity:.45})); s_.position.y=-.33; p.add(s_); PERDE.push(p); }
   const lv=doku(256,48,(g,w,h)=>{ g.fillStyle='#5a3d27'; g.fillRect(0,0,w,h); g.fillStyle='#f4ead6'; g.font='800 28px system-ui'; g.textAlign='center'; g.fillText('🐾 BAHÇE',w/2,34); }); levha(dun,.8,.15,21.5,.82,z+.07,0,lv); KL.push({ne:'perde',m:PERDE[3]}); }
 /* --- odalar arası salon kapıları (alçak, iki kanat, köpek yaklaşınca açılır) --- */
 const KAPI=[]; for(const [x,z,dik] of [[11,4.5,1],[19,6.5,1],[9,12.5,1],[17,11.5,1],[7.5,8,0],[13,8,0]]){ for(const sg of [-1,1]){ const p=new T.Group(); p.position.set(dik?x:x+sg*.78,0,dik?z+sg*.78:z); dun.add(p);
     const k_=kutu(p,dik?.04:.72,.5,dik?.72:.04,'#c89b6d',dik?0:-sg*.37,.08,dik?-sg*.37:0,{r:.015}); kutu(p,dik?.05:.72,.05,dik?.72:.05,'#8a6a4a',dik?0:-sg*.37,.55,dik?-sg*.37:0,{r:.01,gs:0}); KAPI.push({p,x,z,sg,dik}); } }
 function kapiCiz(dt){ const q=1-Math.exp(-dt*8); for(const d of KAPI){ let en=9, yon=1; for(const k of K){ const g=A[k].m.g.position, dd=Math.hypot(g.x-d.x,g.z-d.z); if(dd<en){ en=dd; yon=d.dik?Math.sign(g.x-d.x)||1:Math.sign(g.z-d.z)||1; } }
     const ac=en<1.3?1.35*-yon*d.sg:0; d.p.rotation.y=L_(d.p.rotation.y,ac,q); }
   for(const p of PERDE){ let w=0; for(const k of K){ const g=A[k].m.g.position, dd=Math.hypot(g.x-p.position.x,g.z-p.position.z); if(dd<.5) w=Math.max(w,(.5-dd)*2.4*Math.sign(g.z-8||1)); } p.rotation.x=L_(p.rotation.x,-w,1-Math.exp(-dt*(w?14:4))); } }
 /* --- tımar köşesi: küvet + fırça + havlu --- */
 { const g=new T.Group(); g.position.set(10.35,0,16.05); dun.add(g); kutu(g,1.1,.42,.7,'#f4f6f8',0,0,0,{r:.12}); kutu(g,.96,.05,.56,'#8fd3f0',0,.36,0,{r:.08,gs:0}); for(const xx of [-.45,.45]) for(const zz of [-.25,.25]) kure(g,.05,'#c0a060',xx,.04,zz);
   kutu(dun,.5,.03,.25,'#7a5233',11.25,.6,16.85,{r:.01}); kutu(dun,.18,.04,.06,'#a0703a',11.15,.63,16.82); kutu(dun,.22,.05,.18,'#2e86de',11.38,.63,16.82,{r:.02}); KL.push({ne:'kuvet',m:g}); engelle(9.8,15.7,10.9,16.4,.45); }
 const KOPUK=[]; for(let i=0;i<14;i++){ const m=new T.Mesh(new T.SphereGeometry(.05,8,6),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.8})); m.visible=false; dun.add(m); KOPUK.push(m); }
 /* --- kemik gömme noktaları: toprak tümseği kalır --- */
 const GOMU=[[25.4,13],[19.2,12.6],[26.2,15.5]].map(([x,z],i)=>{ const t=new T.Mesh(new T.SphereGeometry(.22,12,8,0,Math.PI*2,0,Math.PI/2),M('#6b4a2e')); t.scale.set(1,.0001,1); t.position.set(x,0,z); dun.add(t); KUL.push({id:'gom-'+i,oda:'bahce',tip:'kemik',x:x-.35,z,y:0,yon:0}); return t; }); YC.clear(); GUN=null;
 /* --- kişiye özel battaniye --- */
 
 /* --- duvar: ekip fotoğrafları + haftanın çalışanı + prizler + kablolar + halılar --- */
 const FOTO=(k,ad)=>doku(160,200,(g,w,h)=>{ /* 04.12 · ırka özgü portre (Türker: fotoğraflar benzemiyordu) */ const c=CINS[k], cx=w/2, cy=h*.43;
   const E=(x,y,rx,ry,col,r)=>{ g.fillStyle=col; g.beginPath(); g.ellipse(x,y,rx,ry,r||0,0,7); g.fill(); };
   g.fillStyle='#f4ead6'; g.fillRect(0,0,w,h); const gr=g.createLinearGradient(0,12,0,h-48); gr.addColorStop(0,'#cfe3ef'); gr.addColorStop(1,'#9fbfd4'); g.fillStyle=gr; g.fillRect(12,12,w-24,h-60);
   g.save(); g.beginPath(); g.rect(12,12,w-24,h-60); g.clip();
   E(cx,h*.78,52,34,c.f);                                     /* omuz/göğüs */
   if(c.tasma){ E(cx,h*.62,34,8,c.tasma); if(c.civi) for(let q=-3;q<=3;q++) E(cx+q*9,h*.62,2,2,'#d8d8d8'); }
   if(c.kulak==='cocker'){ for(const sg of[-1,1]){ E(cx+sg*34,cy+20,17,36,c.k,sg*.12); for(let q=0;q<4;q++) E(cx+sg*(30+q%2*6),cy+6+q*13,9,7,c.k); } }
   if(c.kulak==='kangal'){ for(const sg of[-1,1]){ g.fillStyle=c.k; g.beginPath(); g.moveTo(cx+sg*20,cy-26); g.quadraticCurveTo(cx+sg*44,cy-18,cx+sg*40,cy+14); g.lineTo(cx+sg*26,cy-4); g.fill(); } }
   if(c.kulak==='malti'){ for(const sg of[-1,1]) for(let q=0;q<3;q++) E(cx+sg*(32+q*2),cy+q*14,14,12,c.k); }
   E(cx,cy,c.kulak==='kangal'?33:30,c.kulak==='kangal'?34:30,c.f);   /* kafa */
   if(c.kulak==='malti'){ for(let q=-2;q<=2;q++) E(cx+q*9,cy-27,9,8,c.a); }   /* perçem */
   if(c.kulak==='katlanik'){ for(const sg of[-1,1]){ E(cx+sg*20,cy-10,13,14,c.k); g.fillStyle=c.k; g.beginPath(); g.moveTo(cx+sg*16,cy-28); g.lineTo(cx+sg*38,cy-22); g.lineTo(cx+sg*30,cy-10); g.fill(); } }   /* JRT: kahve göz yamaları + düğme kulak */
   if(c.maske){ E(cx,cy+12,18,17,c.k); E(cx-12,cy-4,9,8,c.k); E(cx+12,cy-4,9,8,c.k); }  /* Kangal kara maske */
   E(cx,cy+13,c.maske?15:14,11,c.maske?'#3a302a':c.a);        /* namlu */
   E(cx,cy+7,6,4.5,'#1b1512');                                 /* burun */
   g.strokeStyle='#1b1512'; g.lineWidth=2; g.beginPath(); g.moveTo(cx,cy+11); g.lineTo(cx,cy+16); g.moveTo(cx-6,cy+18); g.quadraticCurveTo(cx,cy+22,cx+6,cy+18); g.stroke();
   for(const sg of[-1,1]){ E(cx+sg*12,cy-5,4.5,4.5,'#1b1512'); E(cx+sg*12+1.3,cy-6.3,1.4,1.4,'#fff'); }
   if(c.toka){ g.fillStyle=c.toka; for(const sg of[-1,1]){ g.beginPath(); g.moveTo(cx+18,cy-30); g.lineTo(cx+18+sg*16,cy-40); g.lineTo(cx+18+sg*16,cy-20); g.fill(); } E(cx+18,cy-30,5,5,'#ffd1e3'); }   /* 🎀 April tokası */
   if(k==='loki'){ g.strokeStyle='#222'; g.lineWidth=2; g.beginPath(); g.arc(cx-12,cy-5,8,0,7); g.moveTo(cx+4,cy-5); g.arc(cx+12,cy-5,8,Math.PI,Math.PI*3); g.moveTo(cx-4,cy-5); g.lineTo(cx+4,cy-5); g.stroke(); }
   g.restore(); g.fillStyle='#1b1512'; g.font='800 22px system-ui'; g.textAlign='center'; g.fillText(ad,w/2,h-18); });
 [['avci','TOBEY','#f7f3ec'],['veri','VENUS','#e2a95f'],['den','HAYDUT','#dcc6a1'],['fikir','BADEM','#a9734a'],['april','APRIL','#f1e2cc']].forEach(([k,ad,r],i)=>{ const x=5.05+i*.44; /* 04.12 · 5 fotoğraf pencere (≤4.65) ile Haftanın çalışanı (≥7.42) arasına sığar */ kutu(dun,.42,.5,.03,'#5a3d27',x,1.45,.03,{r:.01,gs:0}); levha(dun,.36,.44,x,1.7,.05,0,FOTO(k,ad)); });
 const HC_=doku(256,300,(g,w,h,ad)=>{ g.fillStyle='#1b1d26'; g.fillRect(0,0,w,h); g.strokeStyle='#d4af37'; g.lineWidth=10; g.strokeRect(6,6,w-12,h-12); g.fillStyle='#d4af37'; g.font='800 22px system-ui'; g.textAlign='center'; g.fillText('HAFTANIN',w/2,52); g.fillText('ÇALIŞANI',w/2,80); g.font='800 64px system-ui'; g.fillText('🏆',w/2,170); g.fillStyle='#fff'; g.font='800 34px system-ui'; g.fillText(ad||'—',w/2,250); });
 levha(dun,.55,.65,7.7,1.75,.05,0,HC_); let hcAd=null;
 kutu(dun,6.2,.012,5.4,'#4d5f7a',3.8,0,4.3,{r:.01,gs:0}); kutu(dun,5.6,.012,2.9,'#6d4a3a',15,0,4.4,{r:.01,gs:0});
 for(const [x,z] of [[2.4,3],[5.2,3],[2.4,5.6],[5.2,5.6]]){ kutu(dun,.12,.08,.02,'#f4f4f0',x+.3,.25,.03,{gs:0}); if(z<4) kutu(dun,.025,.01,z-.6,'#1a1a1a',x+.3,0,(z+.2)/2+.1,{gs:0}); }
 /* --- akşam ışıkları: oda başına aplik, 23:00'ten sonra tek tek söner (uykuda gece lambası kalır) --- */
 const APL=[['mutfak',22.6,2.3,.03,23],['toplanti',12.4,2.2,.03,23.2],['oyun',.03,2.2,14.5,23.4],['ofis',.03,2.2,1.6,23.6]].map(([oda,x,y,z,kapan])=>{ const m=new T.Mesh(new T.SphereGeometry(.1,12,10,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:'#fff3cf',emissive:'#ffcf7a',emissiveIntensity:0})); m.position.set(x,y,z); m.rotation.x=x<1?0:Math.PI/2; m.rotation.z=x<1?-Math.PI/2:0; dun.add(m); return {m,kapan}; });
 function isikCiz(){ const h=saat(); let n=0; for(const l of APL){ const on=(h>=18||h<.5)&&!(h>=l.kapan||h<.5&&l.kapan<24.5); l.m.material.emissiveIntensity=on?2.2:0; n+=on; } return n; }
 /* --- kar izleri --- */
 const IZ=new T.InstancedMesh(new T.CircleGeometry(.05,8),new T.MeshBasicMaterial({color:'#b9c6d6'}),240); IZ.rotation.x=0; IZ.count=0; dun.add(IZ); const IZL=[]; let izT=0;
 function izCiz(now){ if(!(C_.hava&&C_.hava.tur==='kar')){ IZ.count=0; return; } if(now-izT<350) return; izT=now; const mt=new T.Matrix4(), q=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0));
   for(const k of K){ const a=A[k], p=a.m.g.position; if(a.yurur&&p.x>17&&p.z>8&&p.y<.05){ for(const s_ of [-1,1]) IZL.push({x:p.x+Math.sin(a.yon)*.06*s_,z:p.z+Math.cos(a.yon)*.06*s_,t:now}); } }
   while(IZL.length>240) IZL.shift(); IZ.count=IZL.length; IZL.forEach((z,i)=>{ const s_=Math.max(.05,1-(now-z.t)/60000); mt.compose(V0.set(z.x,.005,z.z),q,new V3(s_,s_,s_)); IZ.setMatrixAt(i,mt); }); IZ.instanceMatrix.needsUpdate=true; }
 /* --- konfeti (kapı açıldı) --- */
 const KONF=[]; function konfeti(x,z){ for(let i=0;i<90;i++){ const m=new T.Mesh(new T.PlaneGeometry(.06,.1),new T.MeshBasicMaterial({color:['#ff5a5a','#ffd34d','#5ab4ff','#18c08a','#b28cff'][i%5],side:T.DoubleSide})); m.position.set(x+(Math.random()-.5)*4,2.4+Math.random(),z+(Math.random()-.5)*3); dun.add(m); KONF.push({m,v:new V3((Math.random()-.5)*.6,-.4-Math.random()*.5,(Math.random()-.5)*.6),w:new V3(Math.random()*6,Math.random()*6,0),t:0}); } }
 function konfCiz(dt){ for(let i=KONF.length-1;i>=0;i--){ const c=KONF[i]; c.t+=dt; c.m.position.addScaledVector(c.v,dt); c.m.rotation.x+=c.w.x*dt; c.m.rotation.y+=c.w.y*dt; if(c.m.position.y<.01){ c.m.position.y=.01; c.v.set(0,0,0); c.w.set(0,0,0); } if(c.t>20){ dun.remove(c.m); KONF.splice(i,1); } } }
 /* --- özel görev katmanı (takvim dışı canlı olaylar): git → bekle → takvimdeki yerine dön --- */
 function ozelGit(a,x,z,o){ if(!a||(a.poz==='uyu'&&!o.acil)) return; const p=a.m.g.position; a.oz=Object.assign({Y:yolU(p.x,p.z,x,z),t0:Date.now()/1000,x,z,y:0,yon:0,poz:'ayakta',kal:10},o); a.oz.tw=a.oz.Y.u/(HIZ[a.k]*1.6); }
 function ozelAdim(a,t,g){ const o=a.oz, e=t-o.t0; a.kul=null; a.tunel=false;
   if(e<o.tw){ const [x,z,y]=yolNokta(o.Y,e/o.tw); g.set(x,0,z); a.yon=y; a.poz='yuru'; a.yurur=true; a.is='yuru'; return true; }
   if(e<o.tw+o.kal){ if(!o.vardi){ o.vardi=1; if(o.bal){ a.bal=o.bal; a.balT=performance.now()+5000; } if(o.hav&&SES){ SES.hav(); setTimeout(()=>SES.hav(),900); } }
     if(o.kov){ g.set(TOPB.p.x,0,TOPB.p.z); a.kov=true; a.poz='oyna'; a.yurur=true; a.is='oyna'; return true; }
     g.set(o.x,o.y,o.z); a.yon=o.yon; a.poz=o.poz; a.yurur=false; a.is=o.is||'nobet'; return true; }
   if(!o.don){ const s=anlik(a,t); const hd=(s.tip==='yuru'||s.tip==='tunel')?yolNokta(s.Y,(t-s.t0)/((s.t1-s.t0)||1)):durak(s.u); const p=a.m.g.position; o.don={Y:yolU(p.x,p.z,hd[0],hd[1]),t0:t}; o.don.tw=o.don.Y.u/(HIZ[a.k]*1.3); }
   const e2=t-o.don.t0; if(e2<o.don.tw){ const [x,z,y]=yolNokta(o.don.Y,e2/o.don.tw); g.set(x,0,z); a.yon=y; a.poz='yuru'; a.yurur=true; a.is='yuru'; return true; }
   a.oz=null; return false; }
 function nobet(bal){ return; const h=A.den; if(h&&!h.oz) ozelGit(h,3.5,.9,{yon:Math.PI/2,poz:'ayakta',kal:14,bal:bal||'Hav! Hav! Kapıda biri var!',hav:1,is:'nobet'}); }
 /* --- kurye: kârla kapanan demo → mama paketi getirir --- */
 let KURYE=null, KUT=null; const LSG=(k,v)=>{ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } };
 function kuryeKontrol(){ const kz=(C_.demo||[]).filter(x=>x.o==='kapat'&&(x.kz||0)>0).slice(-1)[0]; if(!kz) return; const son=+(LSG('hc-of-kurye')||0); if(kz.ts<=son||Date.now()/1000-kz.ts>6*3600) { if(kz.ts>son&&Date.now()/1000-kz.ts<=86400) kutuKoy(); return; } LSG('hc-of-kurye',String(kz.ts)); kuryeGel(kz); }
 function kutuKoy(){ if(KUT) return; KUT=new T.Group(); KUT.position.set(20.3,0,5.6); dun.add(KUT); kutu(KUT,.5,.36,.4,'#b98a55',0,0,0,{r:.02}); kutu(KUT,.51,.02,.08,'#d9c27a',0,.36,0,{gs:0}); KL.push({ne:'paket',m:KUT}); }
 function kuryeGel(x){ if(KURYE) return; const g=insan('Kurye 📦',0); g.et.style.display='none'; const kt=new T.Group(); g.add(kt); kutu(kt,.4,.3,.32,'#b98a55',.25,.7,0,{r:.02}); dun.add(g);
   const Y1=yolU(.6,3.6,20.3,5.0), Y2=yolU(20.3,5.0,.6,3.6); KURYE={g,kt,Y1,Y2,t0:performance.now()/1000}; g.position.set(.6,0,3.6);
   nobet('Hav! Kurye geldi! 📦'); ['avci','veri','fikir'].forEach((k,i)=>ozelGit(A[k],1.4+i*.1,3.0+i*.6,{yon:Math.PI,poz:'ayakta',kal:16,bal:i?'Mama mı geldi?':'Paket! Paket!',is:'karsila'}));
   if(A.loki){ A.loki.bal='Kârlı işlemin ikramı: mama paketi geldi 🦴'; A.loki.balT=performance.now()+6000; } }
 function kuryeCiz(t){ const K_=KURYE; if(!K_) return; const e=t-K_.t0, v=1.1, t1=K_.Y1.u/v, t2=K_.Y2.u/v; let P;
   if(e<t1){ P=yolNokta(K_.Y1,e/t1); } else if(e<t1+3){ P=[20.3,5.0,-Math.PI/2]; if(K_.kt.parent===K_.g){ K_.g.remove(K_.kt); kutuKoy(); } } else if(e<t1+3+t2){ P=yolNokta(K_.Y2,(e-t1-3)/t2); } else { dun.remove(K_.g); K_.g.et.remove(); KURYE=null; return; }
   K_.g.position.set(P[0],Math.abs(Math.sin(e*7))*.03,P[1]); K_.g.rotation.y=P[2]; }
 /* --- canlı olay izleyicisi: kapı açıldı → konfeti · yeni kritik alarm → toplantı · ziyaretçi → nöbet --- */
 let olaySig=null;
 function olayIzle(){ const KT=(VERI&&VERI.kapi_tarih)||[], son=KT[KT.length-1]; if(C_.kapiDeg==='ac'&&son){ const k='hc-of-konf'; if(LSG(k)!==String(son.t||son.g||KT.length)){ LSG(k,String(son.t||son.g||KT.length)); konfeti(5,4); konfeti(15,4); K.forEach(x=>{ A[x].bal='Kapı açıldı! 🎉'; A[x].balT=performance.now()+5000; }); } }
   const sg=(C_.alarm||[]).join('|'); if(olaySig!==null&&sg&&sg!==olaySig){ K.forEach((k,i)=>{ const u=k==='loki'?KD('top-sun'):KD('top-'+(i-1)); if(u) ozelGit(A[k],u.x,u.z,{y:u.y||0,yon:u.yon,poz:k==='loki'?'ayakta':'otur',kal:45,acil:1,is:k==='loki'?'sun':'dinle',bal:k==='loki'?'Kritik alarm! Herkes toplantıya: '+(C_.alarm[0]||'').slice(0,40):k==='den'?'Hav! Alarm!':null,hav:k==='den'}); }); }
   { const ot=C_.odul_ts||0, os_=C_.odul_son||[]; if(ot&&os_.length&&Date.now()/1000-ot<86400){ const k='hc-of-odul'; if(LSG(k)!==String(ot)){ LSG(k,String(ot)); konfeti(15,4); konfeti(15,3); K.forEach((q,i)=>{ const u=q==='loki'?KD('top-sun'):KD('top-'+(i-1)); const kz=os_.find(x=>x.k===q); if(u) ozelGit(A[q],u.x,u.z,{y:u.y||0,yon:u.yon,poz:q==='loki'?'ayakta':'otur',kal:40,acil:1,is:q==='loki'?'sun':'dinle',bal:q==='loki'?'🎁 Haftanın ödülleri: '+os_.map(x=>AD[x.k]+' → '+x.ad).join(' · '):kz?'🏆 Teşekkürler LOKİ! '+kz.ad:'👏 Tebrikler!'}); }); } } }   /* 04.12 · 🎉 ödül töreni */
   olaySig=sg; kuryeKontrol();
   if(hcAd!==(C_.hafta_en||'')){ hcAd=C_.hafta_en||''; HC_.yenile(AD[hcAd]||'—'); } }
 /* --- oyuncak + top fiziği (çok cisimli) --- */
 function fizikHepsi(dt){ const now=performance.now()/1000;
   for(const b of FZ){ if(b.tas){ const a=A[b.tas]; if(!a||now>b.tasBit||a.poz!=='oyna'){ b.tas=null; const hv=a&&a.hiz||{x:0,z:0}; b.v.set(hv.x*1.1,1.2,hv.z*1.1); } else { agiz(a,b.p); b.m.position.copy(b.p); b.m.rotation.y=a.m.g.rotation.y+Math.PI/2; continue; } }
     fizikTek(b,dt); } }
 let ISN=0, ytT=0;
 /* 28.11 · yaşam v3 animasyonları: salıncak sallanır, mangal közü yanar, masaj ışığı, fikir tahtası */
function yeniCiz(t){ const kim=tip=>K.find(k=>A[k]&&A[k].is===tip&&A[k].poz!=='yuru');
  if(SALIN){ const k=kim('salincak'); SALIN.sl.rotation.x=k?Math.sin(t*1.8)*.28:Math.sin(t*.6)*.02; if(k){ const a=A[k], ac=SALIN.sl.rotation.x; a.m.g.position.z=12.9-Math.sin(ac)*1.5; a.m.g.position.y=.46+(1-Math.cos(ac))*1.5; } }
  if(MANGAL){ const on=!!kim('mangal'); MANGAL.kor.material.emissiveIntensity=on?1.4+Math.sin(t*7)*.4:0; }
  if(MASAJ){ const on=!!kim('masaj'); MASAJ.isik.material.color.set(on&&Math.sin(t*4)>0?'#2ce0b0':'#333'); if(on){ const k=kim('masaj'); A[k].m.g.position.x=13.2+Math.sin(t*14)*.015; } } }
function fikirYenile(){ const L=[]; for(const k in (C_.bulgu||{})) if(C_.bulgu[k]) L.push((AD[k]||k)+': '+C_.bulgu[k]); const R=C_.arge||{}; ((R.L||[]).filter(x=>x.karar==='aday'||x.karar==='umut').slice(0,3)).forEach(x=>L.push('Ar-Ge: '+(x.baslik||x.id)));
  const y=L.slice(0,5); if(y.join('|')!==FIKIR.join('|')){ FIKIR.length=0; FIKIR.push(...y); if(TAHTA) TAHTA.yenile(); } }
/* 28.11 · EKİP KANALI (Türker: 'devamlı iletişimde olsunlar, birinin yaptığını diğeri bilsin'):
   her köpek yaptığı işi kanala yazar; diğerleri kanalı okur, ilgili olana tepki verir, LOKİ özetler. */
const EKIP=[], BILIR={}; K.forEach(k=>BILIR[k]={});
const ROL_ILGI={avci:['veri','den'],veri:['avci','fikir'],den:['avci','fikir'],fikir:['veri','den'],loki:['avci','veri','den','fikir']};
const ONEMLI=new Set(['yaz','rapor','pano','arsiv','beyin','sun','satranc','mangal','yapboz','kemik','banyo','yuruyus']);
let HV=null, HVk=0; function haftaHava(now){ const kz=C_.hafta_kz||0, m=kz<=-200?'kriz':kz>=200?'kutlama':''; if(!HV){ HV={l:new T.PointLight('#ff2a2a',0,14),b:document.createElement('div')}; HV.l.position.set(5.5,2.6,4); sc.add(HV.l); HV.b.style.cssText='position:absolute;left:12px;top:10px;font:800 12px system-ui;padding:6px 12px;border-radius:99px;display:none;z-index:2'; try{ katman.appendChild(HV.b); }catch(_){} }
  HV.l.intensity=m==='kriz'?.6+.4*Math.sin(now/600):0; HV.b.style.display=m?'block':'none'; HV.b.style.background=m==='kriz'?'rgba(120,10,10,.85)':'rgba(10,90,50,.85)'; HV.b.style.color='#fff'; HV.b.textContent=m==='kriz'?'🚨 Kriz haftası · demo son 7 gün '+kz+' $':m?'🎉 İyi hafta · demo son 7 gün +'+kz+' $':'';
  if(m==='kutlama'&&now-HVk>600000){ HVk=now; konfeti(5,4); } }   /* 04.12 · 🌡 hafta havası */
function ekipYaz(k,s,bal){ if(!s||!ONEMLI.has(s.tip)&&!s.ozel) return; const m=(s.tip==='yaz'&&C_.bulgu[k])?'bulgu: '+C_.bulgu[k]:(NEDEN[s.tip]||s.tip)+(bal&&['rapor','pano','beyin','arsiv'].includes(s.tip)?' — “'+String(bal).slice(0,60)+'”':'');
  const son=EKIP[EKIP.length-1]; if(son&&son.k===k&&son.m===m) return; EKIP.push({ts:Date.now()/1000,k,m,tip:s.tip}); if(EKIP.length>60) EKIP.shift(); }
const TEPKI={
  avci:{veri:'Venus, Tobey’in hatası servisleri etkiliyor mu? Ölçümlere bakar mısın?',den:'Haydut, bu hata sayfaya yansımış mı kontrol et.'},
  veri:{avci:'Tobey, servis yavaşlığının kaydına bakıyorum, hata izi var mı?',fikir:'Badem, servis ölçümleri demoyu etkiliyor olabilir.'},
  den:{avci:'Tobey, sayfadaki sorunun kaynağı senin kayıtlarda olabilir.',fikir:'Badem, sayfadaki bu sorun yayın öncesi bilinsin.'},
  fikir:{veri:'Venus, bu fikri deneyle ölçelim mi?',den:'Haydut, demo sayfasını gözden geçirir misin?'}};
let ekipT=0;
function ekipNabiz(now){ if(now-ekipT<16000) return; ekipT=now; const t=Date.now()/1000, uygun=K.filter(k=>A[k]&&A[k].poz!=='uyu'&&A[k].poz!=='yuru'&&!(A[k].balT>performance.now()));
  if(!uygun.length) return; const dinleyen=uygun[Math.floor(Math.random()*uygun.length)];
  const yeni=EKIP.filter(e=>e.k!==dinleyen&&t-e.ts<900&&!BILIR[dinleyen][e.ts+e.k]);
  if(yeni.length){ const ilg=ROL_ILGI[dinleyen]||[]; const e=yeni.find(x=>ilg.includes(x.k))||yeni[yeni.length-1]; BILIR[dinleyen][e.ts+e.k]=1; let soz;
    const tp=e.tip==='yaz'&&C_.bulgu[e.k]?((TEPKI[e.k]||{})[dinleyen]):null;
    if(dinleyen==='loki') soz=AD[e.k]+' '+(e.m.startsWith('bulgu')?'bir bulgu getirdi, takipteyim.':e.m.split(' — ')[0]+', not aldım.');
    else if(tp) soz='📡 '+tp; else soz='📡 '+AD[e.k]+' '+e.m.split(' — ')[0].replace(/^bulgu: /,'şunu buldu: ').slice(0,64)+' — haberim var.';
    A[dinleyen].bal=soz; A[dinleyen].balT=performance.now()+6000; EKIP.push({ts:t,k:dinleyen,m:soz.replace('📡 ',''),tip:'telsiz',ref:e.k}); if(EKIP.length>60) EKIP.shift(); SES&&SES.olay&&SES.olay('sohbet'); return; }
  /* yeni haber yoksa LOKİ arada bir ekibi özetler */
  if(uygun.includes('loki')&&Math.random()<.35){ const L=K.filter(k=>k!=='loki'&&A[k]).map(k=>AD[k]+': '+((A[k].is&&NEDEN[A[k].is])||'yolda')); const soz='Ekip durumu → '+L.slice(0,2).join(' · '); A.loki.bal=soz; A.loki.balT=performance.now()+6500; }
}
function ekipAkis(n){ return EKIP.slice(-(n||15)).reverse().map(e=>({ts:e.ts,k:e.k,ad:AD[e.k],m:e.m,tip:e.tip,ref:e.ref&&AD[e.ref]})); }
function yasamCiz(t,now){ ISN=isikCiz(); try{ haftaHava(now); }catch(_){} yeniCiz(t); try{ ekipNabiz(now); }catch(e){}
   for(const k of K){ const a=A[k], on=!!(a.poz==='uyu'&&a.kul&&String(a.kul.id).startsWith('yatak')&&a.sonSeg&&Date.now()/1000-a.sonSeg.t0>3); if(a.m.bat){ a.m.bat.visible=on; a.m.kv.visible=false; } }
   const bn=K.map(k=>A[k]).find(a=>a.is==='banyo'&&a.poz==='ayakta'); KOPUK.forEach((m,i)=>{ m.visible=!!bn; if(bn){ const p=bn.m.g.position, q=(t*.5+i/14)%1; m.position.set(p.x+Math.cos(i*2.4+t)*.3,.35+q*.6,p.z+Math.sin(i*2.4+t)*.25); m.scale.setScalar(.6+q); m.material.opacity=.8*(1-q); } });
   if(now-ytT>1000&&GUN){ /* haftalık toplantı: tutanaktaki cümleler sırayla konuşanın balonunda */
     const T0=Date.now()/1000, tp=K.map(k=>A[k]).find(a=>a.sonSeg&&a.sonSeg.ozel==='haftalik'&&a.is!=='yuru');
     if(tp){ const L=(C_.top&&C_.top.satir)||[{k:'loki',m:'Haftalık değerlendirme: gündem hazırlanıyor, tutanak birazdan.'}], i=Math.floor((T0-tp.sonSeg.t0)/10)%L.length, x=L[i], a=A[x.k];
       if(a&&a.topI!==i+'|'+Math.floor((T0-tp.sonSeg.t0)/10)){ a.topI=i+'|'+Math.floor((T0-tp.sonSeg.t0)/10); a.bal=x.m.slice(0,120); a.balT=performance.now()+9500; if(SES) SES.olay('sohbet'); } } }
   if(now-ytT>1000&&GUN){ ytT=now; const T_=Date.now()/1000; GOMU.forEach((m,i)=>{ let v=0; for(const k of K) for(const x of GUN.out[k]){ if(x.t0>T_) break; if(x.u&&x.u.id==='gom-'+i) v=Math.max(v,Math.min(1,(T_-x.t0)/((x.t1-x.t0)||1))); } m.scale.y=Math.max(.0001,v*.45); }); if(typeof olayIzle==='function') try{ olayIzle(); }catch(e){} } }
 function ciz(){ if(!cal) return; requestAnimationFrame(ciz); if(!kap.isConnected){ cal=false; ren.dispose(); return; } if(!kap.offsetParent||document.hidden){ son=performance.now(); return; }
   const now=performance.now(); if(mob&&now-son<30) return; const dt=Math.min(.05,(now-son)/1000); son=now; const t=now/1000;
   const r=kap.getBoundingClientRect(); const cw=Math.round(r.width), ch=Math.round(r.height); if(el.width!==Math.round(cw*ren.getPixelRatio())||el.height!==Math.round(ch*ren.getPixelRatio())) ren.setSize(cw,ch,false);
   const ck=1-Math.exp(-dt*4); camAn.c.lerp(takip&&A[takip]?A[takip].m.g.position:camHedef.c,ck); camAn.z=L_(camAn.z,takip?5.5:camHedef.z,ck); camGuncelle(r);
   const W_=Date.now()/1000; K.forEach(k=>guncelleAjan(A[k],W_)); K.forEach(k=>{ const a=A[k]; if(a.is==='sohbet'&&a.ile&&A[a.ile]){ const b=A[a.ile], dx=b.hedef.x-a.hedef.x, dz=b.hedef.z-a.hedef.z; a.yon=Math.atan2(-dz,dx); if(b.poz==='ayakta'){ b.yon=Math.atan2(dz,-dx); b.dinliyor=1; } } }); ayir(dt);
   K.forEach(k=>{ const a=A[k], g=a.m.g.position, h=a.hedef, ilk=!a.konum; const ks=ilk?1:1-Math.exp(-dt*14), ox=g.x, oz=g.z;
     if(a.kov){ const dx=h.x-g.x, dz=h.z-g.z, dd=Math.hypot(dx,dz), mx=HIZ[k]*1.9*dt; if(dd>.02){ const q=Math.min(1,mx/dd); g.x+=dx*q; g.z+=dz*q; a.yon=Math.atan2(-dz,dx); } } else { g.x=L_(g.x,h.x,ks); g.z=L_(g.z,h.z,ks); }
     if(a.yurur&&!a.tunel&&g.y<.3) itAABB(g,YAR[k]*.9,COL); a.hiz={x:(g.x-ox)/Math.max(dt,1e-3),z:(g.z-oz)/Math.max(dt,1e-3)}; g.y=L_(g.y,h.y,ilk?1:1-Math.exp(-dt*10)); a.konum=1; pozla(a,dt,t); });
   fizikHepsi(dt); sandalyeCiz(dt); kapiCiz(dt); kuryeCiz(now/1000); konfCiz(dt); izCiz(now); yasamCiz(t,now);
   { const ac=kullan('buzdolabi'); kapak.rotation.y=L_(kapak.rotation.y,ac?-1.6:0,1-Math.exp(-dt*5)); dolapIs.intensity=ac?1.2:0; }
   tvAcik=K.some(k=>A[k].is==='izle'); const kahveV=kullan('kahve');
   buhar.forEach((b,i)=>{ const p=(t*.4+i/5)%1; b.position.set(21+Math.sin(t+i)*.04,1.15+p*.5,.78); b.material.opacity=kahveV?.45*(1-p):0; b.scale.setScalar(.6+p); });
   const kesik=sistemCiz(t,now); const h=saat(), gece=kesik||h<6.5||h>=19.5, batim=!gece&&(h>=17.3||h<7.3); gunes.color.lerp(batim?BATIM:GUNR_,.02); gunes.position.y=L_(gunes.position.y,batim?14:32,.02);
   { const mod=gece?'gece':batim?'batim':'gunduz', hv=C_.hava&&C_.hava.tur; if(mod+hv!==penMod){ penMod=mod+hv; PEN.forEach(p=>p.yenile(mod,hv)); } }
   yagisCiz(dt,t);
   gunes.intensity=L_(gunes.intensity,gece?.25:C_.yagis?1.2:2.2,.02); hemi.intensity=L_(hemi.intensity,(gece?.45+.08*ISN:1.1)*(C_.kapiAcik?1:.92),.02); gl.intensity=L_(gl.intensity,gece?6:0,.05); sc.background.lerp(gece?geceR:gunR,.02);
   if(now-eT>450){ eT=now; for(const k in ekranlar){ const e=ekranlar[k]; e.aktif=!kesik&&A[k]&&A[k].is==='yaz'&&A[k].poz==='otur'; e.yenile(C_.bulgu[k]?'⚠ '+C_.bulgu[k]:ISY[k],!!e.aktif,k==='loki'?'#ffcf5a':'#2ce0b0'); } tv.yenile(tvAcik); if(now-(argeD.t_||0)>1000){ argeD.t_=now; argeD.yenile(); } }
   ren.render(sc,cam);
   K.forEach(k=>{ const a=A[k], v=a.m.g.position.clone(); v.y+=.8*a.m.s+(a.poz==='otur'?.12:0)+(a.m.g.position.y); v.project(cam); const x=(v.x+1)/2*cw, y=(1-v.y)/2*ch, gr=x>-60&&x<cw+60&&y>-60&&y<ch+60;
     a.et.style.display=gr&&!a.tunel?'':'none'; if(!gr) return; a.et.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
     if(now-(a.ihT||0)>1000&&a.n){ a.ihT=now; const q=['e','t','s','k','o'], E=a.et.querySelectorAll('.o3-ih em'); E.forEach((x,j)=>{ const v=a.n[q[j]]||0; x.style.width=Math.round(v)+'%'; x.style.background=v>=60?'#18c08a':v>=30?'#f5b041':'#e2524a'; }); }
     const bi=a.et.firstChild, b=now<a.balT?a.bal:(a.poz==='uyu'?'z z z':''); if(bi.textContent!==b) bi.textContent=b; bi.style.display=b?'':'none'; a.et.classList.toggle('sec',secili===k); });
   if(now-sT>1000){ sT=now; if(opt.durum) opt.durum(odaSay()); } }
 function sayac(f){ const t=Date.now()/1000, gn=Math.floor((t+3*3600)/86400); if(!GUN||GUN.gn!==gn||GUN.sig!==C_SIG) GUN=gunHepsi(gn); const R_={}; for(const k of K) for(const x of GUN.out[k]){ if(x.t0>t) break; if(f(x)){ const d=Math.min(t,x.t1)-x.t0; R_[k]=R_[k]||{n:0,sn:0}; R_[k].n++; R_[k].sn+=d; } } return R_; }
 const dk=sn=>sn>=3600?(sn/3600).toFixed(1).replace('.',',')+' sa':Math.round(sn/60)+' dk';
 function bilgiMetin(x){ const t=Date.now()/1000;
   if(x.ne==='ekran'){ const a=A[x.k], b=C_.bulgu[x.k]; return {b:'🖥 '+AD[x.k]+' · monitör',L:[a&&a.is==='yaz'?'Şu an masasında çalışıyor.':'Şu an masasında değil.',b?'⚠ Üzerinde çalıştığı bulgu: '+b:'İşi: '+ISY[x.k],'Bugün masada: '+dk(((sayac(s=>s.tip==='yaz')[x.k])||{sn:0}).sn)]}; }
   if(x.ne==='yatak'){ const r=(sayac(s=>s.tip==='uyu')[x.k])||{sn:0}; const n=ihtiyac(A[x.k],t)||{e:0}; return {b:'🛏 '+AD[x.k]+'’in yatağı',L:['Bugün uyku: '+dk(r.sn),'Enerjisi şu an: %'+Math.round(n.e)]}; }
   if(x.ne==='mama'){ const r=(sayac(s=>s.tip==='ye'&&s.u&&s.u.id==='mama-'+A[x.k].i)[x.k])||{n:0}; const n=ihtiyac(A[x.k],t)||{t:0}; return {b:'🍖 '+AD[x.k]+'’in mama kabı',L:['Bugün '+r.n+' kez yedi.','Tokluğu: %'+Math.round(n.t)]}; }
   if(x.ne==='kahve'){ const r=sayac(s=>s.tip==='kahve'); return {b:'☕ Kahve makinesi',L:K.filter(k=>r[k]).map(k=>AD[k]+': '+r[k].n+' kahve').concat(Object.keys(r).length?[]:['Bugün henüz kahve yapılmadı.'])}; }
   if(x.ne==='dolap'){ const r=sayac(s=>s.tip==='ac'); const n=Object.values(r).reduce((a,b)=>a+b.n,0); return {b:'🧊 Buzdolabı',L:['Bugün '+n+' kez açıldı.'].concat(K.filter(k=>r[k]).map(k=>AD[k]+': '+r[k].n))}; }
   if(x.ne==='kulube'){ const r=(sayac(s=>s.tip==='kulube').den)||{sn:0}; return {b:'🏠 HAYDUT’un kulübesi',L:['Haydut bugün burada '+dk(r.sn)+' dinlendi.']}; }
   if(x.ne==='top'){ const r=sayac(s=>s.tip==='oyna'); return {b:'🎾 Top',L:K.filter(k=>r[k]).map(k=>AD[k]+': '+dk(r[k].sn)+' oynadı').concat(Object.keys(r).length?[]:['Bugün henüz kimse oynamadı.'])}; }
   if(x.ne==='kapi') return {b:'🚪 Piyasa kapısı',L:[C_.kapiAcik?'Kapı AÇIK — yeşil ışık yanıyor.':'Kapı KAPALI — kırmızı ışık yanıyor.','Ofisin ön kapısı gerçek piyasa kapısıyla birlikte açılıp kapanır.']};
   if(x.ne==='akt'){ const AT={satranc:'♟ Satranç masası',yapboz:'🧩 Yapboz',masaj:'💆 Masaj koltuğu',salincak:'🪢 Salıncak',mangal:'🍖 Mangal',teleskop:'🔭 Teleskop',beyin:'💡 Fikir tahtası'}; const r=sayac(s=>s.tip===x.tip); const sim=K.filter(k=>A[k]&&A[k].is===x.tip).map(k=>AD[k]);
    return {b:AT[x.tip]||x.tip,L:(sim.length?['Şu an: '+sim.join(', ')]:['Şu an boş.']).concat(K.filter(k=>r[k]).map(k=>AD[k]+': bugün '+dk(r[k].sn))).concat(Object.keys(r).length?[]:['Bugün henüz kullanılmadı.']).concat(x.tip==='beyin'?FIKIR.slice(0,4).map(f=>'• '+f):[])}; }
  if(x.ne==='arge'){ const R=C_.arge||{}, say=R.say||{}, nx=argeSonraki(), z=v=>String(v).padStart(2,'0'), k=Math.floor(nx.kalan); return {b:'🔬 Ar-Ge · geri sayım',L:[R.calisiyor?'Şu an bir tur çalışıyor.':'Sonraki tur '+z(nx.h)+':20 TSİ — '+Math.floor(k/3600)+' sa '+Math.floor(k%3600/60)+' dk kaldı.','Günde 4 tur: 04:20 · 10:20 · 16:20 · 22:20.','Aday: '+(say.aday||0)+' · umutlu: '+(say.umut||0)+' · uygulanan: '+(say.uygulandi||0),'Ayrıntı: Demo › 🔬 Ar-Ge.']}; }
  if(x.ne==='alarm') return {b:'🚨 Alarm lambası',L:(C_.alarm||[]).length?['Kritik bulgu var:'].concat(C_.alarm.slice(0,4)):['Sessiz — kritik bulgu yok.']};
   if(x.ne==='akv') return {b:'🐠 Akvaryum',L:['Demo kasası 500 $ kârı geçince ofise geldi.','Kasa şu an: '+(C_.kasa>0?'+':'')+C_.kasa+' $']};
   if(x.ne==='hamak') return {b:'🏖 Hamak',L:['Demo kasası 1.500 $ kârı geçince bahçeye kuruldu.']};
   if(x.ne==='havuz') return {b:'🏊 Havuz',L:['Demo kasası 5.000 $ kârı geçince bahçeye yapıldı.']};
   if(x.ne==='lab') return {b:'🧪 Ar-Ge laboratuvarı',L:['Demo kasası 10.000 $ kârı geçince bahçeye kuruldu.']};
   if(x.ne==='seref') return {b:'🏛 Şeref duvarı',L:[(AD[x.x.k]||x.x.k)+' · '+x.x.h+'. haftanın birincisi','Haftalık puan: '+x.x.p]};
   if(x.ne==='odul') return {b:x.o.ad,L:['🐶 LOKİ ödülü · '+(AD[x.k]||x.k),'Neden: '+(x.o.neden||'—'),new Date(x.o.ts*1000).toLocaleDateString('tr-TR')]};
   if(x.ne==='paket'){ const kz=(C_.demo||[]).filter(q=>q.o==='kapat'&&(q.kz||0)>0).slice(-1)[0]; return {b:'📦 Mama paketi',L:['Kurye, LOKİ demosunda bir işlem KÂRLA kapanınca mutfağa mama paketi getirir — ekibin ödülü.', kz?('Bu paket: '+(kz.c||'')+' '+(kz.y==='S'?'short':'long')+' işleminin kârı +'+Math.round(kz.kz)+' $ ('+new Date(kz.ts*1000).toLocaleString('tr-TR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+')'):'Son kârlı işlem bilgisi yok.','Paket 24 saat mutfakta kalır, sonra kaldırılır.']}; }
   if(x.ne==='kupa') return {b:'🏆 Haftanın çalışanı',L:[AD[C_.hafta_en]+' — bu hafta en çok gerçek bulgu getiren asistan.']};
   return {b:'',L:[]}; }
 function iliski(k){ const t=Date.now()/1000, gn=Math.floor((t+3*3600)/86400); if(!GUN||GUN.gn!==gn||GUN.sig!==C_SIG) GUN=gunHepsi(gn); const D_=GUN.dost; return K.filter(x=>x!==k).map(x=>({k:x,ad:AD[x],v:D_[k+x]})).sort((a,b)=>b.v-a.v); }
 function odaSay(){ const n={}; K.forEach(k=>{ const a=A[k], p=a.m.g.position; for(const id in ODA){ const o=ODA[id]; if(p.x>=o.x0&&p.x<o.x1&&p.z>=o.z0&&p.z<o.z1){ n[id]=(n[id]||0)+1; a.oda=id; } } }); return n; }
 cizgile(dun,.035); K.forEach(k=>cizgile(A[k].m.g,.03));
 requestAnimationFrame(ciz);
 return { odaSec, takip(k){ takip=k||null; }, sec(k){ secili=k||null; }, veri(v){ VERI=v; baglam(); const B=v&&v.ofis&&v.ofis.loki&&v.ofis.loki.B; panoVeri=B?B.map(b=>({a:AD[b.a]||b.a,b:b.b,d:b.d,o:b.o})):null; brif.yenile(B?B.map(b=>(AD[b.a]||b.a)+': '+b.b):null); argeD.yenile(); try{ fikirYenile(); }catch(e){} },
   olaylar(E){ OLAY=E||[]; baglam(); }, ziyaret(L){ ziyaret(L); }, durum(){ return {haf:C_.haf,kasa:C_.kasa,xp:C_.xp,hafta_en:C_.hafta_en,gunluk:C_.gunlukler,sv:k=>svl((C_.xp||{})[k])}; }, ses(on){ SES.ayar(on); }, iliski(k){ return iliski(k); }, don(d){ aci+=d; }, yakinlas(f){ yakin(f); }, konus(k,m,sn){ if(A[k]){ A[k].bal=m; A[k].balT=performance.now()+(sn||4)*1000; } }, barlar(on){ katman.classList.toggle('o3-bk',!on); }, odaSay, gunluk(n){ return gunluk(Date.now()/1000,n||20); }, ihtiyac(k){ return A[k]?ihtiyac(A[k],Date.now()/1000):null; }, nerede(k){ return A[k]&&A[k].oda; }, ekip(n){ return ekipAkis(n); }, durdur(){ cal=false; } };
};
window.HCOfis3D=HCOfis3D;
})();
