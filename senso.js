/* 浅草寺の境内（雷門・仲見世・宝蔵門・本堂・五重塔・二天門・浅草神社・伝法院など）。
   位置・大きさ・高さは PLATEAU の実データに合わせ、形はすべてこのゲーム用に計算でつくる */
const SROT=-.085,SV={ver:"#c43a22",vdk:"#8f2716",wht:"#f1ead9",grn:"#2f6f57",gld:"#d9ad42",til:"#8b9298",stn:"#c9c3b5",stl:"#aaa598",wod:"#6b4a34",wdk:"#3a2a20",blk:"#1d1714",cop:"#8fbfa8",brz:"#5b5a45"};
const SGATES=[{x:754,z:677,r:SROT,hw:2.35,hd:7.5},{x:779.3,z:366.5,r:SROT,hw:5.7,hd:11},{x:862,z:314.5,r:Math.PI/2-.19,hw:1.9,hd:7.5}];
const nkW=z=>761.8-.0785*(z-511.5),nkE=z=>772.7-.0785*(z-512.5);
function SENSO_SKIP(x,z){return z>489&&z<667&&(Math.abs(x-nkW(z))<3.8||Math.abs(x-nkE(z))<3.8);}
// 門の下をくぐれるように、門の通り道のマスを「通れる」に変える
function sensoOpen(GRID,COLS){for(const g of SGATES){const c=Math.cos(g.r),s=Math.sin(g.r);for(let j=Math.floor(g.z-14);j<g.z+14;j++)for(let i=Math.floor(g.x-14);i<g.x+14;i++){const dx=i+.5-g.x,dz=j+.5-g.z,lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lx)<g.hw&&Math.abs(lz)<g.hd&&GRID[j*COLS+i]===0)GRID[j*COLS+i]=8;}}}

function SG(){const P=[],N=[],Cc=[],L=[],cl=new THREE.Color(),cache={};
 const rgb=c=>cache[c]||(cache[c]=(cl.set(c),[cl.r,cl.g,cl.b]));
 const g={n:0,
  tri(a,b,c,na,nb,nc,col,l,ua,ub,uc,ka,kb,kc){const q=rgb(col);P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);N.push(...na,...nb,...nc);for(const k of [ka,kb,kc])Cc.push(q[0]*k,q[1]*k,q[2]*k);L.push(ua[0],ua[1],l,ub[0],ub[1],l,uc[0],uc[1],l);},
  // 四角：a→b→c→d は、おもてから見て左下・右下・右上・左上
  quad(a,b,c,d,col,l,uv,ao){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const m=Math.hypot(...n)||1;n=n.map(x=>x/m);
    if(!uv){const w=Math.hypot(...u)/2,h=Math.hypot(...v)/2;uv=[[0,0],[w,0],[w,h],[0,h]];}ao=ao||[1,1,1,1];
    g.tri(a,b,c,n,n,n,col,l,uv[0],uv[1],uv[2],ao[0],ao[1],ao[2]);g.tri(a,c,d,n,n,n,col,l,uv[0],uv[2],uv[3],ao[0],ao[2],ao[3]);},
  box(x,y,z,w,h,d,col,l,o){o=o||{};l=l??10;const X=w/2,Z=d/2,c=Math.cos(o.ry||0),s=Math.sin(o.ry||0),p=(a,b,e)=>[x+a*c+e*s,y+b,z-a*s+e*c],b0=o.b??1,b1=o.t??1,A=[b0,b0,b1,b1],R=o.uv;
    g.quad(p(-X,0,Z),p(X,0,Z),p(X,h,Z),p(-X,h,Z),col,l,R,A);g.quad(p(X,0,-Z),p(-X,0,-Z),p(-X,h,-Z),p(X,h,-Z),col,l,R,A);
    const l2=R?10:l;g.quad(p(X,0,Z),p(X,0,-Z),p(X,h,-Z),p(X,h,Z),col,l2,null,A);g.quad(p(-X,0,-Z),p(-X,0,Z),p(-X,h,Z),p(-X,h,-Z),col,l2,null,A);
    if(!o.nt)g.quad(p(-X,h,Z),p(X,h,Z),p(X,h,-Z),p(-X,h,-Z),col,l2,null,[b1,b1,b1,b1]);if(y>.4&&!o.nb)g.quad(p(-X,0,-Z),p(X,0,-Z),p(X,0,Z),p(-X,0,Z),col,l2,null,[.6,.6,.6,.6]);},
  // 回転体：[半径,高さ] の並び。uv を渡すと、絵を前後に1枚ずつ巻く
  lathe(x,y,z,pr,col,l,seg,R,ao){const pt=(a,k)=>[x+Math.sin(a)*pr[k][0],y+pr[k][1],z+Math.cos(a)*pr[k][0]],m=pr.length-1;
    for(let k=0;k<m;k++){const dr=pr[k+1][0]-pr[k][0],dy=pr[k+1][1]-pr[k][1],q=Math.hypot(dr,dy)||1,ny=-dr/q,nr=dy/q;for(let i=0;i<seg;i++){const a=i/seg*6.28319-1.5708,b=(i+1)/seg*6.28319-1.5708,na=[Math.sin(a)*nr,ny,Math.cos(a)*nr],nb=[Math.sin(b)*nr,ny,Math.cos(b)*nr];
      let ua,ub,v0=pr[k][1]/2,v1=pr[k+1][1]/2;if(R){const h=pr[m][1]-pr[0][1];ua=R[0]+R[2]*((i/seg*2)%1);ub=ua+R[2]*2/seg;v0=R[1]+R[3]*(pr[k][1]-pr[0][1])/h;v1=R[1]+R[3]*(pr[k+1][1]-pr[0][1])/h;}else{ua=a*pr[k][0]/2;ub=b*pr[k][0]/2;}
      const A=ao?ao[k]:1,B=ao?ao[k+1]:1;g.tri(pt(a,k),pt(b,k),pt(b,k+1),na,nb,nb,col,l,[ua,v0],[ub,v0],[ub,v1],A,A,B);g.tri(pt(a,k),pt(b,k+1),pt(a,k+1),na,nb,na,col,l,[ua,v0],[ub,v1],[ua,v1],A,B,B);}}},
  cyl(x,y,z,r,h,col,l,seg,b0,b1){g.lathe(x,y,z,[[r,0],[r,h]],col,l??11,seg||8,null,[b0??1,b1??1]);},
  // なめらかな曲面
  surf(f,ns,nt,col,l,uv,ao,flip){const A=[],e=1e-3;for(let j=0;j<=nt;j++)for(let i=0;i<=ns;i++){const s=i/ns,t=j/nt,p=f(s,t),s1=s>.5?s-e:s+e,t1=t>.5?t-e:t+e,p1=f(s1,t),p2=f(s,t1),k=(s>.5?-1:1)*(t>.5?-1:1),u=[p1[0]-p[0],p1[1]-p[1],p1[2]-p[2]],v=[p2[0]-p[0],p2[1]-p[1],p2[2]-p[2]];
      let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const m=(Math.hypot(...n)||1)*k*(flip?-1:1);A.push([p,n.map(x=>x/m),uv(s,t,p),ao?ao(s,t):1]);}
    for(let j=0;j<nt;j++)for(let i=0;i<ns;i++){const a=A[j*(ns+1)+i],b=A[j*(ns+1)+i+1],c=A[(j+1)*(ns+1)+i+1],d=A[(j+1)*(ns+1)+i],T=(p,q,r)=>g.tri(p[0],q[0],r[0],p[1],q[1],r[1],col,l,p[2],q[2],r[2],p[3],q[3],r[3]);if(flip){T(a,c,b);T(a,d,c);}else{T(a,b,c);T(a,c,d);}}},
  // 折れ線にそった角材
  tube(pts,w,h,col,l,dy){l=l??10;for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[2]-a[2],m=Math.hypot(dx,dz)||1,nx=-dz/m*w/2,nz=dx/m*w/2,y0=dy||0,A=(p,s,u)=>[p[0]+nx*s,p[1]+y0+u*h,p[2]+nz*s];
     g.quad(A(a,1,0),A(b,1,0),A(b,1,1),A(a,1,1),col,l);g.quad(A(b,-1,0),A(a,-1,0),A(a,-1,1),A(b,-1,1),col,l);g.quad(A(a,1,1),A(b,1,1),A(b,-1,1),A(a,-1,1),col,l);g.quad(A(a,-1,0),A(b,-1,0),A(b,1,0),A(a,1,0),col,l,null,[.6,.6,.6,.6]);
     if(i===0)g.quad(A(a,-1,0),A(a,1,0),A(a,1,1),A(a,-1,1),col,l);if(i===pts.length-2)g.quad(A(b,1,0),A(b,-1,0),A(b,-1,1),A(b,1,1),col,l);}},
  geo(){const q=new THREE.BufferGeometry();q.setAttribute("position",new THREE.Float32BufferAttribute(P,3));q.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));q.setAttribute("color",new THREE.Float32BufferAttribute(Cc,3));q.setAttribute("uvl",new THREE.Float32BufferAttribute(L,3));return q;}};
 return g;}

