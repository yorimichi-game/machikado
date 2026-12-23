// まちかど宅配便：今日のチャレンジ（毎日同じ依頼5件のタイムアタック）とゴースト対戦
// 走りを1秒ごとに記録して「ゴースト」にする。ゴーストは文字のコードにして友だちと交換できる
const P3=(()=>{
const KEYG="machikado-ghost-v1";
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;};
const seedOf=s=>{let h=2166136261;for(const c of "machikado"+s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0)%2147483000+1;};
const loadG=()=>{try{return JSON.parse(localStorage.getItem(KEYG)||"{}");}catch(e){return {};}};
const saveG=o=>{try{localStorage.setItem(KEYG,JSON.stringify(o));}catch(e){}};

/* ---------- ゴーストのコード ---------- */
// 中身：版・seed・タイム・配達した時刻5つ・名前・1秒ごとの移動（0.5m単位、-127〜127）
const b64u=u8=>{let s="";for(const b of u8)s+=String.fromCharCode(b);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");};
const unb64u=t=>{const s=atob(t.replace(/-/g,"+").replace(/_/g,"/"));const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;};
function encode(g){const nm=new TextEncoder().encode((g.n||"").slice(0,12)),n=g.p.length,buf=new ArrayBuffer(1+4+4+20+1+nm.length+2+n*2),v=new DataView(buf),u=new Uint8Array(buf);let o=0;
  v.setUint8(o,1);o++;v.setUint32(o,g.seed);o+=4;v.setUint32(o,g.fin);o+=4;for(let k=0;k<5;k++){v.setUint32(o,g.d[k]||0);o+=4;}
  v.setUint8(o,nm.length);o++;u.set(nm,o);o+=nm.length;v.setUint16(o,n);o+=2;for(const [dx,dy] of g.p){v.setInt8(o,dx);v.setInt8(o+1,dy);o+=2;}
  return "MK1."+b64u(u);}
function decode(t){t=(t||"").trim();const m=t.match(/MK1\.([A-Za-z0-9_-]+)/);if(!m)return null;
  try{const u=unb64u(m[1]),v=new DataView(u.buffer);let o=0;if(v.getUint8(o++)!==1)return null;
    const seed=v.getUint32(o);o+=4;const fin=v.getUint32(o);o+=4;const d=[];for(let k=0;k<5;k++){d.push(v.getUint32(o));o+=4;}
    const nl=v.getUint8(o++),n_=new TextDecoder().decode(u.slice(o,o+nl)).replace(/[\u0000-\u001f<>&"']/g,"").slice(0,12);o+=nl;const n=v.getUint16(o);o+=2;const p=[];
    for(let k=0;k<n&&o+1<u.length;k++){p.push([v.getInt8(o),v.getInt8(o+1)]);o+=2;}
    if(!seed||!fin||fin>BT_LIMIT||p.length<3)return null;return {seed,fin,d,n:n_,p};}catch(e){return null;}}
// 記録（移動量をためて、0.5m単位で書く。誤差は次に持ちこす）
function recStart(){BT.rec={seed:BT.seed,d:[],p:[],lx:BASE.x,ly:BASE.y,k:0};}
function recTick(){const r=BT.rec;if(!r||!BT.t0||BT.fin)return;const s=Math.floor((Date.now()-BT.t0)/1000);
  while(r.k<s&&r.p.length<3000){r.k++;let dx=Math.round((pl.x-r.lx)/U*2),dy=Math.round((pl.y-r.ly)/U*2);dx=Math.max(-127,Math.min(127,dx));dy=Math.max(-127,Math.min(127,dy));
    r.p.push([dx,dy]);r.lx+=dx/2*U;r.ly+=dy/2*U;}}
// 再生（1秒ごとの点をつないで動かす）
function ghostPrep(g){const pts=[[BASE.x,BASE.y]];let x=BASE.x,y=BASE.y;for(const [dx,dy] of g.p){x+=dx/2*U;y+=dy/2*U;pts.push([x,y]);}return {...g,pts};}
function ghostTick(){const g=BT.ghost;if(!g||!BT.t0){if(g)BT.op={x:BASE.x,y:BASE.y,a:pl.a,v:0,b:"mama"};return;}
  const t=(Date.now()-BT.t0)/1000,i=Math.min(g.pts.length-2,Math.floor(t)),f=Math.min(1,t-i),a=g.pts[Math.max(0,i)],b=g.pts[Math.max(0,i)+1]||a;
  const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,dx=b[0]-a[0],dy=b[1]-a[1],v=Math.hypot(dx,dy);
  BT.op={x,y,a:v>3?Math.atan2(dy,dx):(BT.op?BT.op.a:0),v:t*1000<g.fin?v:0,b:"mama"};
  BT.oppDone=g.d.filter(ms=>ms>0&&ms<=t*1000).length;if(t*1000>=g.fin){BT.gFin=g.fin;BT.oppDone=BT_GOAL;}}

/* ---------- 開始・終わり ---------- */
let pend=null;
function start(kind,g){pend={kind,g:g?ghostPrep(g):null};const seed=kind==="D"?seedOf(today()):g.seed;btStart(kind,seed,null);}
function onStart(){if(!pend||(BT.mode!=="D"&&BT.mode!=="G"))return;BT.npc=null;BT.ghost=pend.g;BT.date=today();
  const me=pend.kind==="D";BT.look={id:"g"+(BT.ghost?BT.ghost.fin:0),n:BT.ghost?(me?"今日のベスト":(BT.ghost.n||"ゴースト")):"",col:me?["#e9e9ef","#c7c7d1","#b9bac4"]:["#c79bff","#f1e4ff","#9b6ad6"],
    title:me?"今日のチャレンジ":"ゴースト対戦"};
  if(!BT.ghost)BT.op=null;recStart();pend=null;}
function prize(res){if(BT.mode==="D"){const best=(S.daily||{})[BT.date];const done=BT.fin>0;BT.newBest=done&&(!best||BT.fin<best);
    return done?(best?0:1500)+(BT.newBest&&best?500:0):0;}return 0;}
function btSaved(s0,res){if(BT.mode==="D"&&BT.fin){const D=s0.daily=s0.daily||{},b=D[BT.date];if(!b||BT.fin<b){D[BT.date]=BT.fin;
    const g={seed:BT.seed,fin:BT.fin,d:BT.rec.d.slice(0,5),n:s0.name||"配達員",p:BT.rec.p};const G_=loadG();G_.daily={date:BT.date,code:encode(g)};saveG(G_);}
    const k=Object.keys(D).sort();while(k.length>40)delete D[k.shift()];s0.st=s0.st||{};s0.st.daily=(s0.st.daily||0)+1;}
  if(BT.mode==="G"&&BT.fin){s0.st=s0.st||{};s0.st.ghost=(s0.st.ghost||0)+1;if(res==="win")s0.st.ghostWin=(s0.st.ghostWin||0)+1;}}
function myCode(){const G_=loadG();return G_.daily&&G_.daily.date===today()?G_.daily.code:"";}
function result(res){if(!BT||(BT.mode!=="D"&&BT.mode!=="G"))return;const t=BT.fin||(BT.endT-(BT.t0||BT.endT)),g=BT.ghost;
  const code=BT.mode==="D"&&BT.fin?(BT.newBest?encode({seed:BT.seed,fin:BT.fin,d:BT.rec.d.slice(0,5),n:S.name||"配達員",p:BT.rec.p}):myCode()):"";
  BT.share=BT.mode==="D"?`まちかど宅配便「今日のチャレンジ」${BT.date} ${BT.fin?"5件を "+mmss(BT.fin)+" で配達！":"挑戦しました"} #まちかど宅配便${code?"\nゴーストのコード："+code:""}`:
    `まちかど宅配便のゴースト対戦で${g?g.n||"ゴースト":""}に${res==="win"?"勝ちました！":"負けました…"} ${BT.fin?mmss(BT.fin):""} #まちかど宅配便`;
  const gl=g?`<br>ゴースト（${escH(g.n||"")}）${mmss(g.fin)}`:"";
  open(`<h2>${BT.look.title}：${BT.fin?(g?(res==="win"?"ゴーストに勝った！":"ゴーストに負けた…"):"ゴール！"):"時間切れ"}</h2>
   <p>${BT.mode==="D"?BT.date+"の依頼5件":"ゴーストと同じ依頼5件"}</p>
   <p>あなた ${BT.done}/${BT_GOAL}件　${BT.fin?"タイム <b>"+mmss(BT.fin)+"</b>":"経過時間 "+mmss(t)}${gl}${BT.mode==="D"&&BT.newBest?"<br>🎉 今日のベスト更新！":""}</p>
   ${BT.prize?`<p style="background:#fff3c4;border-radius:8px;padding:6px 8px"><b>${BT.prize.toLocaleString()}円</b>（${BT.mode==="D"?"今日はじめてのゴール1,500円／ベスト更新500円":""}）。ふだんの所持金に入りました</p>`:""}
   ${code?`<p style="font-size:12px">あなたのゴーストのコード（友だちに送ると、同じ依頼であなたのゴーストと勝負できます）</p><textarea id="ghout" readonly style="width:100%;height:62px;font-size:11px;user-select:text;-webkit-user-select:text">${code}</textarea>
   <div class="row"><button data-a="ghcopy" class="sub">コードをコピー</button><button data-a="btshare_d" class="sub">SNSに投稿</button></div>`:""}
   <div class="row"><button data-a="${BT.mode==="D"?"dlyagain":"ghagain"}">もう一度</button></div><div class="row"><button data-a="dlyquit" class="sub">町に戻る</button></div>`);}

/* ---------- 画面 ---------- */
Object.assign(VIEWS,{
 daily(){const best=(S.daily||{})[today()],code=myCode();
  return `<h2>今日のチャレンジ</h2><p>${today()}の依頼5件（毎日かわります。だれでも同じ依頼）をどれだけ速く届けられるか。乗り物・改造・ジムはいまのまま。<br>今日はじめてゴールすると1,500円、ベストを更新すると500円。</p>
   <p>今日のベスト：<b>${best?mmss(best):"まだ"}</b>${best?"<br>2回目からは、今日のベストのゴーストと一緒に走ります。":""}</p>
   <div class="row"><button data-a="dlygo">スタート</button></div>${code?`<p style="font-size:12px;margin-top:6px">今日のベストのゴーストのコード</p><textarea id="ghout" readonly style="width:100%;height:58px;font-size:11px;user-select:text;-webkit-user-select:text">${code}</textarea><div class="row"><span></span><button data-a="ghcopy" class="sub">コードをコピー</button></div>`:""}
   <div class="row"><span></span><button data-a="base">営業所に戻る</button></div>`;},
 ghost(){return `<h2>ゴースト対戦</h2><p>友だちから送られた「ゴーストのコード」（MK1. で始まる文字）を貼りつけると、その人の走りと同じ依頼で勝負できます。</p>
   <textarea id="ghin" placeholder="MK1.…" style="width:100%;height:80px;font-size:12px;user-select:text;-webkit-user-select:text;border:2px solid #2b2a33;border-radius:8px;padding:6px"></textarea>
   <p id="gherr" style="color:#c8321e;font-size:12px"></p><div class="row"><button data-a="ghgo">このゴーストと勝負</button></div>
   <div class="row"><span></span><button data-a="base">営業所に戻る</button></div>`;}
});
let lastG=null;
function click(a,k,el){
  if(a==="daily"||a==="ghost"){show(a);return true;}
  if(a==="dlygo"||a==="dlyagain"){let g=null;const G_=loadG();if(G_.daily&&G_.daily.date===today())g=decode(G_.daily.code);if(BT)btQuit();start("D",g);return true;}
  if(a==="ghgo"){const t=($("ghin")||{}).value,g=decode(t);if(!g){const e=$("gherr");if(e)e.textContent="コードが読めませんでした。MK1. から最後まで、まるごと貼りつけてください。";return true;}lastG=g;start("G",g);return true;}
  if(a==="ghagain"){const g=lastG||(BT&&BT.ghost);if(BT)btQuit();if(g)start("G",g);return true;}
  if(a==="dlyquit"){btQuit();save();close();return true;}
  if(a==="ghcopy"){const t=($("ghout")||{}).value||"";try{navigator.clipboard.writeText(t).then(()=>{el.textContent="コピーしました";}).catch(()=>{});}catch(e){}const ta=$("ghout");if(ta){ta.focus();ta.select();}el.textContent="コピーしました";return true;}
  if(a==="btshare_d"){btShare();el.textContent="投稿画面を開きました";return true;}
  return false;}
function tick(dt){if(BT&&(BT.mode==="D"||BT.mode==="G")){recTick();}}
return {click,tick,onStart,ghostTick,prize,btSaved,result,encode,decode,today,seedOf};
})();
