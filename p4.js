// まちかど宅配便：浅草のお祭り（本物の開催日はその日のお祭り。ほかの日はゲームの中で日替わり）
// 露店・ちょうちん・人だかり・行列（神輿／サンバ／時代行列）・お祭りの荷物の依頼
const P4=(()=>{
const EVS=GDATA.EVENTS,MK=Object.fromEntries(WD.marks.map(m=>[m.name,m]));
const doy=d=>Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);
function realEvent(d){const v=(d.getMonth()+1)*100+d.getDate();return EVS.find(e=>v>=e.m[0]*100+e.m[1]&&v<=e.m[2]*100+e.m[3]);}
let FORCE=null;try{FORCE=new URLSearchParams(location.search).get("ev");}catch(e){}
const now=new Date(),RE=realEvent(now),E=EVS.find(e=>e.id===FORCE)||RE||EVS[doy(now)%EVS.length],REAL=!!RE&&E===RE;
// お祭りの場所（名所の真ん中）
const cen=(()=>{const a=E.at;if(typeof a[0]==="number")return [a[0]*U,a[1]*U];let x=0,y=0;for(const n of a){const m=MK[n];x+=m.x;y+=m.z;}return [x/a.length*U,y/a.length*U];})();
const R=E.r*U,inArea=(x,y)=>Math.hypot(x-cen[0],y-cen[1])<R;
let rs=0;for(const c of E.id)rs=rs*31+c.charCodeAt(0);const rnd_=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff;};
const okT=t=>t===4||t===5||t===8;

/* ---------- 露店（屋台）とちょうちん ---------- */
const STALLS=[];
{const want=E.id==="hanabi"?10:16;for(let k=0;k<900&&STALLS.length<want;k++){const a=rnd_()*6.283,r=Math.sqrt(rnd_())*R*.92,x=cen[0]+Math.cos(a)*r,y=cen[1]+Math.sin(a)*r;
  if(!okT(tile(x,y)))continue;let ok=true;for(let dx=-2;dx<=2&&ok;dx++)for(let dy=-2;dy<=2;dy++)if(!okT(tile(x+dx*U,y+dy*U))){ok=false;break;}
  if(!ok||STALLS.some(s=>Math.hypot(s.x-x,s.y-y)<8*U))continue;
  // 広く開いている方を向く
  let best=0,ba=0;for(let q=0;q<8;q++){const aa=q*Math.PI/4;let n=0;for(;n<12;n++)if(!okT(tile(x+Math.cos(aa)*(n+3)*U,y+Math.sin(aa)*(n+3)*U)))break;if(n>best){best=n;ba=aa;}}
  STALLS.push({x,y,a:ba,name:`${E.n}の露店`,kind:"ev",cat:"event",lx:x,ly:y,top:3*U,col:E.col});}}
// 名所の正面（門やお堂の真ん前）は、見通しをふさがないように、露店を横へずらす
for(const s of STALLS)for(const n of ["雷門","宝蔵門","浅草寺"]){const m=MK[n];if(!m)continue;const mx=m.x*U,my=m.z*U;if(Math.abs(s.x-mx)>9*U||s.y-my<-2*U||s.y-my>46*U)continue;
  const sg=s.x<mx?-1:1;let done=false;for(let o=10;o<24&&!done;o++)for(const q of [sg,-sg]){const x=mx+q*o*U;let ok=true;for(let dx=-2;dx<=2&&ok;dx++)for(let dy=-2;dy<=2;dy++)if(!okT(tile(x+dx*U,s.y+dy*U))){ok=false;break;}
    if(ok&&!STALLS.some(z=>z!==s&&Math.hypot(z.x-x,z.y-s.y)<5*U)){s.x=s.lx=x;s.a=q>0?Math.PI:0;done=true;break;}}}