/* ---- 反りのある瓦屋根（入母屋・切妻・寄棟・裳階） ----
   hw,hd:軒先までの半分の幅と奥行 y:軒の高さ rise:棟までの高さ tg:妻の始まり(0=切妻,1=寄棟) tm:どこまで描くか bw,bd:壁の半分の大きさ */
function sRoof(g,o){const {hw,hd,y,rise}=o,tg=o.tg??.35,tm=o.tm??1,a=o.a??.55,lf=o.lift??.5,th=o.th??.32,col=o.col||SV.til,l=o.l??5,tr=o.trim||SV.ver,gov=o.gov??.9,k=o.k??1,x0=o.x||0,z0=o.z||0,Xg=hw-hd*tg;
  const Y=t=>rise*(a*t+(1-a)*t*t),lift=(s,t)=>lf*Math.pow(Math.abs(s),4)*Math.pow(1-t,2),sl=t=>Math.hypot(hd*t,Y(t))/2,p=(x,yy,z)=>[x0+x,y+yy,z0+z],ns=Math.max(8,Math.round(hw/1.6)),AO=(s,t)=>.86+.14*t;
  const te=Math.min(tg,tm);
  if(te>0)for(const f of [1,-1]){
    g.surf((s,t)=>{t*=te;s=s*2-1;return p((hw-hd*t)*s*f,Y(t)+lift(s,t),hd*(1-t)*f);},ns,te>.6?7:4,col,l,(s,t,q)=>[(q[0]-x0)*f/2,sl(t*te)],AO);
    g.surf((s,t)=>{t*=te;s=s*2-1;return p((hw-hd*t)*f,Y(t)+lift(s,t),-hd*(1-t)*s*f);},Math.max(6,Math.round(hd/1.6)),te>.6?7:4,col,l,(s,t,q)=>[-(q[2]-z0)*f/2,sl(t*te)],AO);
    for(const e of [1,-1]){const R=[];for(let i=0;i<=6;i++){const t=te*i/6;R.push(p((hw-hd*t)*f,Y(t)+lift(1,t)-.05,hd*(1-t)*e));}g.tube(R,.34*k,.36*k,"#767c82",5);}}
  if(tg<1&&tm>=1){const X=Xg+(tg>0?gov:0);for(const f of [1,-1]){
     g.surf((s,t)=>{t=tg+(1-tg)*t;s=s*2-1;return p(X*s*f,Y(t)+(tg>0?0:lift(s,t))+Math.pow(Math.abs(s),6)*.18*k,hd*(1-t)*f);},ns,6,col,l,(s,t,q)=>[(q[0]-x0)*f/2,sl(tg+(1-tg)*t)],AO);
     const xw=(Xg-(tg>0?.2:gov))*f;for(let i=0;i<5;i++){const t1=tg+(1-tg)*i/5,t2=tg+(1-tg)*(i+1)/5,z1=hd*(1-t1)*.97,z2=hd*(1-t2)*.97,q=[p(xw,Y(t1)-.12,z1*f),p(xw,Y(t1)-.12,-z1*f),p(xw,Y(t2)-.12,-z2*f),p(xw,Y(t2)-.12,z2*f)];g.quad(...q,o.gab||SV.wht,10,null,[.85,.85,.7,.7]);}
     const zt=hd*(1-tg),hh=rise-Y(tg);for(const q of [-.5,-.25,0,.25,.5])g.box(x0+xw+f*.06,y+Y(tg)-.1,z0+q*zt,.14,hh*(1-Math.abs(q))*(.72),.2*k,tr,11,{t:.7});for(const q of [.05,.36])g.box(x0+xw+f*.1,y+Y(tg)+hh*q,z0,.16,.24*k,zt*2*(1-q)*.86,tr,11,{t:.8});
     for(const e of [1,-1]){const R=[],D=[];for(let i=0;i<=7;i++){const t=tg+(1-tg)*i/7,z=hd*(1-t)*e;R.push(p(X*f,Y(t)+.12*k-.62*k,z));D.push(p((X-.45*k)*f,Y(t)+.02,z));}g.tube(R,.16,.55*k,tr,11);g.tube(D,.3*k,.34*k,"#767c82",5);}
     g.box(x0+(X+.08)*f,y+rise-1.15*k,z0,.12,.95*k,.5*k,SV.gld,10);
    }
    // 大棟と鬼瓦
    const Rg=[];for(let i=0;i<=8;i++){const s=i/4-1;Rg.push(p((X-.05)*s,rise-.12+Math.pow(Math.abs(s),4)*.22*k,0));}g.tube(Rg,.52*k,.82*k,"#7a8086",5);g.tube(Rg.map(q=>[q[0],q[1]+.82*k,q[2]]),.36*k,.2*k,"#5f656b",10);
    for(const f of [1,-1]){g.box(x0+(X-.05)*f,y+rise-.15,z0,.3*k,1.25*k,.95*k,"#6b7177",10);g.box(x0+(X-.18)*f,y+rise+1.0*k,z0,.26*k,.75*k,.3*k,"#6b7177",10);}}
  else if(tg>=1&&tm>=1&&hw-hd>.6){const R=[p(-(hw-hd),rise-.1,0),p(hw-hd,rise-.1,0)];g.tube(R,.5*k,.75*k,"#7a8086",5);}
  // 軒先の厚みと、軒裏（たる木）
  const bw=o.bw??hw*.72,bd=o.bd??hd*.72,tgo=tg===0;
  for(const f of [1,-1]){const E=(s,u)=>p(hw*s*f,lift(s,0)-u,hd*f),I=s=>p(bw*s*f,-th+(hd-bd)*.10,bd*f),E2=(s,u)=>p(hw*f,lift(s,0)-u,-hd*s*f),I2=s=>p(bw*f,-th+(hw-bw)*.10,-bd*s*f);
    for(let i=0;i<ns;i++){const s1=i/ns*2-1,s2=(i+1)/ns*2-1,u1=hw*s1/2,u2=hw*s2/2,v=(hd-bd)/2;g.quad(E(s1,th),E(s2,th),E(s2,0),E(s1,0),"#d8cfba",7,[[u1,0],[u2,0],[u2,.14],[u1,.14]],[.75,.75,1,1]);
      g.quad(I(s1),I(s2),E(s2,th),E(s1,th),tr,7,[[u1,0],[u2,0],[u2,v],[u1,v]],[.50,.50,.80,.80]);
      if(!tgo){const w1=hd*s1/2,w2=hd*s2/2,v2=(hw-bw)/2;g.quad(E2(s1,th),E2(s2,th),E2(s2,0),E2(s1,0),"#d8cfba",7,[[w1,0],[w2,0],[w2,.14],[w1,.14]],[.75,.75,1,1]);g.quad(I2(s1),I2(s2),E2(s2,th),E2(s1,th),tr,7,[[w1,0],[w2,0],[w2,v2],[w1,v2]],[.50,.50,.80,.80]);}}
    {const cb=(o.cb??1.25)*Math.max(.6,k),yi=-th+(hd-bd)*.10,yj=-th+(hw-bw)*.10,m=bw*f,n=bd*f,b=Math.max(yi,yj)+.02;g.quad(p(-m,b-cb,n),p(m,b-cb,n),p(m,b,n),p(-m,b,n),tr,11,null,[.5,.5,.38,.38]);g.quad(p(m,b-cb,n),p(m,b-cb,-n),p(m,b,-n),p(m,b,n),tr,11,null,[.5,.5,.38,.38]);}
    if(tgo)for(const e of [1,-1])g.quad(p(bw*f*e,-th,0),p(hw*f*e,-th,0),p(hw*f*e,-th,hd*f),p(bw*f*e,-th,hd*f),tr,7,null,[.4,.6,.7,.5]);}}

