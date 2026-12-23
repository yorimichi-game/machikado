/* 町の建物・電柱・木をつくる部品（すべてオリジナル）。
   壁・窓・看板の絵は models/ の bw_*.webp。建物の形は PLATEAU のデータ（底面・高さ・正面の向き）に合わせる */
const TOWNFX={shade:{value:null},wh:{value:null},list:[]};
// カメラのすぐ前に来た小物（ひさし・電柱・信号・木など）は、うすくして消す。自分の自転車が隠れないように
const NEARF="{float nz=1./gl_FragCoord.w/15.;if(nz<3.9&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>(nz-2.5)/1.4)discard;}\n";
function nearFade(m){const old=m.onBeforeCompile,ok=m.customProgramCacheKey?m.customProgramCacheKey():"";m.onBeforeCompile=(sh,r)=>{if(old)old.call(m,sh,r);sh.fragmentShader=sh.fragmentShader.replace("#include <clipping_planes_fragment>","#include <clipping_planes_fragment>\n"+NEARF);};m.customProgramCacheKey=()=>"nf"+ok;return m;}
// 地面用：太陽の影と建物のきわの暗がりを、世界の座標で重ねる
function shadeMat(m){const old=m.onBeforeCompile,ok=m.customProgramCacheKey?m.customProgramCacheKey():"";
  m.onBeforeCompile=(sh,r)=>{if(old)old.call(m,sh,r);sh.uniforms.tShd=TOWNFX.shade;sh.uniforms.uWH=TOWNFX.wh;
    sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec2 vShd;uniform vec2 uWH;").replace("#include <project_vertex>","#include <project_vertex>\nvShd=(modelMatrix*vec4(transformed,1.)).xz/uWH;");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec2 vShd;uniform sampler2D tShd;").replace("#include <fog_fragment>","{float sv=mix(1.,texture2D(tShd,vShd).r,.86);gl_FragColor.rgb*=mix(vec3(.93,.97,1.07),vec3(1.),smoothstep(.45,1.,sv))*sv;}\n#include <fog_fragment>");};
  m.customProgramCacheKey=()=>"shd"+ok;return m;}
// 何も敷いていない地面：町の空き地はコンクリート、浅草寺の境内は砂利
function groundMat(){const m=new THREE.MeshLambertMaterial({color:"#ffffff"});if(renderer.capabilities.isWebGL2)m.defines={GL2X:1};m.customProgramCacheKey=()=>"gnd";
  m.onBeforeCompile=sh=>{sh.uniforms.tM=TOWN.TX.tM;sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec2 vGw;").replace("#include <project_vertex>","#include <project_vertex>\nvGw=(modelMatrix*vec4(transformed,1.)).xz/15.;");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec2 vGw;\n#ifdef GL2X\nuniform mediump sampler2DArray tM;\n#endif").replace("#include <color_fragment>",`
{float pr=step(655.,vGw.x)*step(vGw.x,880.)*step(170.,vGw.y)*step(vGw.y,486.);vec3 a=vec3(.66,.645,.61),b=vec3(.70,.675,.62);
#ifdef GL2X
a*=texture(tM,vec3(vGw/3.7,0.)).rgb*(.55+.5*texture(tM,vec3(vGw/1.3,12.)).r)*1.02;b*=texture(tM,vec3(vGw/1.9,12.)).rgb*(1.02+.3*(texture(tM,vec3(vGw/31.,0.)).r-.9));
#endif
diffuseColor.rgb=mix(a,b,pr);}`);};return shadeMat(m);}
{const one=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1,THREE.RGBAFormat);one.needsUpdate=true;TOWNFX.shade.value=one;}

function makeTown(INST,skip){
 const GL2=renderer.capabilities.isWebGL2,LD={done:0,total:4,fail:0,ready:false};
 TOWNFX.wh.value=new THREE.Vector2(W,H);
 /* ---- 絵の読み込み：1枚の大きな絵を 256px のマスに切って、層の重なったテクスチャにする ---- */
 const arr=(n,s,fmt,f)=>{const d=new Uint8Array(n*f);d.fill(200);const t=new THREE.DataTexture2DArray(d,1,1,n);t.format=fmt;t.type=THREE.UnsignedByteType;t.needsUpdate=true;return t;};
 const TX={tW:{value:GL2?arr(80,1,THREE.RGBAFormat,4):null},tG:{value:GL2?arr(80,1,THREE.RedFormat,1):null},tM:{value:GL2?arr(16,1,THREE.RGBAFormat,4):null},tS:{value:TOWNFX.shade.value},
   uU:{value:U},uHz:SKY.u.hz,uZn:SKY.u.zen};
 const fin=ok=>{if(!ok)LD.fail++;if(++LD.done>=LD.total)LD.ready=true;};
 const img=(f,cb)=>{const i=new Image();i.onload=()=>{try{cb(i);fin(true);}catch(e){console.warn(f,e);fin(false);}};i.onerror=()=>fin(false);i.src="models/"+f;};
 const ANI=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 function toArray(im,nx,ny,kind,wrap){const w=im.naturalWidth/nx,h=im.naturalHeight/ny,c=document.createElement("canvas");c.width=im.naturalWidth;c.height=h;const x=c.getContext("2d",{willReadFrequently:true}),f=kind==="r"?1:4,o=new Uint8Array(w*h*nx*ny*f);
   for(let r=0;r<ny;r++){x.clearRect(0,0,c.width,h);x.drawImage(im,0,r*h,c.width,h,0,0,c.width,h);const d=x.getImageData(0,0,c.width,h).data;
     for(let t=0;t<nx;t++){const L=(r*nx+t)*w*h*f;for(let j=0;j<h;j++){let s=(j*c.width+t*w)*4,q=L+(h-1-j)*w*f;for(let i=0;i<w;i++,s+=4){
       if(f===1)o[q++]=d[s];else{const a=d[s+3];if(a===255){o[q]=d[s];o[q+1]=d[s+1];o[q+2]=d[s+2];}else{o[q]=d[s]*a/255;o[q+1]=d[s+1]*a/255;o[q+2]=d[s+2]*a/255;}o[q+3]=a;q+=4;}}}}}
   const t=new THREE.DataTexture2DArray(o,w,h,nx*ny);t.format=f===1?THREE.RedFormat:THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;
   t.wrapS=t.wrapT=wrap?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.anisotropy=ANI;t.unpackAlignment=1;t.needsUpdate=true;return t;}
 if(GL2){img("bw_win.webp",i=>TX.tW.value=toArray(i,8,10,"rgba"));img("bw_glass.webp",i=>TX.tG.value=toArray(i,8,10,"r"));img("bw_wall.webp",i=>TX.tM.value=toArray(i,4,4,"rgba",true));}else LD.total=1;
 img("bw_sign.webp",i=>{const t=new THREE.Texture(i);t.anisotropy=ANI;t.needsUpdate=true;TX.tS.value=t;});
 {const i=new Image();i.onload=()=>{const t=new THREE.Texture(i);if(GL2)t.format=THREE.RedFormat;t.flipY=false;t.unpackAlignment=1;t.needsUpdate=true;TOWNFX.shade.value=t;};i.src="models/bw_shade.webp";}

 /* ---- シェーダー ---- */
 const COMMON=`
varying vec3 vP,vN,vD,vW,vNw;varying float vDep;uniform float uU;uniform vec3 uHz,uZn;
#ifdef GL2X
uniform mediump sampler2DArray tW,tG,tM;
#endif
uniform sampler2D tS;
float hs(float x){x=floor(x*64.+.5)/64.;return fract(sin(x*91.7+3.1)*4375.5453);}
vec3 mtl(vec2 p,float l){
#ifdef GL2X
 return texture(tM,vec3(p,floor(l+.5))).rgb;
#else
 return vec3(.88);
#endif
}
// 窓ガラスに空が映る
vec3 glass(vec3 c,float g){vec3 V=normalize(cameraPosition-vW),N=normalize(vNw),R=reflect(-V,N);float f=.10+.62*pow(1.-clamp(dot(V,N),0.,1.),2.2);
 vec3 s=mix(uHz*1.04,uZn,smoothstep(.12,.8,R.y));s=mix(vec3(.50,.53,.55),s,smoothstep(-.02,.16,R.y+.02*sin(vW.x*.05+vW.z*.07)));return mix(c,s,g*f);}
`;
 const VERT=`varying vec3 vP,vN,vD,vW,vNw;varying float vDep;uniform float uU;`;
 const VBODY=`vec3 sc_=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))/uU;vD=sc_;vP=(position+vec3(.5,0.,.5))*sc_;vN=normal;
 vec4 w_=instanceMatrix*vec4(position,1.);vW=w_.xyz;vNw=mat3(instanceMatrix)*(normal/(sc_*sc_));`;
 const mk=(key,va,vb,fa,fb)=>{const m=new THREE.MeshLambertMaterial({color:"#ffffff"});m.customProgramCacheKey=()=>key;if(GL2)m.defines={GL2X:1};
   m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,TX);
     sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\n"+VERT+va).replace("#include <begin_vertex>","#include <begin_vertex>\n"+VBODY+vb).replace("#include <project_vertex>","#include <project_vertex>\nvDep=-mvPosition.z/uU;");
     sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\n"+COMMON+fa).replace("#include <color_fragment>",fb);};return m;};
 // 建物の箱：階と柱間に合わせて、窓・お店・入口の絵を割りつける
 // aA=(種類, 壁の質感, 乱数, 近い=1)  aB=(壁の色, 差し色)
 const bMat=mk("tb1","attribute vec4 aA,aB;varying vec4 vA,vB;","vA=aA;vB=aB;","varying vec4 vA,vB;",`
{float ty=floor(vA.x+.5),sd=floor(vA.z*997.+.5)/997.,H=vD.y,y=vP.y;bool top=vN.y>.5,fr=vN.z>.5,bk=vN.z<-.5,sX=abs(vN.x)>.5;vec3 tint=vB.rgb,c;
 if(top){vec2 q=vP.xz;c=mtl(q/2.7,ty==2.?6.:0.)*mix(vec3(.62,.63,.62),vec3(.54,.61,.57),step(.5,hs(sd*2.3)));float e=min(min(q.x,vD.x-q.x),min(q.y,vD.z-q.y));
   c*=mix(.62,1.,smoothstep(.2,1.6,e));if(e<.22)c=mtl(q/2.,0.)*tint*.98;}
 else{float u=sX?(vN.x>0.?vD.z-vP.z:vP.z):(vN.z>0.?vP.x:vD.x-vP.x),W=sX?vD.z:vD.x;
   float gf=ty==3.?2.85:ty==4.?3.0:ty==5.?3.3:3.6,pr=(ty==3.||ty==4.)?.35:.95,nf=max(0.,floor((H-gf-pr)/2.95+.35)),fh=nf>0.?(H-gf-pr)/nf:3.;
   if(H<gf+1.){gf=H;nf=0.;}
   vec3 wall=mtl(vec2(u,y)/2.,vA.y)*tint*1.07;wall*=.93+.14*(mtl(vec2(u/19.+sd,y/23.),0.).r-.75);
   float nb=max(1.,floor(W/3.+.5)),bay=W/nb,b=min(floor(u/bay),nb-1.),lu=u/bay-b,f=y<gf?-1.:floor((y-gf)/fh),lv=y<gf?y/gf:fract((y-gf)/fh);
   float h=hs(sd*7.3+b*3.7+f*11.9+(sX?(vN.x>0.?51.:77.):bk?33.:0.)),h2=hs(sd*3.1+(sX?5.:bk?9.:0.)),id=-1.;
   bool up=f>=0.&&f<nf;c=wall;
   if(fr){
     if(f<0.){
       if(ty==3.){float dr=floor(hs(sd*5.1)*nb);id=b==dr?(h2<.5?56.:62.):h<.30?57.:h<.62?58.:h<.9?59.:61.;}
       else if(ty==4.)id=40.+floor(h*8.)-(h>.5&&h<.75?2.:0.);
       else if(ty==1.){float dr=floor(nb*.5);id=b==dr?37.:h<.35?33.:h<.7?48.+floor(h*20.)-floor(h*20./8.)*8.:36.;if(id==36.)id=32.;}
       else id=32.+floor(h*8.);
       if(ty==4.&&id>43.5&&id<45.5)id=40.;
       lv=clamp(y/3.,0.,1.);if(y>3.)id=-1.;}
     else if(up){
       if(ty==1.)id=24.+floor(h*8.);else if(ty==2.)id=16.+floor(h*8.);
       else if(ty==3.)id=floor(h*8.);else if(ty==4.)id=f<1.?(h2<.4?44.:h2<.6?45.:floor(h*8.)):floor(h*8.);
       else id=(h2<.45?8.:h2<.6?16.:0.)+floor(h*8.);}}
   else if(bk){if(up||f<0.)id=h<.55?floor(h*14.5):48.+floor(h*8.);}
   else{bool wn=(ty==1.||ty==2.)?h2<.7:h2<.3;if(up)id=wn&&h<.75?floor(h*10.6):h<.5?-1.:48.+floor((h-.5)*15.9);else if(f<0.)id=h<.62?-1.:h<.70?54.:49.+floor((h-.7)*16.);if(id==54.&&f>=0.)id=48.;}
   if(ty!=3.&&ty!=4.&&f>=0.&&(y-gf)/fh-f<.05)c*=.86;
#ifdef GL2X
   if(id>=0.){vec2 dx=vec2(dFdx(u)/bay,dFdx(y)/3.),dy=vec2(dFdy(u)/bay,dFdy(y)/3.);vec3 q=vec3(lu,clamp(lv,0.,1.),id);vec4 t=textureGrad(tW,q,dx,dy);float g=textureGrad(tG,q,dx,dy).r;
     c=c*(1.-t.a)+t.rgb;c=glass(c,g);}
#endif
   // 遠いマンションは、ベランダを絵で描く（近くは本物の形を置く）
   if(ty==1.&&fr&&up&&vA.w<.5){float yy=(y-gf)-f*fh;if(yy<1.12)c=mtl(vec2(u,y)/2.,vB.a)*tint*1.03*(yy<.14?.72:1.);else c*=.80;}
   if(y>H-.95&&ty!=3.&&ty!=4.){c=wall*1.02;if(y>H-.13)c=wall*1.12;else if(y>H-.95&&y<H-.90)c*=.8;}
   c*=mix(.70,1.,smoothstep(-.1,1.5,y))*mix(.88,1.,smoothstep(1.,13.,y));}
 diffuseColor.rgb=c;}`);
 // 小さな部品の箱：aT=(色, 種類 0-15:質感 100-:窓の絵 200:看板) aR=(絵の範囲 または くり返し)
 const dMat=mk("td1","attribute vec4 aT,aR;varying vec4 vT,vR;","vT=aT;vR=aR;","varying vec4 vT,vR;",`
{float k=floor(vT.a+.5);bool sX=abs(vN.x)>.5,top=abs(vN.y)>.5;float u=sX?(vN.x>0.?vD.z-vP.z:vP.z):(vN.z>0.?vP.x:vD.x-vP.x),W=sX?vD.z:vD.x;vec3 c;
 bool face=!top&&((vD.x<vD.z)==sX);
 if(k<99.){c=mtl(top?vP.xz/2.:vec2(u,vP.y)/2.,k)*vT.rgb;}
#ifdef GL2X
 else if(k<199.){if(face){vec2 r=vec2(u/W,vP.y/vD.y)*vR.xy,q=fract(r);vec4 t=textureGrad(tW,vec3(q,k-100.),dFdx(r),dFdy(r));if(vR.z>.5&&t.a<.4)discard;c=vT.rgb*(1.-t.a)+t.rgb;if(vR.w>.5)c=glass(c,textureGrad(tG,vec3(q,k-100.),dFdx(r),dFdy(r)).r);}
   else{if(vR.z>.5&&!top)discard;c=vT.rgb*.92;}}
#endif
 else{c=face?texture2D(tS,vR.xy+vec2(u/W,vP.y/vD.y)*vR.zw).rgb:vT.rgb;}
 diffuseColor.rgb=c;}`);
 // 屋根：aT=(瓦の色, 質感) aR=(妻の壁の色, 棟の向き)
 const rMat=mk("tr1","attribute vec4 aT,aR;attribute float part;varying vec4 vT,vR;varying float vPt;","vT=aT;vR=aR;vPt=part;","varying vec4 vT,vR;varying float vPt;",`
{vec3 c;float sl=length(vec2(vD.y,vD.z*.5));if(vPt<.5){float v=vP.y/vD.y*sl;c=mtl(vec2(vP.x/1.7,v/1.7),vT.a)*vT.rgb*1.45;c*=mix(.86,1.05,vP.y/vD.y);}
 else if(vPt<1.5)c=mtl(vP.xz/2.,7.)*vec3(.36,.28,.22);else if(vPt<2.5)c=mtl(vec2(vP.z,vP.y)/2.,0.)*vR.rgb*.93;else c=vT.rgb*.62;
 diffuseColor.rgb=c;}`);
 rMat.side=THREE.DoubleSide;nearFade(dMat);nearFade(rMat);

 /* ---- 建物の一覧をつくる ---- */
 const DIM=INST.dim,B=[],hsh=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v);},pick=(a,h)=>a[Math.min(a.length-1,Math.floor(h*a.length))];
 const LIGHT=["#efece4","#e6e0d2","#dcd6c8","#f3f1ec","#d9d2c0","#cfcac0","#e9e2cf","#d3d6d6","#e2d5bf","#f0e9da"],MIDC=["#b9ab95","#a99b88","#c3b49a","#9fa3a4","#b7b9b8","#c9b8a6","#a88f78","#8f9aa0"],DARK=["#7b5a48","#8a6350","#6c6a68","#5d6468","#744b3c","#7d756a"],WOOD=["#8a6242","#6e4b33","#a07a55","#5b4030"];
 const KAW=["#5b6068","#4d5157","#6a6f74","#555b60","#5e4a40","#4a5560"];
 let n=0;for(const [m,a] of Object.entries(INST.inst)){const D=DIM[m];for(let k=0;k<a.length;k+=6){const i=n++,x=a[k],z=a[k+1];if(skip&&skip(x,z))continue;
   let w=D[0]*a[k+3],h=D[1]*a[k+4],d=D[2]*a[k+5];const area=w*d,h1=hsh(i,1),h2=hsh(i,2),h3=hsh(i,3),h4=hsh(i,4);
   w=Math.max(1.2,w-.12-h3*.35);d=Math.max(1.2,d-.12-h4*.35);h=Math.max(2.8,h+(h1-.5)*.16);
   const com=m==="diner"||m==="produce"||m==="pharmacy"||m==="kabuki"||m==="shibuya"||m==="zakkyo"||m==="dept"||(m==="clinic"&&h2<.45);
   let ty;if(h<=11.2&&area<150&&w>2.4){ty=com?(h1<.42?4:5):3;}else if(m==="apart"||m==="condo")ty=1;else if(m==="dept"||(com&&h>22&&h1<.35)||area>700)ty=2;else if(com)ty=h1<.8?0:1;else ty=h1<.62?1:0;
   if(w<2.6)ty=ty===1?0:ty;
   let ml,tn;if(ty===3){ml=pick([3,3,0,0,7],h2);tn=ml===7?pick(WOOD,h3):pick(LIGHT,h3);}else if(ty===4){ml=pick([7,7,11,0],h2);tn=ml===0?pick(LIGHT,h3):pick(WOOD,h3);}
   else if(ty===1){ml=pick([1,1,4,0,4,6],h2);tn=h4<.55?pick(LIGHT,h3):h4<.85?pick(MIDC,h3):pick(DARK,h3);}
   else if(ty===2){ml=pick([1,6,9,8,2],h2);tn=h4<.5?pick(LIGHT,h3):h4<.9?pick(MIDC,h3):pick(DARK,h3);}
   else{ml=pick([0,1,1,4,6,2,0,6],h2);tn=h4<.6?pick(LIGHT,h3):h4<.86?pick(MIDC,h3):pick(DARK,h3);}
   const gab=(ty===3||ty===4)&&w>2.6&&d>2.6&&hsh(i,5)<(ty===4?.95:.72)&&Math.min(w,d)<12,rise=gab?Math.min(2.3,Math.max(.8,Math.min(w,d)*.24)):0,hb=h-(gab?Math.min(rise*.8,h*.3):0);
   const c=new THREE.Color(tn),X=x*U,Z=z*U;B.push({i,x:X,z:Z,y:gy(X,Z)-.08*U,r:a[k+2],w,h,d,hb,ty,ml,col:c,gab,rise,rad:Math.hypot(w,d)/2*U,rc:pick(KAW,h4),bal:pick([0,1,11,9],h3),m});}}

 /* ---- 近い建物につける部品（建物ごとに一度だけ作って覚えておく） ---- */
 const HB=["#f3ead2","#4a2c1c","#ffffff","#1f4e9c","#2a2622","#b3261a","#e8dcc0","#e9f4fb","#f7c928","#7a1f16","#1e5b4a","#ffffff","#1d1b1a","#efe3c6","#efe6ee","#2f7d4f","#231512","#5a2f8a","#ffffff","#2a3550","#f2e8cf","#59442f","#33456b","#d8431f"];
 const sigH=i=>[(i%4)/4,(11.25-Math.floor(i/4)*.75)/12,.25,.75/12],sigV=i=>[(i%16)/16,(i<16?4.5:1.5)/12,1/16,.25];
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3(),C=new THREE.Color();
 function parts(b){const big=[],sml=[],BM=new THREE.Matrix4().makeRotationY(b.r).setPosition(b.x,b.y,b.z),w=b.w,d=b.d,hw=w/2,hd=d/2,H=b.hb,i=b.i;let hk=10;const h=()=>hsh(i,hk++);
   // 箱：中心x, 下の高さy, 中心z, 幅, 高さ, 奥行, 色, 種類, 絵の範囲, 前後の傾き
   const box=(L,x,y,z,sx,sy,sz,col,k,R,tilt)=>{E.set(tilt||0,0,0);M.compose(V.set(x*U,y*U,z*U),Q.setFromEuler(E),S.set(sx*U,sy*U,sz*U)).premultiply(BM);C.set(col);L.push(...M.elements,C.r,C.g,C.b,k||0,...(R||[1,1,0,0]));};
   const wc="#"+b.col.getHexString(),dk="#"+b.col.clone().multiplyScalar(.82).getHexString(),lt="#"+b.col.clone().lerp(new THREE.Color("#ffffff"),.25).getHexString();
   const ty=b.ty,gf=ty===3?2.85:ty===4?3:ty===5?3.3:3.6,pr=(ty===3||ty===4)?.35:.95,nf=H<gf+1?0:Math.max(0,Math.floor((H-gf-pr)/2.95+.35)),fh=nf?(H-gf-pr)/nf:3,nb=Math.max(1,Math.floor(w/3+.5)),bay=w/nb;
   if(b.gab){box(big,0,H-.16,0,(b.rx?d:w)+.75,.16,d+.75,"#5a4636",7);}
   else if(H>6){ // 屋上：塔屋・水タンク・室外機・手すり・看板
     const n1=h();if(w>4.5&&d>5&&H>12){const pw=Math.min(3.4,w*.5),pd=Math.min(4.2,d*.4),px=(h()-.5)*(w-pw)*.8;box(big,px,H,-hd+pd/2+.4,pw,2.7,pd,wc,b.ml);if(n1<.6)box(big,px,H+2.7,-hd+pd/2+.4,Math.min(2,pw*.7),1.6,Math.min(2,pd*.6),"#dfe3e0",170,[1,1,0,0]);}
     if(w>3)for(let q=0,e=1+Math.floor(h()*3);q<e;q++)box(sml,-hw+.9+q*1.1,H,hd-1.5-h()*2,.85,.75,.35,"#dcdedb",164);
     box(big,0,H,hd-.12,w-.05,.95*0+.08,.22,lt,0);
     if(h()<.45&&w>3){const z0=hd-.3;box(big,0,H,z0,w-.3,1.1,.04,"#a9b0b2",167,[Math.max(1,Math.round(w/2.4)),1,1,0]);}
     if(H>14&&H<38&&w>5&&(ty===0||ty===2)&&h()<.32){const sw=Math.min(w*.9,9),sh=sw*.5,a=h()<.5?0:1;box(big,0,H+.7,hd-.5,sw,sh,.25,"#c9cccb",200,[a*.25,0,.25,.125]);for(const q of [-.4,0,.4])box(big,q*sw,H,hd-.7,.14,.8,.14,"#8d9396",9);}}
   if(ty===0||ty===5||ty===2&&h()<.6){ // お店の看板・ひさし・縦の看板
     const si=Math.floor(h()*24),bh=ty===5?.55:.62,y0=2.98,sw=Math.min(w-.3,bh*4.2);box(big,0,y0,hd+.09,w-.1,bh,.18,HB[si],10);box(big,(h()-.5)*(w-sw-.2),y0+.02,hd+.13,sw,bh-.04,.18,HB[si],200,sigH(si));
     if(h()<.5){const ac=pick(["#b5382b","#2f6b4a","#e8dfcc","#2e4d7a","#c98a2d","#7a2f2a"],h());box(big,0,2.72,hd+.52,w-.3,.06,1.05,ac,10,0,.32);box(sml,0,2.38,hd+1.0,w-.3,.2,.04,ac,10);}
     if(ty!==2&&H>8){const s=h()<.5?-1:1,nn=Math.min(nf,1+Math.floor(h()*4)),sh=Math.min(2.7,fh*.92);for(let q=0;q<nn;q++){const v=Math.floor(h()*32);box(big,s*(hw-.2),gf+.25+q*fh,hd+.52,.16,sh,.82*Math.min(1,sh/2.7),"#d8d8d2",200,sigV(v));}
       box(sml,s*(hw-.2),gf+.1,hd+.1,.08,nn*fh,.08,"#7c8286",9);}
     if(h()<.35)box(sml,(h()-.5)*(w-1.2),0,hd+.28,.42,.95,.36,"#e9e6dd",200,sigV(Math.floor(h()*32)));}
   if(ty===4){const si=[0,4,6,9,12,13,14,20,21,22][Math.floor(h()*10)],sw=Math.min(w*.62,3.2);box(big,0,2.62,hd+.5,w+.3,.09,1.25,b.rc,5,0,.36);box(big,0,H>5?3.05:2.3,hd+(H>5?.2:.3),sw,sw/4.4,.1,HB[si],200,sigH(si));
     if(h()<.6)for(const s of [-1,1])box(sml,s*(hw-.4),1.75,hd+.55,.34,.62,.34,"#d8341f",200,[.5,0,.125,.125]);}
   if(ty===1){ // ベランダ
     const st=Math.floor(h()*4),dep=1.25,z=hd+dep/2,lo=st===3?-1:0;for(let f=0;f<nf;f++){const y=gf+f*fh;box(big,0,y-.1,z,w-.1,.17,dep,lt,0);
       if(st===0)box(big,0,y+.07,hd+dep-.05,w-.1,1.08,.1,wc,b.bal);else if(st===1)box(big,0,y+.07,hd+dep-.04,w-.1,1.08,.05,"#a9bfc4",169,[nb,1,0,1]);else if(st===2)box(big,0,y+.07,hd+dep-.04,w-.1,1.1,.05,"#d5d8d6",167,[nb*2,1,1,0]);else box(big,0,y+.07,hd+dep-.05,w-.1,1.08,.08,"#e2e4e1",168,[nb,1,0,0]);
       for(const s of [-1,1])box(big,s*(hw-.1),y+.07,z,.1,st===2?1.08:fh-.17,dep,wc,b.ml);if(f<6)for(let q=1;q<nb;q++)box(sml,-hw+q*bay,y+.07,z,.05,2.1,dep-.12,"#e8eae7",10);}
     box(big,0,gf-.42,hd+.75,Math.min(w*.6,3.6),.2,1.5,lt,0);}
   if(ty===0||ty===2){ // 柱形と階の帯：壁に凹凸をつける
     if(h()<.55&&nf>1){const cw=.34+h()*.2;for(let q=0;q<=nb;q++)box(q%nb?sml:big,-hw+cw/2+q*(w-cw)/nb,gf,hd+.07,cw,H-gf-.95,.14,lt,b.ml);}
     else if(h()<.6)for(let f=0;f<nf;f++)box(sml,0,gf+f*fh-.12,hd+.09,w,.24,.18,lt,0);}
   if(!b.gab)box(big,0,H-.95,hd+.06,w+.06,1.02,.14,lt,b.ml);
   // 室外機・配管・自販機・植木鉢
   if(ty!==1)for(let f=0;f<Math.min(nf,4);f++)if(h()<.42){const s=h()<.5?-1:1;box(sml,s*(hw+.2),gf+f*fh+.35,(h()-.5)*(d-1.5),.32,.62,.85,"#dcdedb",164);}
   if(h()<.7)box(sml,(h()<.5?-1:1)*(hw-.12),0,hd+.07,.09,H-.4,.09,h()<.5?"#cfd2ce":"#6e655b",9);
   if(h()<(ty===3?.12:.3)&&w>3.4){const e=h()<.5;box(sml,(h()-.5)*(w-1.2),0,hd+.36,.98,1.86,.7,e?"#b8301f":"#c9d3d9",e?165:166);}
   if(h()<.5&&ty!==1){const e=1+Math.floor(h()*3);for(let q=0;q<e;q++){const x=(h()-.5)*(w-.8);box(sml,x,0,hd+.25,.34,.3,.34,pick(["#a5552f","#8a8f8f","#d9d4c6"],h()),10);box(sml,x,.28,hd+.25,.42,.3+h()*.45,.42,pick(["#4c7a3c","#5d8b46","#3d6a38"],h()),14);}}
   return {big:new Float32Array(big),sml:new Float32Array(sml)};}

 /* ---- まとめて描く：カメラが動いたときだけ、近い順に並べなおす ---- */
 const geoB=()=>{const g=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),ix=[];const a=g.index.array;for(let i=0;i<a.length;i++)if(Math.floor(i/6)!==3)ix.push(a[i]);g.setIndex(ix);return g;}; // 底の面はいらない
 const inst=(g,m,max,names)=>{const im=new THREE.InstancedMesh(g,m,max);im.count=0;im.frustumCulled=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.at=names.map(nm=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(max*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(nm,a);return a;});scene.add(im);return im;};
 const flush=(im,c)=>{im.count=c;im.instanceMatrix.updateRange.count=c*16;im.instanceMatrix.needsUpdate=true;for(const a of im.at){a.updateRange.count=c*4;a.needsUpdate=true;}};
 const MB_=1600,MD=12000,MR=600,gBox=geoB(),iB=inst(gBox,bMat,MB_,["aA","aB"]),gD=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),iD=inst(gD,dMat,MD,["aT","aR"]);
 const gR=new THREE.BufferGeometry();{const P=[],N=[],T_=[],t=(a,b,c,p)=>{const A=new THREE.Vector3(...a),B_=new THREE.Vector3(...b),C_=new THREE.Vector3(...c),n=B_.clone().sub(A).cross(C_.clone().sub(A)).normalize();P.push(...a,...b,...c);for(let q=0;q<3;q++){N.push(n.x,n.y,n.z);T_.push(p);}},q=(a,b,c,d,p)=>{t(a,b,c,p);t(a,c,d,p);};
   // 棟はX方向。スロープ2枚・妻の三角・棟の瓦
   q([-.5,0,.5],[.5,0,.5],[.5,1,0],[-.5,1,0],0);q([.5,0,-.5],[-.5,0,-.5],[-.5,1,0],[.5,1,0],0);t([.45,0,.44],[.45,0,-.44],[.45,.94,0],2);t([-.45,0,-.44],[-.45,0,.44],[-.45,.94,0],2);
   for(const s of [-1,1]){const x=s*.5,x2=s*.485;q([x,0,.5],[x,1,0],[x2,.90,0],[x2,-.1,.5],3);q([x,0,-.5],[x,1,0],[x2,.90,0],[x2,-.1,-.5],3);}
   q([-.505,.97,.035],[.505,.97,.035],[.505,1.09,.02],[-.505,1.09,.02],3);q([.505,.97,-.035],[-.505,.97,-.035],[-.505,1.09,-.02],[.505,1.09,-.02],3);q([-.505,1.09,.02],[.505,1.09,.02],[.505,1.09,-.02],[-.505,1.09,-.02],3);
   gR.setAttribute("position",new THREE.Float32BufferAttribute(P,3));gR.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));gR.setAttribute("part",new THREE.Float32BufferAttribute(T_,1));}
 const iR=inst(gR,rMat,MR,["aT","aR"]);
 for(const b of B){M.makeRotationY(b.r).setPosition(b.x,b.y,b.z);b.M=M.clone().scale(S.set(b.w*U,b.hb*U,b.d*U)).elements.slice();
   if(b.gab){const fr=hsh(b.i,6)<(b.w>b.d?.2:.5);/* 妻入り */const rx=fr?b.d+.8:b.w+.8,rz=fr?b.w+.8:b.d+.8;b.R=new THREE.Matrix4().makeRotationY(b.r+(fr?Math.PI/2:0)).setPosition(b.x,b.y+(b.hb-.02)*U,b.z).scale(S.set(rx*U,b.rise*U,rz*U)).elements.slice();b.rcC=new THREE.Color(b.rc);}
   b.rn=hsh(b.i,7);}
 const FAR_=2600,BIG=150*U,SML=72*U,order=[];let lx=1e9,lz=1e9;
 function rebuild(cx,cz){order.length=0;for(const b of B){const D=Math.hypot(b.x-cx,b.z-cz)-b.rad;if(D<FAR_){b.D=D;order.push(b);}}order.sort((p,q)=>p.D-q.D);
   let nb=0,nd=0,nr=0;const a=iB.instanceMatrix.array,A=iB.at[0].array,Bb=iB.at[1].array,dm=iD.instanceMatrix.array,dT=iD.at[0].array,dR=iD.at[1].array,rm=iR.instanceMatrix.array,rT=iR.at[0].array,rR=iR.at[1].array;
   for(const b of order){if(nb>=MB_)break;const near=b.D<BIG;a.set(b.M,nb*16);A.set([b.ty,b.ml,b.rn,near?1:0],nb*4);Bb.set([b.col.r,b.col.g,b.col.b,b.bal],nb*4);nb++;
     if(b.R&&nr<MR){rm.set(b.R,nr*16);rT.set([b.rcC.r,b.rcC.g,b.rcC.b,5],nr*4);rR.set([b.col.r,b.col.g,b.col.b,0],nr*4);nr++;}
     if(near){const p=b.P||(b.P=parts(b));for(const L of b.D<SML?[p.big,p.sml]:[p.big]){for(let k=0;k<L.length&&nd<MD;k+=24){for(let q=0;q<16;q++)dm[nd*16+q]=L[k+q];for(let q=0;q<4;q++){dT[nd*4+q]=L[k+16+q];dR[nd*4+q]=L[k+20+q];}nd++;}}}}
   flush(iB,nb);flush(iD,nd);flush(iR,nr);T.stat={nb,nd,nr};}
 function update(){const x=cam.position.x,z=cam.position.z;if(Math.hypot(x-lx,z-lz)>7*U){lx=x;lz=z;rebuild(x,z);}}
 const T={LD,B,TX,mk,inst,flush,update,rebuild,iB,iD,iR};return T;}

/* ---- 近いものだけを描く：カメラが7m動くごとに並べなおす ---- */
const NEARS=[];
function nearSet(geo,mat_,items,range,names){const im=new THREE.InstancedMesh(geo,mat_,Math.max(1,items.length));im.count=0;im.frustumCulled=false;im.at=(names||[]).map(([n,k])=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,items.length)*k),k);geo.setAttribute(n,a);return a;});scene.add(im);
  NEARS.push({im,items,range:range*U,names:names||[]});return im;}
let nearX=1e9,nearZ=1e9;
function updateNear(){const x=cam.position.x,z=cam.position.z;if(Math.hypot(x-nearX,z-nearZ)<7*U)return;nearX=x;nearZ=z;
  for(const s of NEARS){const a=s.im.instanceMatrix.array;let c=0;for(const p of s.items){if(Math.abs(p.x-x)>s.range||Math.abs(p.z-z)>s.range||Math.hypot(p.x-x,p.z-z)>s.range)continue;a.set(p.M,c*16);s.im.at.forEach((t,k)=>t.array.set(p.A[k],c*s.names[k][1]));c++;}
    s.im.count=c;s.im.instanceMatrix.updateRange.count=c*16;s.im.instanceMatrix.needsUpdate=true;s.im.at.forEach((t,k)=>{t.updateRange.count=c*s.names[k][1];t.needsUpdate=true;});}}

/* ---- いろいろな形を、頂点の色つきで1つにまとめる ---- */
function Geo(){const P=[],N=[],Cc=[],Rf=[],c=new THREE.Color(),m=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler(),o={
  add(g,col,x,y,z,rx,ry,rz,sx,sy,sz){g=g.index?g.toNonIndexed():g;q.setFromEuler(e.set(rx||0,ry||0,rz||0));m.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(sx??1,sy??sx??1,sz??sx??1));nm.getNormalMatrix(m);c.set(col);const p=g.attributes.position,n=g.attributes.normal;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);Cc.push(c.r,c.g,c.b);Rf.push(o.rf);}return o;},rf:0,set(v){o.rf=v;return o;},
  raw(p,n,q){P.push(...p);N.push(...n);Cc.push(q[0],q[1],q[2]);Rf.push(q[3]);return o;},
  box(w,h,d,col,x,y,z,rx,ry,rz){return o.add(new THREE.BoxGeometry(w,h,d),col,x,y,z,rx,ry,rz);},
  cyl(r1,r2,h,col,x,y,z,seg,rx,ry,rz,open){return o.add(new THREE.CylinderGeometry(r1,r2,h,seg||10,1,!!open),col,x,y,z,rx,ry,rz);},
  sph(r,col,x,y,z,sx,sy,sz,seg){return o.add(new THREE.SphereGeometry(r,seg||10,Math.ceil((seg||10)*.6)),col,x,y,z,0,0,0,sx,sy,sz);},
  tor(R,r,col,x,y,z,rx,ry,rz,a,b){return o.add(new THREE.TorusGeometry(R,r,a||6,b||20),col,x,y,z,rx,ry,rz);},
  // 2点を結ぶ棒
  rod(r,col,a,b,seg,r2){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),l=d.length();const g=new THREE.CylinderGeometry(r2??r,r,l,seg||8);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())));const M_=A.add(B).multiplyScalar(.5);return o.add(g,col,M_.x,M_.y,M_.z);},
  // 横から見た輪郭（x:前後 y:高さ）を、幅 w に押し出す
  ext(pts,w,col,x,y,z,bev){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));const g=new THREE.ExtrudeGeometry(s,{depth:w-(bev?bev*2:0),bevelEnabled:!!bev,bevelThickness:bev||0,bevelSize:bev||0,bevelOffset:bev?-bev:0,bevelSegments:2,curveSegments:8});g.translate(0,0,-(w-(bev?bev*2:0))/2);return o.add(g,col,x||0,y||0,z||0);},
  geo(){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("color",new THREE.Float32BufferAttribute(Cc,3));g.setAttribute("rf",new THREE.Float32BufferAttribute(Rf,1));return g;}};return o;}
const vcMat=()=>nearFade(new THREE.MeshLambertMaterial({vertexColors:true}));

/* ---- 電柱：コンクリートの柱・腕木・碍子・変圧器・足場ボルト・標識板 ---- */
function makePoles(poles){const g=Geo(),CON="#a9a8a1",ST="#8b9094",W_="#e9e8e2";g.cyl(.10,.17,10,CON,0,5,0,10);
  for(const y of [7.62,8.79]){g.box(2.1,.09,.09,ST,0,y,.1);for(const x of [-.88,0,.88]){g.cyl(.035,.05,.2,W_,x,y+.14,.1,8);}}
  g.rod(.025,ST,[-.75,7.62,.1],[0,7.0,.1],5).rod(.025,ST,[.75,7.62,.1],[0,7.0,.1],5);
  g.cyl(.24,.24,.72,"#b9bdbd",.42,6.6,.12,12).cyl(.26,.26,.05,"#8b9094",.42,6.98,.12,12).box(.5,.08,.1,ST,.22,6.3,.1).box(.34,.42,.22,"#c9cbc8",0,3.6,.2);
  for(let k=0;k<9;k++)g.box(.34,.025,.025,"#6d7276",0,2.4+k*.45,0,0,k%2?.5:-.5,0);
  g.cyl(.176,.178,1.3,"#d9c23a",0,1.0,0,10,0,0,0,true);for(let k=0;k<4;k++)g.cyl(.18,.18,.14,"#2b2b2b",0,.5+k*.32,0,10,0,0,0,true);
  g.box(.24,.75,.02,"#e8efe9",0,2.05,.165).box(.2,.1,.024,"#2f6db3",0,2.3,.166);
  const o=new THREE.Object3D();return nearSet(g.geo(),vcMat(),poles.map(p=>{o.position.set(p.x,gy(p.x,p.z)-.1*U,p.z);o.rotation.set(0,p.r,0);o.scale.setScalar(U);o.updateMatrix();return {x:p.x,z:p.z,M:o.matrix.elements.slice()};}),165);}

/* ---- 木：枝のある幹と、葉のかたまりの板を重ねた樹冠。4種類（広葉・いちょう・松・桜） ---- */
function makeTrees(list){let sd=7;const rr=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff;},P=[],N=[],T_=[],Sd=[],v=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler(),n=22;
  for(let k=0;k<n;k++){const y=1-2*(k+.5)/n,r=Math.sqrt(1-y*y),a=k*2.39996,R=.60+.12*rr(),c=[Math.cos(a)*r*R,y*R*.92,Math.sin(a)*r*R],s=.62+.2*rr();q.setFromEuler(e.set((rr()-.5)*1.5,a+rr()*1.4,(rr()-.5)*1.2));
    for(const [u,w] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){v.set((u-.5)*2*s,(w-.5)*2*s,0).applyQuaternion(q);const p=[c[0]+v.x,c[1]+v.y,c[2]+v.z];P.push(...p);const l=Math.hypot(...p)||1;N.push(p[0]/l,p[1]/l*.8+.45,p[2]/l);T_.push(u,w);Sd.push(.62+.38*Math.max(0,Math.min(1,(p[1]+.8)/1.5)));}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(T_,2));g.setAttribute("sd",new THREE.Float32BufferAttribute(Sd,1));
  const tx=new THREE.TextureLoader().load("models/bw_leaf.webp");tx.anisotropy=2;
  const m=new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide,alphaTest:.38});m.customProgramCacheKey=()=>"leaf";
  m.onBeforeCompile=sh=>{sh.uniforms.uWt=WATER.t;sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nattribute vec4 aL;attribute float sd;varying vec4 vL;uniform float uWt;").replace("#include <begin_vertex>","#include <begin_vertex>\nvL=vec4(aL.rgb*sd,aL.a);transformed.x+=sin(uWt*1.3+instanceMatrix[3].x*.01+position.y*2.)*.018;")
     // 葉の裏も表と同じ明るさにする（板だと分からないように）
     .replace("#include <lights_lambert_vertex>","#include <lights_lambert_vertex>\n#ifdef DOUBLE_SIDED\nvLightBack=vLightFront;vIndirectBack=vIndirectFront;\n#endif");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec4 vL;").replace("#include <map_fragment>","vec4 tl=texture2D(map,vec2((clamp(vUv.x,.01,.99)+floor(vL.a+.5))*.25,vUv.y));diffuseColor.rgb*=tl.rgb*vL.rgb*vec3(1.10,1.02,1.0);diffuseColor.a=tl.a;");};
  // 幹
  const tg=Geo();tg.cyl(.55,1,1,"#ffffff",0,.5,0,8,0,0,0,true);for(let k=0;k<4;k++){const a=k*1.7;tg.rod(.42,"#f2f2f2",[0,.72,0],[Math.cos(a)*3.0,1.12+k*.05,Math.sin(a)*3.0],5,.16);}
  const o=new THREE.Object3D(),leaf=[],trunk=[];
  list.forEach(([x0,z0,h0],i)=>{const x=x0*U,z=z0*U,y=gy(x,z)-.1*U,h=Math.min(20,Math.max(3.4,h0)),hs=k=>{const s=Math.sin(i*12.98+k*78.2)*43758.5;return s-Math.floor(s);};
    // 境内と公園は桜・いちょう・松をまぜる。背の高い木はいちょうが多い
    const t=hs(1),sp=h>11?(t<.42?1:0):h<6?(t<.35?2:t<.6?3:0):(t<.2?1:t<.55?3:t<.66?2:0),cr=Math.min(4.8,Math.max(1.5,h*(sp===1?.25:.33)))*(.92+hs(2)*.16),sy=sp===1?1.55:sp===2?.62:.95,cy=h-cr*sy*.86,g_=.9+hs(3)*.2;
    o.position.set(x,y+cy*U,z);o.rotation.set(0,hs(4)*6.28,0);o.scale.set(cr*U,cr*sy*U,cr*U);o.updateMatrix();leaf.push({x,z,M:o.matrix.elements.slice(),A:[[g_*(.96+hs(5)*.08),g_,g_*.96,sp]]});
    const tr=Math.min(.42,.10+h*.022);o.position.set(x,y,z);o.scale.set(tr*U,(cy+cr*.15)*U,tr*U);o.updateMatrix();trunk.push({x,z,M:o.matrix.elements.slice()});});
  nearSet(g,nearFade(m),leaf,168,[["aL",4]]);const tm=new THREE.MeshLambertMaterial({color:"#77604c"});tm.customProgramCacheKey=()=>"bark";
  tm.onBeforeCompile=sh=>{Object.assign(sh.uniforms,TOWN.TX);sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec2 vB;").replace("#include <begin_vertex>","#include <begin_vertex>\nvB=vec2(atan(position.x,position.z)/3.14159,position.y*length(instanceMatrix[1].xyz)/22.);");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec2 vB;\n#if __VERSION__>=300\nuniform mediump sampler2DArray tM;\n#endif").replace("#include <color_fragment>","\n#if __VERSION__>=300\ndiffuseColor.rgb*=texture(tM,vec3(vB,15.)).rgb*1.35;\n#endif");};
  nearSet(tg.geo(),nearFade(tm),trunk,168);}

/* ---- 中央分離帯などの低い植え込み ---- */
function makeBushes(items){let g=new THREE.IcosahedronGeometry(.5,2);const p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+.10*Math.sin(v.x*23+v.y*17)*Math.cos(v.z*21+v.y*9);p.setXYZ(i,v.x*n,v.y*n,v.z*n);}g.computeVertexNormals();
  const m=new THREE.MeshLambertMaterial({color:"#ffffff"});m.customProgramCacheKey=()=>"bush";m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nattribute vec4 aL;varying vec4 vL;varying vec3 vQ;").replace("#include <begin_vertex>","#include <begin_vertex>\nvL=aL;vL.rgb*=.62+.55*clamp(position.y+.5,0.,1.);vQ=(instanceMatrix*vec4(position,1.)).xyz;");
    sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec4 vL;varying vec3 vQ;float h3(vec3 p){return fract(sin(dot(floor(p),vec3(12.98,78.2,37.7)))*4375.5);}").replace("#include <color_fragment>","diffuseColor.rgb=vL.rgb*(.78+.42*h3(vQ*.9)+.16*h3(vQ*2.3));\nif(vL.a>.5&&h3(vQ*1.1+7.)>.93)diffuseColor.rgb=vec3(.93,.45,.62);");};
  return nearSet(g,m,items,130,[["aL",4]]);}