CATI.event=E.items;
{const n=STALLS.length,o=new THREE.Object3D(),W_="#a8794a",g=Geo(),c2="#f7f2e6",GD=["#e84a5f","#ffd84d","#4a90d9","#f7f2e6","#7bc96f","#ff9f40","#b26be0"];
 // 正面は +X。屋根はしま模様、台の前は布、ちょうちんと品物つき
 for(const [a,b] of [[-.75,-1.25],[-.75,1.25],[.75,-1.25],[.75,1.25]])g.box(.08,2.5,.08,W_,a,1.25,b);g.box(1.0,.06,2.6,W_,.25,.95,0).box(.05,.9,2.6,E.col,.76,.48,0).box(.055,.14,2.6,c2,.765,.86,0);for(const q of [-1.2,-.4,.4,1.2])g.box(.056,.72,.05,c2,.766,.42,q);
 g.box(.05,1.5,2.5,"#6d4c33",-.74,1.5,0);for(const y of [1.25,1.65,2.05])g.box(.3,.03,2.4,W_,-.6,y,0);
 for(let i=0;i<9;i++){const z=-1.4+i*.35,c=i%2?c2:E.col;g.box(1.15,.04,.35,c,.62,2.55,z,0,0,-.30).box(1.1,.04,.35,c,-.48,2.57,z,0,0,.28).box(.02,.22,.33,c,1.19,2.27,z);}g.box(.06,.06,3.2,W_,.05,2.74,0);
 for(let k=0;k<3;k++){const z=(k-1)*1.0;g.sph(.16,"#e23a24",1.12,1.92,z,1,1.15,1,12).cyl(.10,.10,.05,"#1d1714",1.12,2.09,z,10).cyl(.10,.10,.05,"#1d1714",1.12,1.75,z,10);}
 for(let i=0;i<4;i++)for(let j=0;j<7;j++){const q=(i*3+j*5)%7;if((i+j)%3===0)g.box(.17,.13,.22,GD[q],-.12+i*.22,1.05,-1.08+j*.36);else g.sph(.095,GD[q],-.12+i*.22,1.06,-1.08+j*.36,1,.95,1,7);}
 for(let y=0;y<3;y++)for(let j=0;j<8;j++)g.box(.12,.2,.2,GD[(y*2+j*3)%7],-.6,1.37+y*.4,-1.05+j*.3);
 const im=new THREE.InstancedMesh(g.geo(),vcMat(),n);im.frustumCulled=false;STALLS.forEach((s,i)=>{o.position.set(s.x+Math.cos(s.a)*.5*U,gy(s.x,s.y)+.02*U,s.y+Math.sin(s.a)*.5*U);o.rotation.set(0,-s.a,0);o.scale.setScalar(U*1.12);o.updateMatrix();im.setMatrixAt(i,o.matrix);});scene.add(im);
 // 品物の名前の看板
 const names=[...new Set(E.items.map(x=>x[0]))].slice(0,6),bg=new THREE.PlaneGeometry(2.5,.5);names.forEach((nm,k)=>{const L=STALLS.filter((_,i)=>i%names.length===k);if(!L.length)return;
   const tx=canvasTex(512,102,c=>{c.fillStyle="#fff6df";c.fillRect(0,0,512,102);c.fillStyle=E.col;c.fillRect(0,0,512,8);c.fillRect(0,94,512,8);c.fillStyle="#2b2320";c.textAlign="center";c.textBaseline="middle";let f=62;do{c.font=`900 ${f}px "Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif`;f-=4;}while(c.measureText(nm).width>470&&f>20);c.fillText(nm,256,53);});
   const m=new THREE.InstancedMesh(bg,new THREE.MeshLambertMaterial({map:tx}),L.length);m.frustumCulled=false;L.forEach((s,i)=>{const r=1.12*1.22+.5;o.position.set(s.x+Math.cos(s.a)*r*U,gy(s.x,s.y)+2.9*U,s.y+Math.sin(s.a)*r*U);o.rotation.set(0,Math.PI/2-s.a,0);o.scale.setScalar(U);o.updateMatrix();m.setMatrixAt(i,o.matrix);});scene.add(m);});}
// お祭りの名前の看板（空に浮かぶ）
const SIGN=label(`🎐${E.n}`,"#fff3c4","#2b2a33");SIGN.scale.set(96,24,1);SIGN.position.set(cen[0],gy(cen[0],cen[1])+16*U,cen[1]);scene.add(SIGN);
labels.splice(labels.indexOf(SIGN),1);