/* ---- 柱・壁・組物 ---- */
function sBody(g,o){const {hw,hd,y0,y1}=o,H=y1-y0,x0=o.x||0,z0=o.z||0,nx=o.nx||5,nz=o.nz||4,pc=o.post||SV.ver,r=o.r||.24,wl=o.wall||SV.wht,br=o.br??1,open=o.open||(()=>null),lat=o.lat||SV.grn,lo=o.low||pc;
  const side=(n,L,f)=>{for(let i=0;i<n;i++){const a=-L+2*L*i/n,b=-L+2*L*(i+1)/n,k=f.key,m=open(k,i,n);const P=(u,y,e)=>f.p(u,y0+y,e||0);if(m==="none")continue;
      const q=(ya,yb,c,l,A,e,uv)=>g.quad(P(a,ya,e),P(b,ya,e),P(b,yb,e),P(a,yb,e),c,l,uv,A);
      if(m==="dark"){q(0,H*.74,"#1c120e",10,[1.2,1.2,.6,.6],-.8);q(H*.74,H,wl,10,[.8,.8,.58,.58]);}
      else if(m&&m.uv){q(0,H*.74,m.c||"#ffffff",m.l,[.95,.95,.7,.7],0,m.uv);q(H*.74,H,wl,10,[.8,.8,.58,.58]);}
      else if(m==="wall"){q(0,H,wl,0,[.95,.95,.6,.6]);}
      else{q(0,H*.28,lo,11,[.9,.9,.95,.95]);q(H*.28,H*.74,lat,7,[.95,.95,.75,.75]);q(H*.74,H,wl,10,[.8,.8,.58,.58]);}}};
  side(nx,hw,{key:"f",p:(u,y,e)=>[x0+u,y,z0+hd+e]});side(nx,hw,{key:"b",p:(u,y,e)=>[x0-u,y,z0-hd-e]});side(nz,hd,{key:"r",p:(u,y,e)=>[x0+hw+e,y,z0-u]});side(nz,hd,{key:"l",p:(u,y,e)=>[x0-hw-e,y,z0+u]});
  const posts=[];for(let i=0;i<=nx;i++)for(const s of [1,-1])posts.push([-hw+2*hw*i/nx,hd*s,0,s]);for(let i=1;i<nz;i++)for(const s of [1,-1])posts.push([hw*s,-hd+2*hd*i/nz,s,0]);
  for(const [x,z] of posts)g.cyl(x0+x,y0,z0+z,r,H,pc,11,8,.95,.62);
  const ring=(y,e,h,d,c,k)=>{for(const s of [1,-1]){g.box(x0,y,z0+(hd+e)*s,(hw+e)*2+d,h,d,c,11,{b:k,t:k});g.box(x0+(hw+e)*s,y,z0,d,h,(hd+e)*2-d,c,11,{b:k,t:k});}};
  if(!o.noBeam){ring(y0+H*.74-.02,.06,.26*(o.bs||1),.3,pc,.78);ring(y1-.28,.05,.28,.34,pc,.62);if(!o.openLow)ring(y0+.05,.05,.24,.3,pc,.95);}
  if(br>0){ring(y1+.62*br,.55*br,.26*br,.3*br,pc,.62);ring(y1,-.02,.9*br,.05,SV.wht,.55);
    for(const [x,z,ux,uz] of posts)for(let q=0;q<3;q++){const w=(.42+q*.34)*br,e=q*.26*br,cor=Math.abs(Math.abs(x)-hw)<.01&&uz;g.box(x0+x+ux*e+(cor?Math.sign(x)*e:0),y1+q*.24*br,z0+z+uz*e,ux?.3*br+e:w,.2*br,uz?.3*br+e:w,q===1?SV.gld:pc,10,{b:.62,t:.72});}}}
// 高欄（手すり）
function sRail(g,x0,z0,hw,hd,y,c,gapF,h){h=h||.95;const S=(ax,az,bx,bz)=>{const l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(l/2.2));for(const q of [.32,.66,1])g.tube([[ax,y+h*q-.08,az],[bx,y+h*q-.08,bz]],.09,.09,c,11);for(let i=0;i<=n;i++)g.box(ax+(bx-ax)*i/n,y,az+(bz-az)*i/n,.15,h+.12,.15,c,11);};
  if(gapF){S(x0-hw,z0+hd,x0-gapF,z0+hd);S(x0+gapF,z0+hd,x0+hw,z0+hd);}else S(x0-hw,z0+hd,x0+hw,z0+hd);S(x0-hw,z0-hd,x0+hw,z0-hd);S(x0-hw,z0-hd,x0-hw,z0+hd);S(x0+hw,z0-hd,x0+hw,z0+hd);}
// ちょうちん
function sLan(g,x,y,z,r,h,R,seg){const pr=[];for(let i=0;i<=10;i++){const t=i/10;pr.push([r*(.72+.28*Math.pow(Math.sin(Math.PI*(.06+.88*t)),.55)),h*t]);}g.lathe(x,y,z,pr,"#ffffff",300,seg||20,R,[.62,.78,.9,1,1,1,.98,.92,.84,.74,.62]);
  g.lathe(x,y-h*.10,z,[[r*.05,0],[r*.70,0],[r*.76,h*.02],[r*.76,h*.11]],SV.blk,10,seg||20);g.lathe(x,y-h*.07,z,[[r*.78,0],[r*.78,h*.03]],SV.gld,10,seg||20);g.lathe(x,y+h*.99,z,[[r*.76,0],[r*.76,h*.09],[r*.5,h*.12],[0,h*.12]],SV.blk,10,seg||20);g.cyl(x,y+h*1.1,z,.05,h*.35,"#2a2a2a",10,6);}
const SLR={kami:[0,.5,.25,.5],hozo:[.25,.5,.25,.5],kan:[.5,.5,.25,.5],hono:[.75,.5,.25,.5],p1:[0,0,.25,.2],p2:[.25,0,.25,.2],p3:[.5,0,.25,.2],fu:[0,.2167,.125,.2833],ra:[.125,.2167,.125,.2833],n1:[.25,.2167,.125,.2833],n2:[.375,.2167,.125,.2833],st:[.5,.2167,.25,.2833],om:[.75,0,.25,.5]};
const ruv=R=>[[R[0],R[1]],[R[0]+R[2],R[1]],[R[0]+R[2],R[1]+R[3]],[R[0],R[1]+R[3]]],tuv=(n)=>[[0,0],[n||1,0],[n||1,1],[0,1]];
function sPlaque(g,x,y,z,w,R){g.box(x,y,z,w,w*.4,.18,"#ffffff",300,{uv:ruv(R)});}

