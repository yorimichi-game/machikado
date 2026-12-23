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
CATI.event=E.items;
{const n=STALLS.length,o=new THREE.Object3D(),wood=mat("#9a6a3f"),cl=new THREE.Color();
 const ctr=new THREE.InstancedMesh(new THREE.BoxGeometry(2.4,.95,1.1),wood,n),post=new THREE.InstancedMesh(new THREE.BoxGeometry(.09,2.4,.09),wood,n*4),
   roof=new THREE.InstancedMesh(new THREE.BoxGeometry(2.8,.08,1.7),new THREE.MeshLambertMaterial(),n),nor=new THREE.InstancedMesh(new THREE.PlaneGeometry(2.6,.5),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),n),
   lan=new THREE.InstancedMesh(new THREE.CylinderGeometry(.17,.17,.38,12),new THREE.MeshBasicMaterial({color:"#ff5a3a"}),n*3),band=new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.13,.46,10),mat("#2b2a33"),n*3),
   ware=new THREE.InstancedMesh(new THREE.BoxGeometry(.3,.3,.3),new THREE.MeshLambertMaterial(),n*6);
 const put=(im,i,s,lx,ly,lz,sx=1,sy=1,sz=1)=>{const c=Math.cos(s.a),sn=Math.sin(s.a);o.position.set(s.x+(lx*c-lz*sn)*U,gy(s.x,s.y)+ly*U,s.y+(lx*sn+lz*c)*U);o.rotation.set(0,Math.PI/2-s.a,0);o.scale.set(U*sx,U*sy,U*sz);o.updateMatrix();im.setMatrixAt(i,o.matrix);};
 const WC=["#e84a5f","#ffd84d","#4a90d9","#f2f2f2","#7bc96f","#ff9f40"];
 STALLS.forEach((s,i)=>{put(ctr,i,s,.55,.48,0);[[-.05,-1.2],[-.05,1.2],[1.1,-1.2],[1.1,1.2]].forEach(([a,b],k)=>put(post,i*4+k,s,a,1.2,b));
   put(roof,i,s,.5,2.42,0);roof.setColorAt(i,cl.set(i%2?"#f2f2f2":E.col));put(nor,i,s,1.12,2.1,0);nor.setColorAt(i,cl.set(E.col));
   for(let k=0;k<3;k++){put(lan,i*3+k,s,1.25,1.95,(k-1)*.95);put(band,i*3+k,s,1.25,1.95,(k-1)*.95,1,1,1);}
   for(let k=0;k<6;k++){put(ware,i*6+k,s,.75+(k%2)*.3,1.1,-.9+Math.floor(k/2)*.9);ware.setColorAt(i*6+k,cl.set(WC[(i+k)%WC.length]));}});
 [ctr,post,roof,nor,lan,band,ware].forEach(m=>{m.frustumCulled=false;if(m.instanceColor)m.instanceColor.needsUpdate=true;scene.add(m);});}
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
  // 人（体＋頭）。神輿は担ぎ手、サンバは踊り手、時代行列は昔の衣装
  const body=new THREE.InstancedMesh(new THREE.CylinderGeometry(.2,.24,1.1,8),new THREE.MeshLambertMaterial(),N),head=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,10,8),mat("#e7b48c"),N),
    hat=new THREE.InstancedMesh(kind==="samba"?new THREE.ConeGeometry(.28,.7,8):new THREE.CylinderGeometry(.15,.15,.09,10),new THREE.MeshLambertMaterial(),N),legs=new THREE.InstancedMesh(new THREE.BoxGeometry(.28,.75,.18),mat("#2b2a33"),N);
  const cl=new THREE.Color(),SAM=["#ff3b7f","#ffd000","#00c2a8","#9b4dff","#ff7a00","#2fb5e8"],JID=["#8a3b4a","#2c3e66","#c9a227","#3f6b5a","#e8e1d0","#5b2a6e"];
  for(let i=0;i<N;i++){body.setColorAt(i,cl.set(kind==="mikoshi"?(i%3?"#1f3f78":"#f2f2f2"):kind==="samba"?SAM[i%SAM.length]:JID[i%JID.length]));hat.setColorAt(i,cl.set(kind==="mikoshi"?"#f2f2f2":kind==="samba"?SAM[(i+2)%SAM.length]:"#2b2a33"));}
  [body,head,hat,legs].forEach(m=>{m.frustumCulled=false;scene.add(m);});PAR.im={body,head,hat,legs};
  // 神輿（黒い台・金色の胴・屋根・てっぺんの鳳凰）と担ぎ棒
  if(kind==="mikoshi"||kind==="jidai"){const mk=new THREE.Group(),gold=new THREE.MeshPhongMaterial({color:"#d9a400",shininess:60,specular:"#fff2b0"}),blk=mat("#1d1a17");
    const bx=(w,h,d,m,y)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.y=y;mk.add(b);return b;};
    bx(1.5,.25,1.5,blk,1.25);bx(1.1,.7,1.1,gold,1.7);const rf=new THREE.Mesh(new THREE.ConeGeometry(1.15,.7,4),blk);rf.rotation.y=Math.PI/4;rf.position.y=2.4;mk.add(rf);
    const top=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),gold);top.position.y=2.85;mk.add(top);
    [-.55,.55].forEach(z=>{const p_=new THREE.Mesh(new THREE.BoxGeometry(4.6,.12,.12),mat("#c9b48c"));p_.position.set(0,1.15,z);mk.add(p_);});
    if(kind==="jidai"){mk.scale.set(.8,.8,.8);}
    mk.scale.multiplyScalar(U);g.add(mk);PAR.mk=mk;}}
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
  const {body,head,hat,legs}=P.im;
  for(let i=0;i<P.N;i++){let lx,lz;
    if(P.kind==="mikoshi"){if(i<16){lx=(Math.floor(i/2)-3.5)*.56;lz=(i%2?1:-1)*.85;}else{lx=3.1;lz=(i%2?1:-1)*.6;}}
    else{const col=i%3,row=Math.floor(i/3);lx=-row*1.6;lz=(col-1)*1.4;}
    const jump=P.kind==="samba"?Math.abs(Math.sin(t*6+i))*.25:P.kind==="mikoshi"?bob:0,sway=P.kind==="samba"?Math.sin(t*3+i)*.4:0;
    const x=P.x+(lx*c-lz*s)*U,z=P.y+(lx*s+lz*c)*U,yy=gy(x,z)+jump*U;
    OBJ.rotation.set(0,-P.a+sway,0);OBJ.scale.set(U,U,U);
    OBJ.position.set(x,yy+.38*U,z);OBJ.updateMatrix();legs.setMatrixAt(i,OBJ.matrix);
    OBJ.position.set(x,yy+1.2*U,z);OBJ.updateMatrix();body.setMatrixAt(i,OBJ.matrix);
    OBJ.position.set(x,yy+1.88*U,z);OBJ.updateMatrix();head.setMatrixAt(i,OBJ.matrix);
    OBJ.position.set(x,yy+(P.kind==="samba"?2.3:2.0)*U,z);OBJ.updateMatrix();hat.setMatrixAt(i,OBJ.matrix);}
  for(const k in P.im)P.im[k].instanceMatrix.needsUpdate=true;}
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