/* ---------- 行列（神輿・サンバ・時代行列） ---------- */
let PAR=null;
if(E.parade){
  // お祭りの場所に近い車の道から、行ったり来たりする道すじを作る（約450m）
  let n0=0,bd=1e18;NODE.forEach((p,i)=>{if(!ADJ[i].length)return;const d=(p[0]-cen[0])**2+(p[1]-cen[1])**2;if(d<bd){bd=d;n0=i;}});
  const pts=[NODE[n0].slice()],seen=new Set([n0]);let node=n0,len=0,prevE=-1;
  for(let g=0;g<40&&len<450*U;g++){const opts=ADJ[node].filter(e=>e!==prevE&&!seen.has(EDGE[e].a===node?EDGE[e].b:EDGE[e].a));if(!opts.length)break;
    const e=opts.reduce((b,x)=>EDGE[x].w>EDGE[b].w?x:b,opts[Math.floor(rnd_()*opts.length)]),E_=EDGE[e],fw=E_.a===node,P=fw?E_.p:[...E_.p].reverse();
    for(let k=1;k<P.length;k++){pts.push(P[k].slice());len+=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]);}node=fw?E_.b:E_.a;seen.add(node);prevE=e;}
  const L=[0];for(let k=1;k<pts.length;k++)L.push(L[k-1]+Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]));
  const kind=E.parade,N=kind==="mikoshi"?18:kind==="samba"?22:16;
  PAR={pts,L,len:L[L.length-1],d:0,dir:1,sp:1.1*U,kind,N,x:pts[0][0],y:pts[0][1],a:0,hitT:0};
  const g=new THREE.Group();PAR.g=g;scene.add(g);
  // 人：胴・肌・腕・足・頭のかざりに分けて、ふりつけで動かす（正面は +X、身長1.7mの形をこの町の人の大きさに合わせる）
  const cl=new THREE.Color(),SAM=["#ff3b7f","#ffc400","#00b89c","#8f45f0","#ff6a00","#1fa8e0"],JID=["#8a3b4a","#2c3e66","#b8922a","#3f6b5a","#d8cfb8","#5b2a6e"],SKN=["#e9b98f","#d9a273","#c68a5c","#f0c7a2"],WH="#ffffff",mk1=(g,vc)=>{const m=new THREE.InstancedMesh(g.geo(),vc||vcMat(),N);for(let i=0;i<N;i++)m.setColorAt(i,cl.set(WH));m.frustumCulled=false;scene.add(m);return m;};
  const tor=Geo(),skin=Geo(),hat=Geo(),arm=Geo(),leg=Geo();skin.sph(.105,WH,.01,1.57,0,.95,1.15,.9,14).cyl(.045,.05,.12,WH,0,1.43,0,8);
  if(kind==="samba"){skin.cyl(.125,.105,.26,WH,0,1.13,0,12).sph(.13,WH,0,1.33,0,.75,.7,1.12,12).sph(.15,WH,0,.95,0,.85,.7,1.05,12);
    for(const q of [-1,1])tor.sph(.075,WH,.075,1.29,q*.065,.9,.85,1,10);tor.tor(.115,.02,WH,0,1.27,0,Math.PI/2,0,0,5,16);tor.cyl(.155,.165,.08,WH,0,.95,0,14).cyl(.168,.168,.02,"#ffe9a0",0,.99,0,14);
    // 腰の羽根
    for(let i=0;i<11;i++){const a=Math.PI*.5+(i/10)*Math.PI;tor.sph(.5,i%2?WH:"#e8e8e8",Math.cos(a)*.24,.80,Math.sin(a)*.24,.18,.62,.18,7);}
    // 頭と背中の大きな羽根
    hat.sph(.115,"#2a1c16",-.01,1.61,0,1,1.05,.98,12).tor(.10,.022,"#ffe08a",.01,1.635,0,Math.PI/2,0,0,6,18);for(let i=0;i<11;i++){const a=(i-5)*.27,L=.36+.08*Math.cos(a*2);hat.add(new THREE.SphereGeometry(.5,7,6),i%2?WH:"#dcdcdc",-.05,1.66+Math.cos(a)*L*.75,Math.sin(a)*L*.75,a,0,0,.07,L*1.35,.13);}
    for(let i=0;i<13;i++){const a=(i-6)*.29,L=.62+.10*Math.cos(a*3);hat.add(new THREE.SphereGeometry(.5,7,6),i%2?"#e2e2e2":WH,-.17,1.22+Math.cos(a)*L*.72,Math.sin(a)*L*.72,a,0,0,.06,L*1.3,.17);}
    arm.cyl(.036,.030,.27,WH,0,-.135,0,8).cyl(.030,.024,.25,WH,0,-.39,0,8).sph(.034,WH,0,-.54,0,1,1.3,.8,8);leg.cyl(.078,.055,.42,WH,0,-.21,0,9).cyl(.055,.035,.42,WH,0,-.62,0,9).box(.17,.07,.075,"#ffd98a",.03,-.88,0);}
  else if(kind==="mikoshi"){tor.cyl(.20,.21,.52,WH,0,1.17,0,12).cyl(.20,.24,.24,WH,0,.83,0,12).cyl(.215,.215,.07,"#e9e4d6",0,.98,0,12);tor.box(.02,.62,.06,"#f7f4ea",.205,1.08,.05).box(.02,.62,.06,"#f7f4ea",.205,1.08,-.05).cyl(.11,.11,.004,"#f7f4ea",-.215,1.22,0,16,0,0,Math.PI/2);
    hat.sph(.112,"#1d1714",-.012,1.605,0,1,1.05,1,12).tor(.105,.018,"#f7f4ea",.0,1.60,0,Math.PI/2,0,0,6,18).box(.05,.03,.09,"#f7f4ea",-.11,1.61,0);
    arm.cyl(.062,.066,.26,WH,0,-.12,0,8).cyl(.034,.027,.28,"#e0b088",0,-.38,0,8).sph(.036,"#e0b088",0,-.54,0,1,1.2,.8,8);leg.cyl(.088,.062,.42,"#f4f1e8",0,-.21,0,9).cyl(.058,.045,.40,"#f4f1e8",0,-.61,0,9).box(.20,.07,.09,"#22252d",.03,-.88,0);}
  else{tor.cyl(.17,.20,.55,WH,0,1.15,0,12).cyl(.20,.27,.82,WH,0,.48,0,14).cyl(.212,.212,.17,"#d9b04a",0,.97,0,12).box(.10,.20,.22,"#d9b04a",-.22,.99,0);hat.sph(.118,"#17120f",-.012,1.60,0,1,1.05,1.05,12).sph(.05,"#17120f",-.05,1.74,0,1.3,.8,1,8);
    arm.cyl(.055,.13,.46,WH,0,-.22,0,9).sph(.032,"#e0b088",0,-.49,0,1,1.2,.8,8);leg.box(.18,.06,.08,"#2b2320",.03,-.88,0);}
  const im={tor:mk1(tor),skin:mk1(skin),hat:mk1(hat),armL:mk1(arm),armR:mk1(arm),legL:mk1(leg),legR:mk1(leg)};
  for(let i=0;i<N;i++){const sk=SKN[i%4],c1=kind==="mikoshi"?(i%3?"#27539a":"#c9341f"):kind==="samba"?SAM[i%6]:JID[i%6];im.tor.setColorAt(i,cl.set(c1));im.skin.setColorAt(i,cl.set(sk));if(kind==="samba"){im.hat.setColorAt(i,cl.set(c1));for(const k of ["armL","armR","legL","legR"])im[k].setColorAt(i,cl.set(sk));}else for(const k of ["armL","armR"])im[k].setColorAt(i,cl.set(c1));}
  PAR.im=im;
  // 神輿：黒い漆の台、金の飾り、反りのある屋根、てっぺんの鳳凰、赤いひも、担ぎ棒
  if(kind==="mikoshi"||kind==="jidai"){const g2=Geo(),K="#1a1512",Gd="#dba92e",R_="#c2271c";g2.set(.5);g2.box(1.7,.16,1.7,K,0,1.22,0).box(1.56,.12,1.56,Gd,0,1.36,0).box(1.42,.14,1.42,K,0,1.48,0);
    for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])g2.cyl(.05,.05,.78,Gd,a*.5,1.93,b*.5,10).cyl(.035,.035,.34,R_,a*.72,1.60,b*.72,8).sph(.055,Gd,a*.72,1.80,b*.72,1,1,1,8);g2.box(.86,.76,.86,"#8a2016",0,1.93,0);for(const q of [-1,1])g2.box(.02,.6,.52,Gd,q*.44,1.93,0).box(.52,.6,.02,Gd,0,1.93,q*.44).box(1.5,.05,.05,R_,0,1.66,q*.72).box(.05,.05,1.5,R_,q*.72,1.66,0);
    g2.box(1.24,.10,1.24,Gd,0,2.36,0);const rf=[[1.24,2.42],[.86,2.58],[.50,2.86],[.22,3.12],[.16,3.18]];for(let i=0;i+1<rf.length;i++)g2.add(new THREE.CylinderGeometry(rf[i+1][0]*1.414/1.414*1.0,rf[i][0],rf[i+1][1]-rf[i][1],4,1),K,0,(rf[i][1]+rf[i+1][1])/2,0,0,Math.PI/4,0);
    for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){for(let i=0;i+1<rf.length;i++)g2.rod(.035,Gd,[a*rf[i][0]*.707,rf[i][1]+.01,b*rf[i][0]*.707],[a*rf[i+1][0]*.707,rf[i+1][1]+.01,b*rf[i+1][0]*.707],6);g2.tor(.07,.02,Gd,a*.92,2.52,b*.92,0,Math.atan2(a,b),0,5,10);g2.rod(.022,R_,[a*.86,2.42,b*.86],[a*.74,1.44,b*.74],6).sph(.05,Gd,a*.86,2.33,b*.86,1,1.5,1,8);}
    g2.cyl(.10,.16,.10,Gd,0,3.22,0,10).sph(.11,Gd,0,3.36,0,1.5,.9,.8,10).rod(.03,Gd,[.10,3.40,0],[.20,3.56,0],6).sph(.045,Gd,.21,3.58,0,1,1,1,8);for(const q of [-1,1])g2.add(new THREE.SphereGeometry(.5,8,6),Gd,-.05,3.50,q*.17,q*.7,0,.3,.16,.50,.05);for(let i=-1;i<=1;i++)g2.add(new THREE.SphereGeometry(.5,8,6),Gd,-.26,3.50,i*.07,i*.25,0,.8,.07,.52,.06);
    g2.set(.1);for(const z of [-.62,.62])g2.box(5.4,.13,.13,"#cdb285",0,1.08,z);for(const x of [-1.9,1.9])g2.box(.13,.13,2.3,"#cdb285",x,1.20,0);
    const mk=new THREE.Group();mk.add(new THREE.Mesh(g2.geo(),SHM.get()));mk.scale.setScalar(U*(kind==="jidai"?1.0:1.25));g.add(mk);PAR.mk=mk;}}