/* ---- 名所ごとの形（前がz+＝南） ---- */
const SB={
 kaminari(g){ // 雷門：切妻の八脚門。左右に風神・雷神、まん中に大ちょうちん
  g.box(0,-.4,0,14,.47,9,"#837f77",8);const y0=.07,y1=6.5;
  for(const x of [-5.7,-2.6,2.6,5.7])for(const z of [-2.9,0,2.9]){g.cyl(x,y0,z,.30,y1-y0,SV.ver,11,10,.95,.6);g.cyl(x,y0,z,.42,.22,SV.stn,10,10);}
  for(const s of [-1,1]){const xi=2.6*s,xo=5.7*s,xc=4.15*s;for(const f of [1,-1]){const z=2.75*f,a=f*s>0?[xi,xo]:[xo,xi],L=Math.min(xi,xo),Rr=Math.max(xi,xo),q=(ya,yb,c,l,A,uv)=>f>0?g.quad([L,ya,z],[Rr,ya,z],[Rr,yb,z],[L,yb,z],c,l,uv,A):g.quad([Rr,ya,z],[L,ya,z],[L,yb,z],[Rr,yb,z],c,l,uv,A);
      q(y0,1.5,SV.ver,11,[.9,.9,1,1]);if(f>0)q(1.5,5.0,"#ffffff",300,[.85,.85,.62,.62],ruv(s>0?SLR.fu:SLR.ra));else q(1.5,5.0,SV.grn,7,[.9,.9,.65,.65]);q(5.0,y1,SV.wht,10,[.75,.75,.5,.5]);for(const yy of [1.4,4.95])g.box(xc,yy,z+.08*f,3.3,.24,.2,SV.ver,11,{t:.85});}
    for(const e of [-1,1]){const x=e>0?xo:xi,o=e*s>0?1:-1;const p=(z,y)=>[x+.02*o,y,z];const A=o>0?[p(2.9,y0),p(-2.9,y0),p(-2.9,5),p(2.9,5)]:[p(-2.9,y0),p(2.9,y0),p(2.9,5),p(-2.9,5)];g.quad(...A,SV.ver,11,null,[.9,.9,.65,.65]);const B=o>0?[p(2.9,5),p(-2.9,5),p(-2.9,y1),p(2.9,y1)]:[p(-2.9,5),p(2.9,5),p(2.9,y1),p(-2.9,y1)];g.quad(...B,SV.wht,10,null,[.7,.7,.5,.5]);}}
  for(const z of [-2.9,0,2.9]){g.box(0,6.2+(z?0:.1),z,11.8,.36,.34,SV.ver,11,{b:.6,t:.6});for(const s of [-1,1])g.box(4.15*s,5.0,z,3.3,.42,.34,SV.ver,11,{b:.72,t:.72});}for(const x of [-5.7,-2.6,2.6,5.7])g.box(x,6.2,0,.34,.36,5.8,SV.ver,11,{b:.6,t:.6});
  for(let i=0;i<7;i++)for(const s of [1,-1])for(let q=0;q<3;q++)g.box(-5.7+i*1.9,6.55+q*.24,s*(2.9+q*.3),.42+q*.32,.2,.36+q*.3,q===1?SV.gld:SV.ver,10,{b:.62,t:.72});
  g.quad([-6,6.5,2.6],[6,6.5,2.6],[6,7.4,2.6],[-6,7.4,2.6],SV.wht,10,null,[.6,.6,.45,.45]);g.quad([6,6.5,-2.6],[-6,6.5,-2.6],[-6,7.4,-2.6],[6,7.4,-2.6],SV.wht,10,null,[.6,.6,.45,.45]);g.quad([-5.9,6.9,-2.9],[5.9,6.9,-2.9],[5.9,6.9,2.9],[-5.9,6.9,2.9],SV.vdk,7,null,[.45,.45,.45,.45]);
  sRoof(g,{hw:8.8,hd:6.25,y:7.35,rise:3.75,tg:0,gov:2.6,lift:.45,bw:6.2,bd:3.6,k:.95});sLan(g,0,2.3,.3,1.68,3.35,SLR.kami,28);sPlaque(g,0,6.2,3.8,2.5,SLR.p1);
  for(const s of [-1,1])sLan(g,s*4.15,5.05,3.6,.33,.8,SLR.hono,12);},
 hozo(g){ // 宝蔵門：二重の楼門。仁王・大ちょうちん・銅の灯籠・裏に大わらじ
  g.box(0,-.4,0,25,.48,11.6,"#837f77",8);const y0=.08,y1=7.0,XP=[-10.4,-6.3,-2.2,2.2,6.3,10.4];
  for(const x of XP)for(const z of [-4,0,4]){g.cyl(x,y0,z,.36,y1-y0,SV.ver,11,10,.95,.6);g.cyl(x,y0,z,.5,.24,SV.stn,10,10);}
  for(const s of [-1,1]){const a=6.3*s,b=10.4*s,L=Math.min(a,b),Rr=Math.max(a,b);for(const f of [1,-1]){const z=3.85*f,q=(ya,yb,c,l,A,uv)=>f>0?g.quad([L,ya,z],[Rr,ya,z],[Rr,yb,z],[L,yb,z],c,l,uv,A):g.quad([Rr,ya,z],[L,ya,z],[L,yb,z],[Rr,yb,z],c,l,uv,A);
      q(y0,1.6,SV.ver,11,[.9,.9,1,1]);if(f>0)q(1.6,5.5,"#ffffff",300,[.85,.85,.6,.6],ruv(s>0?SLR.n1:SLR.n2));else q(1.6,5.5,SV.ver,11,[.9,.9,.65,.65]);q(5.5,y1,SV.wht,10,[.72,.72,.5,.5]);g.box((a+b)/2,1.5,z+.08*f,4.2,.26,.22,SV.ver,11);}
    for(const [x,o] of [[a,-s],[b,s]]){const p=(z,y)=>[x+.02*o,y,z],Q=(ya,yb,c,l,A)=>o>0?g.quad(p(4,ya),p(-4,ya),p(-4,yb),p(4,yb),c,l,null,A):g.quad(p(-4,ya),p(4,ya),p(4,yb),p(-4,yb),c,l,null,A);Q(y0,5.5,SV.ver,11,[.9,.9,.65,.65]);Q(5.5,y1,SV.wht,10,[.7,.7,.5,.5]);}
    // 大わらじ
    g.surf((u,v)=>{const t=v*Math.PI*2,w=.95*(1-.18*Math.sin(u*Math.PI)),yy=1.3+4.3*u,e=Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u*.94+.03))),.35);return [8.35*s-Math.cos(t)*w*e,yy,-4.35-.28*Math.sin(t)*e-.1];},12,12,"#ffffff",300,(u,v)=>[SLR.st[0]+SLR.st[2]*v*.98,SLR.st[1]+.004+SLR.st[3]*.97*u],null,false);}
  for(const z of [-4,0,4])for(const [y,h,k] of [[5.5,.45,.72],[6.7,.4,.6]])g.box(0,y,z,21.4,h,.38,SV.ver,11,{b:k,t:k});for(const x of XP)g.box(x,6.7,0,.38,.4,8,SV.ver,11,{b:.6,t:.6});
  g.quad([-10.4,7.1,-4],[10.4,7.1,-4],[10.4,7.1,4],[-10.4,7.1,4],SV.vdk,7,null,[.42,.42,.42,.42]);
  sBody(g,{hw:10.4,hd:4,y0:6.95,y1:7.0,nx:10,nz:4,r:.1,br:1.05,noBeam:1,open:()=>"none"});
  sRoof(g,{hw:14.6,hd:8.2,y:8.15,rise:7,tg:1,tm:.52,a:.7,lift:.55,bw:11,bd:4.6,k:.8});
  g.box(0,10.2,0,21.6,.5,9.4,SV.ver,11,{b:.6});sRail(g,0,0,10.7,4.6,10.7,SV.ver,0,1);
  sBody(g,{hw:9.4,hd:3.4,y0:10.7,y1:13.9,nx:5,nz:2,r:.28,br:1.15,open:(k,i,n)=>k==="l"||k==="r"?"wall":null});
  sRoof(g,{hw:15.6,hd:9.2,y:15.1,rise:6.2,tg:.42,lift:.85,bw:10,bd:4.2,k:1.05,gov:1});
  sLan(g,0,2.75,0,1.35,2.75,SLR.hozo,24);for(const s of [-1,1]){const x=4.25*s;g.lathe(x,3.0,0,[[.1,0],[.62,.1],[.66,.35],[.55,.5],[.55,1.7],[.75,1.85],[.9,1.95],[.35,2.4],[.12,2.6],[0,2.75]],SV.brz,10,8);g.lathe(x,3.55,0,[[.57,0],[.57,1.05]],SV.gld,7,8);g.cyl(x,5.7,0,.04,1.1,"#2a2a2a",10,5);}
  sPlaque(g,0,8.6,8.9,3.0,SLR.p2);},
 hondo(g){ // 本堂：大きな入母屋の瓦屋根。正面に広い石段と向拝
  g.box(0,-.6,0,44,3.4,41.5,SV.stl,13,{b:.8});g.box(0,2.8,0,44.8,.28,42.3,SV.stn,8);const y0=3.08;
  const B=[-9.6,-3.4,3.4,9.6],ST=18;for(let i=0;i<ST;i++)g.box(0,-.5,21.1+.33*(i+.5),20.4,.5+y0*(1-(i+1)/(ST+1)),.33,i%2?SV.stn:"#bdb7a9",8);
  sRail(g,0,0,21.6,20.4,y0,SV.ver,10.4,1.15);for(const s of [-1,1])g.tube([[10.5*s,y0,20.9],[10.5*s,.1,27.0]],.42,1.05,SV.stn,8);
  sBody(g,{hw:17.2,hd:16,y0,y1:12.4,nx:9,nz:8,r:.42,br:1.7,bs:1.5,open:(k,i,n)=>k==="f"&&i>1&&i<n-2?"dark":null});
  // お堂の中：金色の祭壇と灯り
  g.box(0,y0,15.7,8.4,1.1,.9,SV.wdk,7);g.box(0,y0+1.1,15.45,5.6,3.6,.4,SV.gld,7,{b:1.1,t:.75});g.box(0,y0+4.7,15.5,6.6,.35,.8,SV.gld,10);for(const x of [-2.2,2.2])g.cyl(x,y0+1.1,15.8,.12,3.5,SV.gld,10,8);g.lathe(0,y0+1.3,15.75,[[.5,0],[.62,.3],[.34,1.1],[.3,1.5],[.16,1.9],[0,2.0]],'#f3d27a',10,10);for(const x of [-7.4,-5.2,5.2,7.4])g.lathe(x,y0+3.9,16.1,[[.05,0],[.34,.1],[.34,.9],[.05,1]],"#ffd98a",10,8);
  g.box(0,y0,17.6,8.2,1.0,1.5,SV.wdk,7);
  sRoof(g,{hw:24.6,hd:23.5,y:14.35,rise:14.6,tg:.27,a:.40,lift:1.35,bw:18.6,bd:17.4,k:1.75,gov:1.7,th:.5});
  // 向拝
  for(const x of B){g.cyl(x,.9,25.0,.44,10.4,SV.ver,11,10,1,.65);g.box(x,-.4,25.0,1.3,1.4,1.3,SV.stn,8);for(let q=0;q<3;q++)g.box(x,11.0+q*.3,25.0+q*.1,.9+q*.55,.26,.7+q*.3,q===1?SV.gld:SV.ver,10,{b:.65,t:.75});g.box(x,10.2,20.6,.5,.6,8.8,SV.ver,11,{b:.6,t:.65});}
  g.box(0,10.1,25,20.6,.62,.5,SV.ver,11,{b:.7,t:.75});g.box(0,11.9,25.1,23,.42,.5,SV.ver,11,{b:.6,t:.7});
  for(const f of [1]){const X=12.4;g.surf((s,t)=>{s=s*2-1;return [X*s,12.35+3.3*(.62*t+.38*t*t)+.35*Math.pow(Math.abs(s),4)*(1-t),28.6-6.6*t];},12,5,SV.til,5,(s,t,p)=>[p[0]/2,Math.hypot(6.6,3.3)*t/2]);g.quad([-X,12.05,28.6],[X,12.05,28.6],[X,12.45,28.6],[-X,12.45,28.6],"#d8cfba",7);
    g.quad([-X,13.9,20],[X,13.9,20],[X,12.05,28.6],[-X,12.05,28.6],SV.ver,7,[[-X/2,0],[X/2,0],[X/2,4.2],[-X/2,4.2]],[.45,.45,.8,.8]);for(const s of [-1,1])g.tube([0,.25,.5,.75,1].map(t=>[X*s,12.3+3.3*(.62*t+.38*t*t)+.35*(1-t),28.6-6.6*t]),.4,.5,"#767c82",5);}
  sLan(g,0,5.6,23.6,1.75,3.9,SLR.kan,28);for(const s of [-1,1])sLan(g,s*6.5,6.6,23.6,.95,2.3,SLR.hono,18);sPlaque(g,0,10.72,25.5,3.3,SLR.p3);},
 tou(g){ // 五重塔
  g.box(0,-.5,0,17.6,2.6,17.6,SV.stl,13,{b:.8});g.box(0,2.1,0,15.6,2.5,15.6,SV.wht,0,{b:.95,t:.8});for(let i=0;i<=6;i++)for(const s of [1,-1]){g.box(-7.8+i*2.6,2.1,7.82*s,.4,2.5,.16,SV.ver,11);g.box(7.82*s,2.1,-7.8+i*2.6,.16,2.5,.4,SV.ver,11);}g.box(0,4.6,0,16.4,.35,16.4,SV.stn,8);
  let y=4.95;const RW=[9.3,8.75,8.2,7.7,7.25],BW=[4.6,4.25,3.9,3.6,3.35];for(let i=0;i<5;i++){const b=BW[i],h=i?3.05:3.9;sRail(g,0,0,b+1.0,b+1.0,y,SV.ver,0,.85);g.box(0,y-.12,0,b*2+2.3,.14,b*2+2.3,SV.ver,11,{b:.6});
    sBody(g,{hw:b,hd:b,y0:y,y1:y+h,nx:3,nz:3,r:.2,br:.92,open:(k,j)=>j===1?{uv:[[0,0],[1.1,0],[1.1,1.3],[0,1.3]],l:7,c:"#7c2c1a"}:null});
    const top=i===4;sRoof(g,{hw:RW[i],hd:RW[i],y:y+h+.95,rise:top?5.0:4.6,tg:1,tm:top?1:.56,a:top?.5:.62,lift:.7,bw:b+.7,bd:b+.7,k:.72,th:.28});for(const [a,c] of [[1,1],[1,-1],[-1,1],[-1,-1]])g.lathe(a*RW[i]*.985,y+h+.95+.05,c*RW[i]*.985,[[.02,0],[.16,.06],[.13,.42],[.02,.5]],SV.gld,10,6);y+=h+2.45;}
  // 相輪
  const t=y+h_(5.0);function h_(){return 3.2;}const G=SV.gld;g.box(0,t-1.0,0,1.7,1.1,1.7,G,9);g.lathe(0,t+.1,0,[[.85,0],[.8,.35],[.5,.7],[.2,.8]],G,10,14);g.cyl(0,t+.8,0,.13,11.4,G,10,8);for(let i=0;i<9;i++){const r=.92-i*.052,yy=t+1.7+i*.78;g.lathe(0,yy,0,[[r*.86,0],[r,.05],[r,.2],[r*.86,.25],[r*.86,0]],G,10,16);for(let k=0;k<4;k++)g.box(0,yy+.08,0,r*1.8,.07,.07,G,10,{ry:k*.785});}
  for(let k=0;k<4;k++)g.box(0,t+8.9,0,1.5,1.5,.05,G,7,{ry:k*.785});g.lathe(0,t+10.7,0,[[.05,0],[.3,.18],[.34,.34],[.2,.55],[.05,.6]],G,10,10);g.lathe(0,t+11.5,0,[[.05,0],[.34,.25],[.36,.42],[.18,.8],[.0,1.05]],G,10,10);},
 // ふつうのお堂：w,d,h と屋根の形
 hall(g,o){const {w,d,h}=o,ov=o.ov??Math.min(2.2,w*.13),hw=w/2,hd=d/2,yb=o.yb??.7,rise=o.rise??Math.min(h*.45,hd*.62+1),ye=h-rise,bw=hw-ov,bd=hd-ov,pc=o.post||SV.wod;g.box(o.x||0,-.4,o.z||0,bw*2+1.6,yb+.4,bd*2+1.6,SV.stl,8,{b:.85});
  sBody(g,{x:o.x,z:o.z,hw:bw,hd:bd,y0:yb,y1:ye-.75*(o.br??.7),nx:o.nx||Math.max(2,Math.round(bw*2/2.7)),nz:o.nz||Math.max(2,Math.round(bd*2/2.7)),r:.17,br:o.br??.7,post:pc,wall:o.wall||SV.wht,lat:o.lat||"#7a573c",low:o.low||pc,open:o.open});
  if(o.rail)sRail(g,o.x||0,o.z||0,bw+.9,bd+.9,yb,pc,1.6,.8);sRoof(g,{x:o.x,z:o.z,hw,hd,y:ye,rise,tg:o.tg??.4,lift:o.lift??.4,bw:bw+.4,bd:bd+.4,trim:pc,k:o.k??.7,col:o.col,l:o.l,gov:o.tg===0?ov:.7,th:.24});},
 pav(g,o){ // 境内の授与所・手水舎：柱だけの建物に、台と品物
  const hw=o.w/2,hd=o.d/2,h=o.h,rise=h*.44,ye=h-rise,bw=hw-1.1,bd=hd-1.1;g.box(0,-.3,0,bw*2+1.2,.55,bd*2+1.2,SV.stn,8);
  for(let i=0;i<4;i++)for(const s of [1,-1])g.cyl(-bw+bw*2*i/3,.25,bd*s,.16,ye-.4,SV.ver,11,8,1,.65);for(const s of [1,-1])g.cyl(bw*s,.25,0,.16,ye-.4,SV.ver,11,8,1,.65);
  for(const s of [1,-1]){g.box(0,ye-.5,bd*s,bw*2+.4,.3,.24,SV.ver,11,{b:.65,t:.65});g.box(bw*s,ye-.5,0,.24,.3,bd*2,SV.ver,11,{b:.65,t:.65});}
  if(o.water){g.box(0,.25,0,bw*1.5,.85,bd*1.1,SV.stn,13);g.box(0,1.06,0,bw*1.5-.4,.06,bd*1.1-.4,"#7fb6c9",10);for(let i=-3;i<=3;i++)g.tube([[i*.7,1.18,-bd*.6],[i*.7,1.18,bd*.6]],.05,.05,"#b08a56",10);g.lathe(0,1.1,0,[[.5,0],[.35,.2],[.18,1.1],[.28,1.5],[.05,1.8]],SV.brz,10,10);}
  else{for(const f of [1,-1]){const q=(a,b,ya,yb,c,l,uv,A,z)=>f>0?g.quad([a,ya,z],[b,ya,z],[b,yb,z],[a,yb,z],c,l,uv,A):g.quad([b,ya,-z],[a,ya,-z],[a,yb,-z],[b,yb,-z],c,l,uv,A);for(let i=0;i<4;i++){const a=-bw+bw*2*i/4,b=a+bw/2;if(o.omi&&i%2===0)q(a,b,.3,ye-.7,"#ffffff",300,ruv(SLR.om),[1,1,.7,.7],bd-.9);else q(a,b,.3,ye-.7,"#ffffff",100+(i%2?72:78),tuv(),[1,1,.7,.7],bd-.9);}}
    for(const s of [1,-1]){const x=(bw-.05)*s;const p=(z,y)=>[x,y,z*s];g.quad(p(bd-.9,.3),p(-bd+.9,.3),p(-bd+.9,ye-.4),p(bd-.9,ye-.4),SV.wht,0,null,[.95,.95,.65,.65]);}for(const s of [1,-1])g.box(0,.25,(bd-.3)*s,bw*2-.5,.8,.7,SV.ver,11);}
  sRoof(g,{hw,hd,y:ye,rise,tg:.4,lift:.3,bw,bd,k:.55,th:.2,gov:.45});for(const s of [1,-1])for(const x of [-bw*.66,0,bw*.66])sLan(g,x,ye-1.05,(bd+.45)*s,.24,.55,SLR.hono,10);},
 niten(g){ // 二天門：切妻の八脚門
  g.box(0,-.3,0,11,.37,7.4,"#837f77",8);const y1=5.2,XP=[-4.4,-2.05,2.05,4.4];for(const x of XP)for(const z of [-2.5,0,2.5])g.cyl(x,.2,z,.26,y1-.2,SV.ver,11,10,.95,.6);
  for(const s of [-1,1]){const L=s>0?2.05:-4.4,R=s>0?4.4:-2.05;for(const f of [1,-1]){const z=2.4*f,q=(ya,yb,c,l,A,uv)=>f>0?g.quad([L,ya,z],[R,ya,z],[R,yb,z],[L,yb,z],c,l,uv,A):g.quad([R,ya,z],[L,ya,z],[L,yb,z],[R,yb,z],c,l,uv,A);q(.2,1.3,SV.ver,11);if(f>0)q(1.3,4.1,"#ffffff",300,[.8,.8,.6,.6],ruv(s>0?SLR.n2:SLR.n1));else q(1.3,4.1,SV.grn,7,[.9,.9,.65,.65]);q(4.1,y1,SV.wht,10,[.7,.7,.5,.5]);}
    for(const [x,o] of [[2.05*s,-s],[4.4*s,s]]){const p=(z,y)=>[x,y,z*o];g.quad(p(2.5,.2),p(-2.5,.2),p(-2.5,y1),p(2.5,y1),SV.ver,11,null,[.9,.9,.6,.6]);}}
  for(const z of [-2.5,0,2.5])for(const y of [4.05,5.0])g.box(0,y,z,9.2,.34,.3,SV.ver,11,{b:.7,t:.7});g.quad([-4.5,5.35,-2.5],[4.5,5.35,-2.5],[4.5,5.35,2.5],[-4.5,5.35,2.5],SV.vdk,7,null,[.45,.45,.45,.45]);
  sBody(g,{hw:4.4,hd:2.5,y0:5.15,y1:5.2,nx:6,nz:3,r:.08,br:.8,noBeam:1,open:()=>"none"});sRoof(g,{hw:6.6,hd:5.2,y:6.0,rise:3.4,tg:0,gov:1.9,lift:.35,bw:4.8,bd:3.1,k:.75});sLan(g,0,2.6,0,.62,1.5,SLR.hono,16);},
 kouro(g){ // 常香炉
  g.lathe(0,-.2,0,[[1.75,0],[1.75,.45],[1.45,.5],[1.45,.75],[0,.76]],SV.stn,8,8);for(let i=0;i<3;i++){const a=i*2.094;g.lathe(Math.sin(a)*.62,.55,Math.cos(a)*.62,[[.12,0],[.2,.25],[.14,.5]],SV.brz,10,7);}
  g.lathe(0,.95,0,[[.4,0],[.9,.12],[1.12,.42],[1.1,.72],[1.0,.82],[1.18,.92],[1.18,1.02],[1.02,1.02],[1.0,.9],[0,.9]],SV.brz,10,18);for(let i=0;i<14;i++){const a=i*2.4,r=.2+(i%5)*.14;g.cyl(Math.sin(a)*r,1.85,Math.cos(a)*r,.02,.3,i%2?"#b0503a":"#6a8f5a",10,4);}
  for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])g.cyl(a*1.25,.5,b*1.25,.085,2.5,SV.brz,10,7);for(const s of [1,-1]){g.box(0,2.85,1.25*s,2.7,.14,.14,SV.brz,10);g.box(1.25*s,2.85,0,.14,.14,2.7,SV.brz,10);}
  sRoof(g,{hw:1.95,hd:1.95,y:3.05,rise:1.15,tg:1,a:.45,lift:.25,bw:1.3,bd:1.3,k:.3,th:.12,col:SV.cop,l:14,trim:SV.brz});g.lathe(0,4.15,0,[[.1,0],[.22,.15],[.18,.32],[0,.55]],SV.gld,10,8);},
 toro(g){g.lathe(0,-.1,0,[[.62,0],[.62,.25],[.42,.4],[.2,.5],[.18,1.5],[.4,1.7],[.46,1.85]],SV.stl,2,8);g.lathe(0,1.75,0,[[.3,0],[.3,.5]],"#5a564c",10,6);g.lathe(0,2.25,0,[[.72,0],[.7,.08],[.3,.42],[.12,.5],[.16,.65],[0,.85]],SV.stl,2,6);},
 torii(g){for(const s of [-1,1])g.lathe(2.6*s,-.1,0,[[.36,0],[.36,.4],[.27,.42],[.25,5]],SV.stn,2,12);g.box(0,4.0,0,6.6,.34,.3,SV.stn,2);const R=[];for(let i=0;i<=8;i++){const s=i/4-1;R.push([4*s,4.85+.28*s*s,0]);}g.tube(R,.46,.32,SV.stn,2);g.tube(R.map(p=>[p[0]*1.05,p[1]+.32,0]),.6,.22,SV.stn,2);g.box(0,4.3,0,.5,.6,.14,SV.stn,2);},
 // 仲見世の1棟：n間のお店がならぶ。z+ が通り側
 shops(g,o){const L=o.len,n=Math.round(L/3.05),b=L/n,dp=o.dep,zf=dp/2-.7,zb=-dp/2+.3,yw=3.25,H=(i,k)=>{const v=Math.sin((i+o.s*31)*12.9+k*78.2)*43758.5;return v-Math.floor(v);};
  for(let i=0;i<n;i++){const a=-L/2+i*b,c=a+b,m=(a+c)/2,h=H(i,1),id=h<.86?[72,73,74,78,79,72,74,79][Math.floor(H(i,2)*8)]:75;
    g.quad([a,0,zf],[c,0,zf],[c,2.7,zf],[a,2.7,zf],"#ffffff",100+id,tuv(),[.95,.95,.78,.78]);g.quad([c,0,zb],[a,0,zb],[a,2.8,zb],[c,2.8,zb],"#d9d2c2",100+(H(i,3)<.6?75:54),tuv(),[.9,.9,.8,.8]);
    g.box(a,0,zf+.05,.2,yw,.24,SV.ver,11,{t:.8});if(id!==75){g.box(m,0,zf+.42,b-.5,.72,.62,H(i,4)<.5?"#8a5f3c":SV.ver,7);{const e=100+(H(i,5)<.5?79:72),X=b/2-.3;g.quad([m-X,.74,zf+.74],[m+X,.74,zf+.74],[m+X,1.12,zf+.14],[m-X,1.12,zf+.14],"#ffffff",e,[[0,.06],[1,.06],[1,.52],[0,.52]]);g.quad([m+X,.7,zf+.74],[m+X,.7,zf+.12],[m+X,1.12,zf+.12],[m+X,.74,zf+.74],SV.ver,11);g.quad([m-X,.7,zf+.12],[m-X,.7,zf+.74],[m-X,.74,zf+.74],[m-X,1.12,zf+.12],SV.ver,11);}}
    const si=[9,14,6,22,13,11,0,4][Math.floor(H(i,6)*8)];g.box(m,2.72,zf+.16,b-.3,.58,.1,"#ffffff",200,{uv:ruv([(si%4)/4,(11.25-Math.floor(si/4)*.75)/12,.25,.0625])});
    if(H(i,7)<.55)g.surf((s,t)=>[a+.1+(b-.2)*s,2.66-.42*t,zf+.15+1.0*t],1,1,["#b5382b","#2f6b4a","#e8dfcc","#2e4d7a","#c98a2d"][Math.floor(H(i,8)*5)],9,(s,t)=>[b*s/2,t/2],()=>1,true);
    sLan(g,m,2.05,zf+1.25,.19,.44,i%2?SLR.hono:[0,.86,.02,.02],8);
    if(H(i,9)<.6){const v=[5,7,11,16,18,20,25,26,29,30][Math.floor(H(i,10)*10)];g.box(c-.12,1.2,zf+.62,.34,1.36,.05,"#ffffff",200,{ry:Math.PI/2,uv:ruv([(v%16)/16,(v<16?4.5:1.5)/12,.0625,.25])});}}
  g.box(L/2,0,zf+.05,.2,yw,.24,SV.ver,11);for(const s of [-1,1]){const x=(L/2+.02)*s,p=(z,y)=>[x,y,z*s];const zz=(zf-zb)/2,zc=(zf+zb)/2;g.quad([x,0,s>0?zf:zb],[x,0,s>0?zb:zf],[x,yw+.4,s>0?zb:zf],[x,yw+.4,s>0?zf:zb],SV.wht,0,null,[.85,.85,.95,.95]);g.box(x,1.0,(zf+zb)/2,.1,.2,zf-zb,SV.ver,11);g.box(x,2.75,(zf+zb)/2,.12,.24,zf-zb,SV.ver,11);}
  g.box(0,yw+.02,zf+.02,L+.2,.32,.3,SV.ver,11,{t:.8});g.box(0,yw+.34,zf-.05,L,.35,.12,SV.wht,10,{b:.8,t:.7});g.box(0,yw,zb,L+.2,.6,.16,SV.ver,11);
  sRoof(g,{hw:L/2+.35,hd:dp/2+.62,y:yw+.62,rise:1.55,tg:0,gov:.5,lift:.05,bw:L/2,bd:dp/2-.5,k:.42,th:.16,col:SV.cop,l:14});}
};

