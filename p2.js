// まちかど宅配便：追加の遊び（ランク・称号・図鑑・ライバルとのランク戦・常連さん・営業所の後輩・着せ替え・写真）
// index.html の本体のあとに読み込む。本体の変数（S, jobs, BT など）をそのまま使う
const P2=(()=>{
const G=GDATA,st=()=>S.st||(S.st={}),inc=(k,n=1)=>{const s=st();s[k]=(s[k]||0)+n;};
const dexO=()=>S.dex||(S.dex={items:{},homes:{},shops:{}});
const ITEMS_ALL=Object.values(CATI).flat().map(i=>i[0]),ITEM_N=new Set(ITEMS_ALL).size;
const nItems=()=>Object.keys(dexO().items).filter(k=>ITEMS_ALL.includes(k)).length,nShops=()=>Object.keys(dexO().shops).filter(k=>shops.some(s=>s.name===k)).length;
const nMarks=()=>Object.keys(dexO().marks||{}).length,regLv=r=>(S.reg||{})[r.id]||0,rvWon=id=>!!(S.rv||{})[id];
const trc=c=>(S.trc||{})[c]||0;

/* ---------- ランク（スコアで上がる） ---------- */
const rankOf=sc=>{let r=G.RANKS[0][1];for(const [t,n] of G.RANKS)if(sc>=t)r=n;return r;};
const nextRank=sc=>G.RANKS.find(([t])=>t>sc);

/* ---------- 称号（130個） ---------- */
const TT=[];const T_=(id,n,d,c)=>TT.push({id,n,d,c});
const steps=(pre,list,val,desc)=>list.forEach(([v,n])=>T_(pre+v,n,desc(v),()=>val()>=v));
steps("done",[[1,"はじめの一歩"],[10,"配達見習い"],[30,"町の配達員"],[50,"頼れる配達員"],[100,"百件配達"],[200,"配達の鬼"],[300,"配達職人"],[500,"伝説の配達員"],[1000,"千件配達"],[2000,"浅草の生き字引"]],()=>S.done,v=>`${v}件配達する`);
steps("earn",[[1e4,"最初の1万円"],[5e4,"小金持ち"],[1e5,"10万円プレイヤー"],[3e5,"稼ぎ頭"],[5e5,"敏腕配達員"],[1e6,"ミリオン配達員"],[3e6,"大富豪"],[1e7,"一千万の男女"]],()=>st().earn||0,v=>`これまでに${v.toLocaleString()}円稼ぐ`);
steps("km",[[1,"1kmライダー"],[5,"ご近所一周"],[10,"10kmライダー"],[30,"浅草めぐり"],[50,"隅田川マスター"],[100,"100kmの旅人"],[300,"東京〜名古屋"],[500,"日本縦断の途中"]],()=>st().km||0,v=>`合計${v}km走る`);
const TRN={f:["たまご運び","割れ物マイスター","ガラスの騎士"],s:["こぼさない人","汁物の達人","ラーメン運びの神"],c:["ひんやり便","アイス急便","氷の運び屋"],
  h:["ほかほか便","あつあつ名人","できたて配達人"],l:["いきもの係","命を運ぶ人","金魚の守護者"],u:["急ぎ足","特急便","光速配達"]};
for(const [c,ns] of Object.entries(TRN))[3,15,50].forEach((v,i)=>T_("tr"+c+v,ns[i],`${TR[c].ic}${TR[c].n}の荷物を${v}回届ける`,()=>trc(c)>=v));
const kinds=[["win","⏰時間指定を守って",["時間を守る人","時間厳守","人間時計"],[3,15,50]],["cod","💴着払いのお釣りを正しく",["お釣り計算","そろばん名人","歩く電卓"],[3,15,50]],
  ["oki","📦置き配で",["置き配OK","玄関前のプロ","そっと置く人"],[3,15,30]],["redel","🏠再配達で",["再配達ありがとう","あきらめない人","不在に負けない"],[1,10,30]]];
for(const [k,d,ns,vs] of kinds)vs.forEach((v,i)=>T_(k+v,ns[i],`${d}${v}回届ける`,()=>(st()[k]||0)>=v));
[[1,"お使い上手"],[10,"おつかいの達人"],[30,"町の便利屋"]].forEach(([v,n])=>T_("chain"+v,n,`連続のお使いを${v}回やりとげる`,()=>(S.chains||0)>=v));
[[5,"ていねい配達"],[30,"品質第一"],[100,"完璧主義者"]].forEach(([v,n])=>T_("perf"+v,n,`品質100%で${v}回届ける`,()=>(st().perf||0)>=v));
[[1,"落とし物係"],[10,"町のおまわりさん"],[30,"幸せを届ける人"]].forEach(([v,n])=>T_("lost"+v,n,`落とし物を${v}回返す`,()=>(st().lost||0)>=v));
[[1,"チラシ配り"],[10,"ポストの友"],[30,"町の広報係"]].forEach(([v,n])=>T_("fly"+v,n,`チラシ配りを${v}回やりとげる`,()=>(st().flyer||0)>=v));
[[5,"連続配達"],[15,"止まらない配達員"]].forEach(([v,n])=>T_("combo"+v,n,`品質80%以上で${v}件連続で届ける`,()=>(st().comboMax||0)>=v));
T_("bt1","対戦デビュー","対戦を1回する",()=>(st().btPlay||0)>=1);T_("bt10","対戦好き","対戦を10回する",()=>(st().btPlay||0)>=10);
[[1,"初勝利"],[5,"勝負師"],[20,"連戦連勝"],[50,"対戦の王者"]].forEach(([v,n])=>T_("btw"+v,n,`対戦で${v}回勝つ`,()=>(st().btWin||0)>=v));
G.RIVALS.forEach(r=>T_("rv_"+r.id,`${r.n.slice(2)}に勝った`,`ランク戦で${r.n}に勝つ`,()=>rvWon(r.id)));
G.TIERS.forEach((t,i)=>T_("tier"+i,["町内チャンピオン","区チャンピオン","宅配王"][i],`${t.n}のライバル全員に勝つ`,()=>G.RIVALS.filter(r=>r.t===i).every(r=>rvWon(r.id))));
G.REGULARS.forEach(r=>T_("reg_"+r.id,`${r.n.slice(2)}さんの大親友`,`${r.n}さんの仲良し度を10にする`,()=>regLv(r)>=10));
T_("regA","常連さんができた","だれかの仲良し度を3にする",()=>G.REGULARS.some(r=>regLv(r)>=3));
T_("regB","町の人気者","3人の仲良し度を6にする",()=>G.REGULARS.filter(r=>regLv(r)>=6).length>=3);
T_("regC","みんなの配達員","常連さん全員の仲良し度を10にする",()=>G.REGULARS.every(r=>regLv(r)>=10));
[[10,"荷物ずかん入門"],[30,"荷物はかせ"],[60,"荷物の目利き"],[100,"荷物の百科事典"],[ITEM_N,"荷物コンプリート"]].forEach(([v,n])=>T_("dexi"+v,n,`図鑑の荷物を${v}種類そろえる`,()=>nItems()>=v));
[[10,"お店の常連"],[30,"商店街通"],[shops.length,"全店制覇"]].forEach(([v,n])=>T_("dexs"+v,n,`${v}軒のお店から荷物を受け取る`,()=>nShops()>=v));
T_("mark4","名所さんぽ","名所を4か所たずねる",()=>nMarks()>=4);T_("markA","浅草名所めぐり",`名所を全部（${WD.marks.length}か所）たずねる`,()=>nMarks()>=WD.marks.length);
[[10,"ジム通い"],[30,"筋トレ好き"],[60,"鉄の脚"]].forEach(([v,n])=>T_("gym"+v,n,`ジムで${v}回きたえる`,()=>(S.gymCount||0)>=v));
[[10,"信号を守る人"],[50,"安全運転"],[200,"交通安全の鑑"]].forEach(([v,n])=>T_("sig"+v,n,`赤信号で${v}回止まって待つ`,()=>(st().sigOk||0)>=v));
[[1,"はい、チーズ"],[10,"写真好き"],[50,"浅草フォトグラファー"]].forEach(([v,n])=>T_("ph"+v,n,`写真を${v}枚撮る`,()=>(st().photo||0)>=v));
[[1,"先輩になった"],[4,"小さなチームの長"],[8,"営業所長"]].forEach(([v,n])=>T_("of"+v,n,`後輩を${v}人雇う`,()=>((S.ofc&&S.ofc.staff)||[]).length>=v));
[[1e4,"営業所のやりくり"],[1e5,"営業所の大黒柱"]].forEach(([v,n])=>T_("ofm"+v,n,`営業所の売り上げを合計${v.toLocaleString()}円回収する`,()=>((S.ofc&&S.ofc.tot)||0)>=v));
[[3,"おしゃれ配達員"],[10,"衣装持ち"],[G.COS.length,"ファッションリーダー"]].forEach(([v,n])=>T_("cos"+v,n,`着せ替えを${v}個そろえる`,()=>((S.cos&&S.cos.own)||[]).length>=v));
T_("own3","乗り物好き","乗り物を3台持つ",()=>S.owned.length>=3);
T_("ownA","乗り物コレクター","買える乗り物を全部持つ",()=>Object.keys(BODIES).filter(k=>avail(k)).every(k=>S.owned.includes(k)));
[[1,"今日もがんばる"],[7,"毎日コツコツ"],[30,"皆勤賞"]].forEach(([v,n])=>T_("dly"+v,n,`今日のチャレンジで${v}回ゴールする`,()=>(st().daily||0)>=v));
[[1,"ゴーストバスター"],[10,"幽霊より速い"]].forEach(([v,n])=>T_("gh"+v,n,`ゴースト対戦で${v}回勝つ`,()=>(st().ghostWin||0)>=v));
[[1,"お祭り好き"],[4,"浅草の祭り通"],[GDATA.EVENTS.length,"浅草の祭り博士"]].forEach(([v,n])=>T_("ev"+v,n,`お祭りの会場に${v}種類行く`,()=>Object.keys(S.evs||{}).length>=v));
const TTM=Object.fromEntries(TT.map(t=>[t.id,t]));
const titleName=()=>S.title&&TTM[S.title]?TTM[S.title].n:"";
let ttlQ=[];
function checkTitles(){if(BT)return;const own=S.ttl||(S.ttl={});const nw=[];for(const t of TT)if(!own[t.id]){let ok=false;try{ok=t.c();}catch(e){}if(ok){own[t.id]=Date.now();nw.push(t);}}
  if(nw.length){ttlQ.push(...nw);save();}}

/* ---------- 名所 ---------- */
const MARKS=WD.marks.map(m=>({name:m.name,x:m.x*U,y:m.z*U}));
function checkMarks(){if(BT)return;const D=dexO();D.marks=D.marks||{};for(const m of MARKS)if(!D.marks[m.name]&&Math.hypot(m.x-pl.x,m.y-pl.y)<45*U){D.marks[m.name]=Date.now();say(`📍 名所「${m.name}」をたずねた！（図鑑に記録）`,3);save();}}

/* ---------- 常連さん ---------- */
const REG_OF=new Map();G.REGULARS.forEach(r=>{const h=homes[r.home];if(h){REG_OF.set(h,r);}});
function regOffer(){const r=pick(G.REGULARS),to=homes[r.home];if(!to)return makeOffer();let o=makeOffer();
  let from=o.from;for(let k=0;k<40&&Math.hypot(from.x-to.x,from.y-to.y)<120*U;k++)from=pick(shops);
  if(from!==o.from){const [item,size,kg,tr="",price=1000]=pick(CATI[from.cat]||CATI.zakka),d=diffOf(kg,size,tr);Object.assign(o,{from,item,size,kg,tr,price,d,base:Math.round(780*(1+.08*d)/10)*10});if(o.oki&&/[cfhl]/.test(tr))o.oki=0;}
  const dm=Math.hypot(o.from.x-to.x,o.from.y-to.y)/U,m=1+.16*o.d;o.to=to;o.dm=Math.round(dm);o.reg=r;
  o.bonus=Math.round((dm*1.17+o.kg*39+o.size*65)*m*(o.win?1.15:1)/10)*10;o.par=Math.round((dm*.244+10)*(o.tr.includes("u")?.75:1));return o;}
function regAfter(j){const r=REG_OF.get(j.to);if(!r||j.bt)return "";const R=S.reg||(S.reg={}),n=(R[r.id]||0)+1;R[r.id]=n;
  const li=G.REG_LV.indexOf(n),gift=n>=3?Math.min(500,50*n):0;if(gift)S.money+=gift;
  return `<p style="background:#ffe9ef;border-radius:8px;padding:6px 8px">💗 <b>${r.n}さん</b>（常連さん・仲良し度 ${Math.min(n,10)}）${gift?`　心づけ ${yen(gift)}`:""}${li>=0?`<br><small>エピソード${li+1}</small><br>${r.ep[li]}`:""}</p>`;}

/* ---------- 営業所の後輩（待っている間もお金がたまる） ---------- */
const HIRE=[3000,6000,12000,24000,48000,96000,150000,250000],PER_LV=40,CAP_MIN=180;
const ofc=()=>S.ofc||(S.ofc={staff:[],bank:0,t:Date.now(),tot:0});
const ofcRate=()=>ofc().staff.reduce((a,s)=>a+PER_LV*s.lv,0);
function ofcTick(){if(BT)return;const o=ofc(),now=Date.now(),r=ofcRate();if(r>0){o.bank=Math.min(r*CAP_MIN,o.bank+r*(now-o.t)/60000);}o.t=now;}

/* ---------- 着せ替え ---------- */
const COSM=Object.fromEntries(G.COS.map(c=>[c[0],c]));
const cosO=()=>S.cos||(S.cos={own:[],eq:{}});
const COS_T={helm:"ヘルメット",shirt:"シャツ",pants:"ズボン",bag:"配達バッグ"},COS_D={helm:"#2b2a33",shirt:"#ffb703",pants:"#3a3945",bag:"#d9482b"};
let cosApplied="";
function applyCos(force){if(!RD.ready)return;const e=cosO().eq,key=JSON.stringify(e);if(!force&&key===cosApplied)return;cosApplied=key;
  const col=t=>new THREE.Color(e[t]&&COSM[e[t]]?COSM[e[t]][3]:COS_D[t]),C=[new THREE.Color("#e7b48c"),col("shirt"),col("pants"),new THREE.Color("#3a3f4a")];
  (RD.body||[]).forEach(o=>{const cw=o.userData.cw,a=o.geometry.attributes.color;if(!cw||!a)return;const n=cw.length/4;
    for(let i=0;i<n;i++){let r=0,g=0,b=0;for(let k=0;k<4;k++){const v=cw[i*4+k];r+=C[k].r*v;g+=C[k].g*v;b+=C[k].b*v;}a.array[i*3]=r;a.array[i*3+1]=g;a.array[i*3+2]=b;}a.needsUpdate=true;});
  if(RD.helm[0])RD.helm[0].material.color.copy(col("helm"));if(RD.bag)RD.bag.material.color.copy(col("bag"));}

/* ---------- 写真 ---------- */
const PH={on:false,yaw:0,pitch:.32,dist:9};
function photoOn(){close();PH.on=true;PH.yaw=pl.a+Math.PI*.8;PH.pitch=.3;PH.dist=8;paused=true;document.body.classList.add("photo");$("photobar").style.display="flex";}
function photoOff(){PH.on=false;document.body.classList.remove("photo");$("photobar").style.display="none";paused=false;}
function photoCam(cam){if(!PH.on)return;const y=gy(pl.x,pl.y),cx=Math.cos(PH.yaw),cz=Math.sin(PH.yaw);
  // 建物の中に入らないように、壁の手前までにする
  let dd=PH.dist;for(let q=1.2;q<=PH.dist;q+=.4){const t=tile(pl.x+cx*Math.cos(PH.pitch)*q*U,pl.y+cz*Math.cos(PH.pitch)*q*U);if(t===0||t===7){dd=Math.max(1.2,q-.6);break;}}
  const d=dd*U,h=Math.sin(PH.pitch)*d,r=Math.cos(PH.pitch)*d;
  cam.position.set(pl.x+Math.cos(PH.yaw)*r,y+1.3*U+h,pl.y+Math.sin(PH.yaw)*r);cam.lookAt(pl.x,y+1.2*U,pl.y);}
function photoShot(){renderer.render(scene,cam);const src=cv,w=src.width,h=src.height,c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");
  g.drawImage(src,0,0);const f=Math.max(12,Math.round(w/40)),near=MARKS.filter(m=>Math.hypot(m.x-pl.x,m.y-pl.y)<120*U).sort((a,b)=>Math.hypot(a.x-pl.x,a.y-pl.y)-Math.hypot(b.x-pl.x,b.y-pl.y))[0];
  const d=new Date(),ds=`${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`;
  g.fillStyle="rgba(0,0,0,.35)";g.fillRect(0,h-f*2.4,w,f*2.4);g.fillStyle="#fff";g.font=`bold ${f}px sans-serif`;g.textBaseline="middle";
  g.fillText(`まちかど宅配便　${near?near.name+"にて　":"浅草にて　"}${S.name||"配達員"}${titleName()?"「"+titleName()+"」":""}`,f*.8,h-f*1.2);g.textAlign="right";g.fillText(ds,w-f*.8,h-f*1.2);
  let url="";try{url=c.toDataURL("image/jpeg",.92);}catch(e){}
  inc("photo");if(near){const D=dexO();(D.photo=D.photo||{})[near.name]=1;}save();
  open(`<h2>写真を撮りました</h2>${url?`<img src="${url}" style="width:100%;border-radius:8px;display:block">`:"<p>この画面では写真を作れませんでした</p>"}
   <p style="font-size:12px">画像を長押し（パソコンは右クリック）でも保存できます。</p>
   <div class="row">${url?`<a href="${url}" download="machikado_${Date.now()}.jpg" style="flex:1"><button style="width:100%">画像を保存</button></a>`:""}<button data-a="photo" class="sub">続けて撮る</button></div>
   <div class="row"><span></span><button data-a="close">町に戻る</button></div>`);}

/* ---------- ランク戦（ライバル） ---------- */
const RV_ORDER=G.RIVALS;
const rvOpen=i=>i===0||rvWon(RV_ORDER[i-1].id);
let pendingRival=null;
function rivalPrize(r,res){if(res!=="win")return 300;const t=G.TIERS[r.t],k=G.RIVALS.filter(q=>q.t===r.t).indexOf(r);const p=t.prize[k]||1000;return rvWon(r.id)?Math.round(p*.2/10)*10:p;}
// 対戦が終わったとき：元のセーブ（s0）に記録を残す
function btSaved(s0,res){if(BT.mode==="D"||BT.mode==="G")return;s0.st=s0.st||{};s0.st.btPlay=(s0.st.btPlay||0)+1;if(res==="win")s0.st.btWin=(s0.st.btWin||0)+1;
  if(BT.mode==="R"&&BT.rival&&res==="win"){(s0.rv=s0.rv||{})[BT.rival.id]=(s0.rv[BT.rival.id]||0)+1;}}
function btResult(res){if(!BT||BT.mode!=="R"||!BT.rival)return;const r=BT.rival,first=res==="win"&&BT.firstWin;
  const t=BT.fin||(BT.endT-(BT.t0||BT.endT));
  open(`<h2>ランク戦：${res==="win"?"勝ち！":res==="lose"?"負け…":"引き分け"}</h2>
   <p>${G.TIERS[r.t].n}　vs <b>${r.n}</b></p>
   <p style="background:#eef4ff;border-radius:8px;padding:6px 8px">${r.n}「${res==="win"?r.lose:r.win}」</p>
   <p>あなた ${BT.done}/${BT_GOAL}件　${r.n.slice(2)} ${BT.oppDone}/${BT_GOAL}件<br>${BT.fin?"5件までの時間 "+mmss(BT.fin):"経過時間 "+mmss(t)}</p>
   <p style="background:#fff3c4;border-radius:8px;padding:6px 8px"><b>${res==="win"?(first?"優勝賞金":"賞金（2回目からは2割）"):"参加賞"} ${BT.prize.toLocaleString()}円</b><br><small>ふだんの所持金に入りました</small></p>
   <div class="row"><button data-a="rvagain">もう一度挑む</button></div><div class="row"><button data-a="rvlist" class="sub">ランク戦の一覧へ</button></div>`);}

/* ---------- 画面 ---------- */
const H=(t)=>`<h3>${t}</h3>`,BACK=(a="close",t="閉じる")=>`<div class="row"><span></span><button data-a="${a}">${t}</button></div>`;
let DEXT="items";
Object.assign(VIEWS,{
 rival(){let h=`<h2>ランク戦</h2><p>ライバル配達員と1対1。先に5件届けた方の勝ち（いつもの乗り物で）。勝つと次のライバルに挑めます。</p>`;
  G.TIERS.forEach((t,ti)=>{h+=H(`${t.n}`);RV_ORDER.forEach((r,i)=>{if(r.t!==ti)return;const ok=rvOpen(i),won=rvWon(r.id);
    h+=row(ok?`<span style="display:inline-block;width:10px;height:10px;border-radius:5px;background:${r.col[0]};border:1px solid #888"></span> <b>${r.n}</b>${won?"　✅勝利":""}<br><small>${r.who}／時速${r.kmh}km前後／賞金 ${rivalPrizeShow(r)}円</small>`:"？？？（前のライバルに勝つと挑めます）","rvsel:"+r.id,"挑む",!ok);});});
  return h+BACK("base","営業所に戻る");},
 rvintro(){const r=pendingRival;return `<h2>${G.TIERS[r.t].n}</h2><p><b>${r.n}</b><br><small>${r.who}</small></p><p style="background:#eef4ff;border-radius:8px;padding:8px">${r.n}「${r.hi}」</p>
  <p>先に5件届けた方の勝ち。乗り物・改造・ジムはいまのまま。<br>勝つと ${rivalPrizeShow(r)}円${rvWon(r.id)?"（2回目からは2割）":""}</p>
  <div class="row"><button data-a="rvgo">勝負する！</button></div>`+BACK("rival","やめる");},
 office(){ofcTick();const o=ofc(),r=ofcRate(),n=o.staff.length;
  let h=`<h2>営業所の後輩</h2><p>雇った後輩が配達して、営業所にお金をためてくれます（ゲームを閉じている間も）。<br>今の売り上げ：<b>1分あたり ${r}円</b>／ためられるのは${CAP_MIN/60}時間分まで</p>`;
  h+=`<div class="row"><span>金庫 <b>${Math.floor(o.bank).toLocaleString()}円</b>／${(r*CAP_MIN).toLocaleString()}円</span><button data-a="ofcget" ${o.bank<1?"disabled":""}>回収する</button></div>`;
  h+=H(`後輩（${n}/${HIRE.length}人）`)+o.staff.map((s,i)=>row(`<b>${s.n}</b> Lv.${s.lv}／5<br><small>1分あたり ${PER_LV*s.lv}円</small>`,"ofcup:"+i,s.lv>=5?"最大":`鍛える（${(3000*s.lv).toLocaleString()}円）`,s.lv>=5||S.money<3000*s.lv)).join("");
  if(n<HIRE.length)h+=row(`新しく後輩を雇う（${HIRE[n].toLocaleString()}円）<br><small>1分あたり ${PER_LV}円から</small>`,"ofchire","雇う",S.money<HIRE[n]);
  return h+BACK("base","営業所に戻る");},
 cos(){const c=cosO();let h=`<h2>着せ替え</h2><p>所持金 ${S.money.toLocaleString()}円</p>`;
  for(const [t,tn] of Object.entries(COS_T)){h+=H(tn);h+=row(`<span class="sw" style="background:${COS_D[t]}"></span>いつもの${tn}`,"cosoff:"+t,!c.eq[t]?"着ている":"もどす",!c.eq[t]);
    G.COS.filter(x=>x[1]===t).forEach(([id,,n,col,pr])=>{const own=c.own.includes(id),on=c.eq[t]===id;h+=row(`<span class="sw" style="background:${col}"></span>${n}${own?"":`（${pr.toLocaleString()}円）`}`,"cos:"+id,on?"着ている":own?"着る":"買う",on||(!own&&S.money<pr));});}
  return h+BACK("base","営業所に戻る");},
 titles(){const own=S.ttl||{},n=TT.filter(t=>own[t.id]).length;let h=`<h2>称号 ${n}／${TT.length}</h2><p>手に入れた称号を1つ、名前の横に表示できます。</p>`;
  h+=row(`今の称号：<b>${titleName()||"なし"}</b>`,"ttloff","外す",!S.title);
  h+=TT.map(t=>own[t.id]?row(`<b>${t.n}</b><br><small>${t.d}</small>`,"ttl:"+t.id,S.title===t.id?"つけている":"つける",S.title===t.id):
    `<div class="row"><span style="color:#9a958a">？？？<br><small>${t.d}</small></span></div>`).join("");
  return h+BACK();},
 dex(){const D=dexO(),tabs=[["items","荷物"],["shops","お店"],["marks","名所"],["regs","常連さん"],["rivals","ライバル"]];
  let h=`<h2>図鑑</h2><div class="tabs">${tabs.map(([k,n])=>`<button data-a="dext:${k}" class="${k===DEXT?"":"sub"}">${n}</button>`).join("")}</div>`;
  if(DEXT==="items"){h+=`<p>届けた荷物 ${nItems()}／${ITEM_N}種類</p>`;
    for(const [cat,list] of Object.entries(CATI)){h+=H(G.CATS[cat]||cat)+`<div class="dexg">`+list.map(([n,,,tr=""])=>{const c=D.items[n];return c?`<span>${trIc(tr)}${n}<small> ×${c}</small></span>`:`<span class="no">？？？</span>`;}).join("")+`</div>`;}}
  if(DEXT==="shops"){h+=`<p>荷物を受け取ったお店 ${nShops()}／${shops.length}軒</p><div class="dexg">`+shops.map(s=>{const c=D.shops[s.name];return c?`<span>${s.name}<small> ${G.CATS[s.cat]||""} ×${c}</small></span>`:`<span class="no">？？？<small> ${G.CATS[s.cat]||""}</small></span>`;}).join("")+`</div>`;
    const hn=Object.keys(D.homes).length;h+=`<p>荷物を届けた家 ${hn}／${homes.length}軒</p>`;}
  if(DEXT==="marks"){h+=`<p>たずねた名所 ${nMarks()}／${MARKS.length}か所（近くを通ると記録されます）</p><div class="dexg">`+MARKS.map(m=>(D.marks||{})[m.name]?`<span>📍${m.name}${(D.photo||{})[m.name]?" 📷":""}</span>`:`<span class="no">？？？</span>`).join("")+`</div><p style="font-size:12px">📷は、その名所で写真を撮った印です。</p>`;}
  if(DEXT==="regs"){h+=`<p>常連さんの家に届けるほど仲良くなり、お話が聞けます。</p>`+G.REGULARS.map(r=>{const n=regLv(r);if(!n)return `<div class="row"><span style="color:#9a958a">？？？<br><small>${homes[r.home]?homes[r.home].name:""}に届けると会えます</small></span></div>`;
    return `<div class="dexr"><b>${r.n}</b>　${"💗".repeat(Math.min(5,Math.ceil(Math.min(n,10)/2)))}${"🤍".repeat(5-Math.min(5,Math.ceil(Math.min(n,10)/2)))} 仲良し度 ${Math.min(n,10)}<br><small>${r.who}</small>`+
      G.REG_LV.map((v,i)=>n>=v?`<p class="ep">${r.ep[i]}</p>`:`<p class="ep no">（仲良し度${v}で見られるお話）</p>`).join("")+`</div>`;}).join("");}
  if(DEXT==="rivals"){h+=RV_ORDER.map((r,i)=>rvOpen(i)?`<div class="dexr"><b>${r.n}</b>　${G.TIERS[r.t].n}${rvWon(r.id)?`　✅ ${S.rv[r.id]}勝`:""}<br><small>${r.who}／時速${r.kmh}km前後</small></div>`:`<div class="row"><span style="color:#9a958a">？？？</span></div>`).join("");}
  return h+BACK();}
});
function rivalPrizeShow(r){const t=G.TIERS[r.t],k=G.RIVALS.filter(q=>q.t===r.t).indexOf(r);return (t.prize[k]||1000).toLocaleString();}

/* ---------- ボタン ---------- */
function click(a,k,el){
  if(a==="dext"){DEXT=k;show("dex");return true;}
  if(!k&&(a==="dex"||a==="titles"||a==="rival"||a==="office"||a==="cos")){show(a);return true;}
  if(a==="photo"){photoOn();return true;}
  if(a==="ttl"&&TTM[k]&&(S.ttl||{})[k]){S.title=k;save();show("titles");return true;}
  if(a==="ttloff"){S.title="";save();show("titles");return true;}
  if(a==="rvsel"){pendingRival=G.RIVALS.find(r=>r.id===k);if(pendingRival)show("rvintro");return true;}
  if(a==="rvgo"||a==="rvagain"){const r=a==="rvagain"&&BT?BT.rival:pendingRival;if(!r)return true;if(BT)btQuit();pendingRival=r;btStart("R",1+Math.floor(Math.random()*2147483000),null);return true;}
  if(a==="rvlist"){btQuit();save();show("rival");return true;}
  if(a==="ofcget"){ofcTick();const o=ofc(),v=Math.floor(o.bank);if(v>0){o.bank-=v;o.tot+=v;S.money+=v;say(`営業所の売り上げ ${yen(v)} を回収した`,2.5);}save();show("office");return true;}
  if(a==="ofchire"){ofcTick();const o=ofc(),n=o.staff.length;if(n<HIRE.length&&pay(HIRE[n])){o.staff.push({n:G.KOUHAI[n%G.KOUHAI.length],lv:1});say(`後輩の${o.staff[n].n}さんが仲間になった！`,2.5);}save();show("office");return true;}
  if(a==="ofcup"){ofcTick();const s=ofc().staff[+k];if(s&&s.lv<5&&pay(3000*s.lv))s.lv++;save();show("office");return true;}
  if(a==="cos"){const c=cosO(),x=COSM[k];if(!x)return true;if(!c.own.includes(k)){if(!pay(x[4]))return true;c.own.push(k);}c.eq[x[1]]=k;applyCos();save();show("cos");return true;}
  if(a==="cosoff"){delete cosO().eq[k];applyCos();save();show("cos");return true;}
  return false;}

/* ---------- 毎フレーム・毎秒 ---------- */
let acc=0,lastMoney=null;
function tick(dt){
  if(PH.on&&!paused)photoOff();
  if(!BT&&!paused){inc("km",Math.abs(pl.v)*dt/U/1000);}
  acc+=dt;if(acc<1)return;acc=0;
  if(BT){lastMoney=null;return;}
  if(lastMoney!=null&&S.money>lastMoney)inc("earn",S.money-lastMoney);lastMoney=S.money;
  if((S.combo||0)>(st().comboMax||0))st().comboMax=S.combo;
  checkMarks();ofcTick();checkTitles();applyCos();
  if(ttlQ.length&&!paused){const t=ttlQ.shift();say(`🏅 称号「${t.n}」を手に入れた！${ttlQ.length?`（ほか${ttlQ.length}個）`:""}　メニュー→称号でつけられます`,3.5);if(ttlQ.length>3)ttlQ=[];}}
// 配達のあと（記録と常連さん）
function afterDeliver(j,total){if(j.bt)return "";
  if(j.win&&GT<=j.wclose)inc("win");if(j.cod&&j.codRes)inc("cod");if(j.okihai)inc("oki");if(j.redeliv)inc("redel");if(j.q>=99.999)inc("perf");
  return regAfter(j);}
function badge(){const tn=titleName();return ` <span class="rk">${rankOf(S.score)}</span>${tn?` <span class="tn">${tn}</span>`:""}`;}
// 写真モードの操作：ボタンと、画面のドラッグで回す
$("photobar").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!PH.on)return;const k=b.dataset.p;
  if(k==="l")PH.yaw-=.35;if(k==="r")PH.yaw+=.35;if(k==="u")PH.pitch=Math.min(1.25,PH.pitch+.12);if(k==="d")PH.pitch=Math.max(-.02,PH.pitch-.12);
  if(k==="i")PH.dist=Math.max(3,PH.dist*.8);if(k==="o")PH.dist=Math.min(40,PH.dist*1.25);if(k==="x")photoOff();if(k==="s"){$("photobar").style.display="none";photoShot();}});
{let drag=null;cv.addEventListener("pointerdown",e=>{if(PH.on)drag={x:e.clientX,y:e.clientY};},true);
 addEventListener("pointermove",e=>{if(!PH.on||!drag)return;PH.yaw-=(e.clientX-drag.x)*.01;PH.pitch=Math.min(1.25,Math.max(-.02,PH.pitch+(e.clientY-drag.y)*.006));drag={x:e.clientX,y:e.clientY};});
 addEventListener("pointerup",()=>drag=null);cv.addEventListener("wheel",e=>{if(PH.on){PH.dist=Math.min(40,Math.max(3,PH.dist*(e.deltaY>0?1.1:.9)));e.preventDefault();}},{passive:false});}
// 起動したとき：営業所にたまったお金を知らせる
setTimeout(()=>{ofcTick();const v=Math.floor(ofc().bank);if(v>=100&&!BT)say(`営業所に ${yen(v)} たまっています（宅配営業所で回収）`,4);},4000);
return {click,tick,afterDeliver,badge,regOffer,btSaved,btResult,rivalPrize,photoCam,photoShot,photoOff,applyCos,inc,rankOf,TT,get pendingRival(){return pendingRival;},get photo(){return PH;}};
})();