const OBJ=new THREE.Object3D();
function parTick(dt){const P=PAR;if(!P)return;P.d+=P.sp*P.dir*dt;if(P.d>P.len){P.d=P.len;P.dir=-1;}if(P.d<0){P.d=0;P.dir=1;}
  let k=1;while(k<P.L.length-1&&P.L[k]<P.d)k++;const a=P.pts[k-1],b=P.pts[k],t=(P.d-P.L[k-1])/Math.max(1e-6,P.L[k]-P.L[k-1]);
  P.x=a[0]+(b[0]-a[0])*t;P.y=a[1]+(b[1]-a[1])*t;const ta=Math.atan2((b[1]-a[1])*P.dir,(b[0]-a[0])*P.dir);
  // 道の真ん中に中央分離帯があるときは、進む向きの左側の車道を歩く（分離帯の上は歩かない）
  // （行ったり来たりしても分離帯をまたがないよう、道すじの片側に決めておく）
  {const sl=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/sl,ny=-(b[0]-a[0])/sl,bad=o=>{for(let q=-2;q<=2;q+=.5)if(tile(P.x+nx*(o+q)*U,P.y+ny*(o+q)*U)===9)return true;return false;};
   P.side??=1;let want=0;if(bad(0)){want=null;for(const o of [3,4.5,6,-3,-4.5,-6].map(v=>v*P.side))if(!bad(o)){want=o;break;}if(want===null)want=P.off||0;else P.side=Math.sign(want)||1;}
   P.off=(P.off||0)+(want-(P.off||0))*Math.min(1,dt*1.2);P.x+=nx*P.off*U;P.y+=ny*P.off*U;}P.a+=Math.atan2(Math.sin(ta-P.a),Math.cos(ta-P.a))*Math.min(1,dt*2);
  // 自分が行列にぶつかったら
  P.hitT-=dt;if(!paused&&Math.hypot(pl.x-P.x,pl.y-P.y)<4.2*U&&Math.abs(pl.v)>40&&P.hitT<=0){P.hitT=3;damage(4,E.parade==="mikoshi"?"お神輿の行列だ！ 気をつけて":"行列の中に入っちゃった！");}}