function makeSenso(){const GL2=renderer.capabilities.isWebGL2,TL={value:TOWNFX.shade.value};
 {const i=new Image();i.onload=()=>{const t=new THREE.Texture(i);t.anisotropy=4;t.needsUpdate=true;TL.value=t;};i.src="models/bw_senso.webp";}
 const patch=(m,key)=>{if(GL2)m.defines={GL2X:1};m.customProgramCacheKey=()=>key;m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,TOWN.TX,{tL:TL});sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nattribute vec3 uvl;varying vec3 vU;").replace("#include <begin_vertex>","#include <begin_vertex>\nvU=uvl;");
   sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vU;uniform sampler2D tS,tL;\n#ifdef GL2X\nuniform mediump sampler2DArray tW,tM;\n#endif").replace("#include <color_fragment>",`
{float l=floor(vU.z+.5);vec3 c=vColor;
#ifdef GL2X
if(l<99.){c*=texture(tM,vec3(vU.xy,l)).rgb*(l==5.?1.5:l==7.?1.22:1.08);}else if(l<199.){vec4 t=texture(tW,vec3(vU.xy,l-100.));c*=t.rgb+vec3(.75)*(1.-t.a);}else
#endif
if(l>299.)c*=texture2D(tL,vU.xy).rgb;else if(l>199.)c*=texture2D(tS,vU.xy).rgb;
diffuseColor.rgb=c;}`);};return m;};
 const mt=patch(new THREE.MeshLambertMaterial({vertexColors:true}),"sg1");let tri=0;const all=[];
 const put=(f,x,z,r,o)=>{const g=SG();f(g,o||{});const q=g.geo();q.computeBoundingSphere();tri+=q.attributes.position.count/3;const m=new THREE.Mesh(q,mt);m.position.set(x*U,gy(x*U,z*U)-.02*U,z*U);m.rotation.y=r??SROT;m.scale.setScalar(U);scene.add(m);all.push({m,x:x*U,z:z*U,r:q.boundingSphere.radius*U});return m;};
 put(SB.kaminari,754,677);put(SB.hozo,779.3,366.5);put(SB.hondo,787.6,277.9);put(SB.tou,723,348.1);put(SB.niten,862,314.5,Math.PI/2-.19);
 put(SB.pav,774.4,319.1,SROT+Math.PI/2,{w:13.3,d:8.8,h:4.7,omi:1});put(SB.pav,793.3,320.2,SROT,{w:10,d:14.6,h:7.4,water:1});put(SB.pav,771.9,338.9,SROT+Math.PI/2,{w:15.4,d:9.7,h:5.4,omi:1});put(SB.pav,791.9,340.8,SROT+Math.PI/2,{w:15.4,d:9.7,h:5.4});
 put(SB.kouro,783.4,330.2);
 // 五重塔のまわりの塔院と、霊牌殿
 const W2={post:SV.ver,wall:SV.wht,lat:SV.wht,low:SV.ver};
 put(SB.hall,694,333,SROT,{w:40,d:27.5,h:17.5,tg:.45,rise:7.5,yb:1.5,ov:3,k:1.1,lift:.9,...W2,lat:SV.grn,rail:1});
 for(const [x,z,w,d] of [[731,330.5,31,9.4],[720,373.6,41,9.4],[705.3,356.5,9.4,34],[740.2,351.5,9.4,48]])put((g,o)=>{const ns=d>w;SB.hall(g,ns?{w:d,d:w,h:10.8,tg:0,rise:3.2,ov:1.1,yb:.8,k:.6,br:.5,...W2}:{w,d,h:10.8,tg:0,rise:3.2,ov:1.1,yb:.8,k:.6,br:.5,...W2});},x,z,SROT+(d>w?Math.PI/2:0));
 put(SB.hall,751,368.5,SROT,{w:19,d:8.4,h:8.6,tg:0,rise:2.6,ov:.9,k:.55,br:.5,...W2});
 put(SB.hall,725.5,242,SROT,{w:20,d:19.5,h:14,tg:.5,rise:6.2,yb:1.4,k:.95,lift:.7,...W2,lat:SV.grn,rail:1});put(SB.hall,741.5,241,SROT,{w:10,d:15.5,h:5.6,tg:0,rise:1.7,br:.4});
 put(SB.hall,705.8,267.5,SROT,{w:9.6,d:9,h:8.5,tg:1,rise:3.6,k:.6,post:SV.ver,rail:1});put(SB.hall,664,251.5,-.2,{w:15,d:10.5,h:8,tg:.4,k:.65});put(SB.hall,664.8,264.2,-.2,{w:14.5,d:10.5,h:10.8,tg:.45,rise:4.6,k:.75,post:SV.ver,rail:1});
 // 伝法院
 put(SB.hall,752.7,385.8,SROT,{w:15,d:14,h:9.2,tg:.45,rise:4,k:.75});put(SB.hall,754.5,399.3,SROT,{w:22,d:10.4,h:7.8,tg:0,rise:2.8,ov:1.2,k:.6});
 for(const [x,z,w,d,h] of [[730,412.5,50,15,7.8],[711,428,16,42,7.7],[752.5,428,11,42,5.8],[726,451.5,46,11,5.8]])put((g)=>SB.hall(g,d>w?{w:d,d:w,h,tg:.35,ov:1.3,yb:.6,br:.4,k:.6}:{w,d,h,tg:.35,ov:1.3,yb:.6,br:.4,k:.6}),x,z,SROT+(d>w?Math.PI/2:0));
 // 浅草神社
 const J={post:"#8f2b1c",wall:SV.wht,lat:SV.wdk,low:SV.wdk,rail:1};put(SB.hall,848.8,248.3,-.12,{w:18,d:12.5,h:11,tg:.45,rise:5,yb:1.1,k:.85,lift:.6,...J});put(SB.hall,850.2,237.6,-.12,{w:9,d:8.5,h:8,tg:0,rise:2.6,k:.5,...J,rail:0});put(SB.hall,851.5,227.3,-.12,{w:12.5,d:11.5,h:10.6,tg:.45,rise:4.6,k:.75,...J});
 put(SB.hall,866.5,226.2,-.12,{w:11,d:13,h:13.5,tg:.4,rise:4,k:.6});put(SB.hall,864.8,246.5,-.12,{w:11.5,d:20,h:12.5,tg:.4,rise:4,k:.6});put(SB.torii,846.5,268,-.12);
 // そのほかの小さなお堂
 put(SB.hall,880,261.5,-.15,{w:12,d:12,h:8.4,tg:.5});put(SB.hall,862,290.5,-.15,{w:9,d:9.5,h:7.8,tg:0});put(SB.hall,847.4,361.3,SROT,{w:10.6,d:9.5,h:4.6,tg:0,br:.3});put(SB.hall,858.4,359.5,-.17,{w:4.6,d:11,h:4.4,tg:1,br:.3});put(SB.hall,844.8,389,SROT,{w:13.6,d:16.4,h:6.2,tg:.4,br:.4});
 put(SB.hall,858.7,425.6,-.23,{w:11.2,d:12.8,h:8.8,tg:.5,k:.65,post:SV.ver,rail:1});put(SB.hall,846.3,429.5,-.48,{w:7.2,d:7.2,h:10.2,tg:1,rise:3.4,k:.5,post:SV.ver});
 put(SB.hall,746.9,465.1,SROT,{w:6.6,d:9,h:6.6,tg:0,br:.3,ov:.8});put(SB.hall,746.6,473,SROT,{w:7,d:6,h:5.8,tg:0,br:.3,ov:.8});put(SB.hall,706.5,475.8,SROT,{w:13.6,d:8,h:5.2,tg:0,br:.3,ov:.8});put(SB.hall,642.7,329.4,.15,{w:10.4,d:6.4,h:4.8,tg:0,br:.3,ov:.8});put(SB.hall,620.5,458.6,SROT,{w:7.5,d:10.4,h:8.4,tg:.4,br:.4});put(SB.hall,599,471.9,-.3,{w:6.8,d:5.8,h:5.2,tg:0,br:.3,ov:.7});put(SB.hall,584.1,357.6,.4,{w:15,d:10.8,h:9.6,tg:.4});put(SB.hall,575.1,363.9,.5,{w:7,d:6.4,h:9.4,tg:1,rise:3});
 // 仲見世：西の列と東の列。店の正面は通りに向ける
 [[761.8,511.5,37],[758.8,549.8,27.6],[756.3,581.9,30],[753.6,616.2,31.6],[751,649.5,27]].forEach(([x,z,len],i)=>put(SB.shops,x+.2,z,SROT+Math.PI/2+.007,{len,dep:5.6,s:i+1}));
 [[772.9,512.5,37],[769.9,551.6,28.8],[767.4,582.6,30.6],[764.4,619.0,32.2],[761.7,651.1,26]].forEach(([x,z,len],i)=>put(SB.shops,x-.2,z,SROT-Math.PI/2+.007,{len,dep:5.6,s:i+11}));
 // 石灯籠・常香炉（ぶつかる物として登録）
 const hit=(x,z,r)=>{const n=Math.ceil(r+1);for(let b=-n;b<=n;b++)for(let a=-n;a<=n;a++)(poleGrid[(Math.floor(x)+a)+","+(Math.floor(z)+b)]??=[]).push({x:x*U,z:z*U,rr:(r+.47)*U,kind:"prop"});};hit(783.4,330.2,1.7);
 const ax=z=>779.3-(z-366.5)*Math.tan(-SROT);for(const z of [312,349.5,384,393,402])for(const s of [-1,1]){const x=ax(z)+s*(z<360?13.6*1:9.5)+(z<320?s*2.5:0);if(GRID[Math.floor(z)*COLS+Math.floor(x)]===0)continue;put(SB.toro,x,z);hit(x,z,.6);}
 // 石畳：雷門→仲見世→宝蔵門→本堂
 {const g=SG(),V=(x,z)=>[x,gy(x*U,z*U)/U+.03,z],strip=(z0,z1,xf,w,l,col,nx)=>{const n=Math.ceil((z1-z0)/3);for(let i=0;i<n;i++)for(let k=0;k<nx;k++){const a=z0+(z1-z0)*i/n,b=z0+(z1-z0)*(i+1)/n,xa=xf(a)-w/2+w*k/nx,xb=xa+w/nx,ya=xf(b)-w/2+w*k/nx,yb=ya+w/nx;g.quad(V(ya,b),V(yb,b),V(xb,a),V(xa,a),col,l,[[ya/2,-b/2],[yb/2,-b/2],[xb/2,-a/2],[xa/2,-a/2]]);}};
  for(const [a,b] of [[486,672.4],[681.6,690]])strip(a,b,z=>767.3-.0785*(z-512),7.4,8,"#b3aea4",2);strip(376,486,z=>ax(z),11,8,"#b3aea4",3);strip(302,358,z=>ax(z),30,8,"#aeaaa0",6);for(const [a,b] of [[358,360.6],[372.4,376]])strip(a,b,z=>ax(z),11,8,"#aaa59b",3);
  const m=shadeMat(patch(new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),"sg2")),q=g.geo();const N=q.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0);const me=new THREE.Mesh(q,m);me.scale.setScalar(U);scene.add(me);}
 // 線香のけむり
 const sm=[],st=canvasTex(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,64,64);}),sy=gy(783.4*U,330.2*U);
 for(let i=0;i<9;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:st,transparent:true,depthWrite:false,color:"#eef0f2"}));scene.add(s);sm.push(s);}
 return {all,tri,tick(){const cx=cam.position.x,cz=cam.position.z;for(const a of all)a.m.visible=Math.hypot(a.x-cx,a.z-cz)-a.r<2450;const t=WATER.t.value,v=Math.hypot(783.4*U-cx,330.2*U-cz)<1700;sm.forEach((s,i)=>{s.visible=v;if(!v)return;const k=(t*.16+i/9)%1,r=(.7+k*2.4)*U;s.scale.set(r,r,1);s.position.set((783.4+Math.sin(i*2.1+t*.4)*.35+k*1.6)*U,sy+(2.1+k*5.2)*U,(330.2+Math.cos(i*1.7+t*.3)*.35-k*.8)*U);s.material.opacity=.55*Math.sin(Math.min(1,k*1.25+.05)*Math.PI);});}};}