function parDraw(t){const P=PAR;if(!P)return;const vis=Math.hypot(P.x-cam.position.x,P.y-cam.position.z)<260*U;P.g.visible=vis;for(const k in P.im)P.im[k].visible=vis;if(!vis)return;
  const c=Math.cos(P.a),s=Math.sin(P.a),y0=gy(P.x,P.y),bob=P.kind==="mikoshi"?Math.abs(Math.sin(t*5.5))*.12:0;
  if(P.mk){P.mk.position.set(P.x,y0+bob*U,P.y);P.mk.rotation.set(0,-P.a,Math.sin(t*5.5)*.03);}
  const I=P.im,H=1.5,K=P.kind,LM=parDraw.m||(parDraw.m=new THREE.Matrix4()),LR=parDraw.r||(parDraw.r=new THREE.Matrix4()),LE=parDraw.e||(parDraw.e=new THREE.Euler());
  const limb=(im,i,x,y,z,rx,rz)=>{LR.makeRotationFromEuler(LE.set(rx,0,rz,"XYZ")).setPosition(x,y,z);im.setMatrixAt(i,LM.multiplyMatrices(OBJ.matrix,LR));};
  for(let i=0;i<P.N;i++){let lx,lz;
    if(K==="mikoshi"){if(i<16){lx=(Math.floor(i/2)-3.5)*.92;lz=(i%2?1:-1)*1.12;if(Math.abs(lx)<1.2)lz*=1.45;}else{lx=4.6;lz=(i%2?1:-1)*.8;}}
    else{const col=i%3,row=Math.floor(i/3);lx=-row*2.3-(K==="jidai"?3.4:0);lz=(col-1)*2.1+(row%2?.5:0);}
    const sa=K==="samba",ph=t*(sa?7.4:K==="mikoshi"?5.5:3.2)+(sa?i*.35:i%2*3.14),sw=Math.sin(ph),jump=sa?Math.abs(Math.sin(ph))*.07:K==="mikoshi"?bob*.8:0,sway=sa?Math.sin(t*1.85+i*.8)*.45:0,tilt=sa?Math.sin(ph)*.10:0;
    const x=P.x+(lx*c-lz*s)*U,z=P.y+(lx*s+lz*c)*U;
    OBJ.rotation.set(tilt,-P.a+sway,0);OBJ.scale.setScalar(U*H);OBJ.position.set(x,gy(x,z)+(jump+.06)*U,z);OBJ.updateMatrix();for(const k of ["tor","skin","hat"])I[k].setMatrixAt(i,OBJ.matrix);
    if(sa){const u=Math.sin(ph*.5+i);limb(I.armL,i,0,1.36,-.165,2.15+u*.45,.25*sw);limb(I.armR,i,0,1.36,.165,-2.15+u*.45,-.25*sw);limb(I.legL,i,0,.93,-.075,-.04,.42*sw);limb(I.legR,i,0,.93,.075,.04,-.42*sw);}
    else if(K==="mikoshi"){const inn=lz>0;limb(I.armL,i,0,1.36,-.21,inn?-.5:.15,inn?2.5:.35*sw);limb(I.armR,i,0,1.36,.21,inn?-.15:.5,inn?-.35*sw:2.5);limb(I.legL,i,0,.92,-.09,0,.4*sw);limb(I.legR,i,0,.92,.09,0,-.4*sw);}
    else{limb(I.armL,i,0,1.36,-.19,.12,.45+.12*sw);limb(I.armR,i,0,1.36,.19,-.12,.45-.12*sw);limb(I.legL,i,.05*sw,.92,-.07,0,.10*sw);limb(I.legR,i,-.05*sw,.92,.07,0,-.10*sw);}}
  for(const k in I)I[k].instanceMatrix.needsUpdate=true;}
// 車：行列の手前で止まる
function blockCar(c){const P=PAR;if(!P)return false;const dx=P.x-c.x,dy=P.y-c.y,d=Math.hypot(dx,dy);if(d>22*U)return false;return dx*Math.cos(c.ang)+dy*Math.sin(c.ang)>0;}

/* ---------- 人だかり・依頼・記録 ---------- */
// 通行人の出てくる場所：お祭りの近くにいるときは、4割をお祭りの場所に
function spawnPos(){if(Math.hypot(pl.x-cen[0],pl.y-cen[1])>450*U||Math.random()>.42)return null;
  for(let k=0;k<30;k++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*R,x=cen[0]+Math.cos(a)*r,y=cen[1]+Math.sin(a)*r;if(okT(tile(x,y)))return [x,y];}return null;}
function offer(){if(!STALLS.length)return null;const from=STALLS[Math.floor(Math.random()*STALLS.length)];let to=pick(homes);
  for(let k=0;k<40&&Math.hypot(from.x-to.x,from.y-to.y)<130*U;k++)to=pick(homes);
  const [item,size,kg,tr="",price=1000]=pick(E.items),d=diffOf(kg,size,tr),m=1+.16*d,dm=Math.hypot(from.x-to.x,from.y-to.y)/U,f=REAL?1.6:1.3;
  return {kind:"deliv",from,to,item,size,kg,tr,price,d,dm:Math.round(dm),base:Math.round(780*(1+.08*d)/10)*10,bonus:Math.round((dm*1.17+kg*39+size*65)*m*f/10)*10,
    par:Math.round((dm*.244+10)*(tr.includes("u")?.75:1)),q:100,time:0,picked:false,ev:E.n};}
let visited=false,acc=0;
function tick(dt){parTick(dt);acc+=dt;if(acc<1)return;acc=0;
  if(!BT&&!visited&&inArea(pl.x,pl.y)){visited=true;const ev=S.evs||(S.evs={});const first=!ev[E.id];ev[E.id]=(ev[E.id]||0)+1;
    say(`🎐 ${E.n}に来た！ ${E.desc}${first?"（図鑑に記録）":""}`,4);save();}}
function draw(t){parDraw(t);SIGN.visible=Math.hypot(cen[0]-cam.position.x,cen[1]-cam.position.z)<700*U;}
function miniDraw(dot,now){dot({x:cen[0],y:cen[1]},"#ff4fa3",3+(Math.floor(now/400)%2));if(PAR)dot({x:PAR.x,y:PAR.y},"#ffd000",3);}
function mapDraw(m,k){m.fillStyle="rgba(255,79,163,.18)";m.strokeStyle="#ff4fa3";m.lineWidth=2;m.beginPath();m.arc(cen[0]/T*k,cen[1]/T*k,R/T*k,0,7);m.fill();m.stroke();
  m.font="bold 12px sans-serif";m.textAlign="center";m.fillStyle="#c2185b";m.fillText("🎐"+E.n,cen[0]/T*k,cen[1]/T*k-R/T*k-4);
  if(PAR){m.fillStyle="#ffd000";m.strokeStyle="#2b2a33";m.beginPath();m.arc(PAR.x/T*k,PAR.y/T*k,4,0,7);m.fill();m.stroke();}}
const info=()=>`<p style="background:#ffe9f3;border-radius:8px;padding:6px 8px">🎐 今日の浅草：<b>${E.n}</b>${REAL?"（本日開催！ お祭りの依頼は報酬1.6倍）":"（ゲームの中で開催中。お祭りの依頼は報酬1.3倍）"}<br><small>${E.desc}。地図のピンクの丸が会場です。本物は${E.when}。</small></p>`;
// お祭りカレンダー
VIEWS.events=()=>{const ev=S.evs||{};return `<h2>浅草のお祭り</h2>${info()}<p>お祭りは本物の開催日にあわせて開かれます。ほかの日は、ゲームの中で日替わりです。会場に行くと記録されます。</p>`+
  EVS.map(e=>`<div class="row"><span><b>${ev[e.id]?"✅ ":""}${e.n}</b>　<small>${e.when}</small><br><small>${e.desc}</small></span></div>`).join("")+`<div class="row"><span></span><button data-a="close">閉じる</button></div>`;};
{const m0=VIEWS.menu;VIEWS.menu=()=>m0().replace('<h3>遊び方</h3>',info()+'<h3>遊び方</h3>').replace('<button data-a="photo" class="sub">📷 写真を撮る</button>','<button data-a="photo" class="sub">📷 写真を撮る</button><button data-a="events" class="sub">🎐 お祭り</button>');}
if(view==="menu")show("menu");
setTimeout(()=>{if(!BT)say(`🎐 今日の浅草は「${E.n}」！ 地図のピンクの丸が会場です`,4);},7000);
function click(a){if(a==="events"){show("events");return true;}return false;}
return {click,E,REAL,tick,draw,miniDraw,mapDraw,blockCar,spawnPos,offer,inArea,get par(){return PAR;},stalls:STALLS};
})();
