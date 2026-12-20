const U=[...new Set(Q.map(q=>q[0]))];
const ID=Q.map(qid);
const KEY='hd4';
let S;try{S=JSON.parse(localStorage.getItem(KEY))||null}catch(e){S=null}
if(!S){S={};try{ // 旧版（配列番号で保存）の記録を引き継ぐ
 const old=JSON.parse(localStorage.getItem('hd3')||'null');
 if(old){Object.keys(old).forEach(k=>{if(/^\d+$/.test(k)&&LEGACY[+k])S[LEGACY[+k]]=old[k]});if(old.f)S.f=old.f}
}catch(e){}}
const sv=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const $=document.getElementById('app');
const sh=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const R=i=>S[ID[i]]||{n:0,s:0,t:0};
const all=Q.map((_,i)=>i);
const LIC=[['g1','第一種銃猟'],['g2','第二種銃猟'],['wa','わな猟'],['am','網猟']];
const T=Q.map(q=>TAG[qid(q)]||['g1','g2','wa','am']);
const inPool=i=>{const f=S.f||[];return !f.length||f.some(k=>T[i].includes(k))};
const pool=()=>all.filter(inPool);
const wrong=()=>pool().filter(i=>R(i).n>0&&R(i).s<2); // 習得（2回続けて正解）になるまで要復習
const unmastered=()=>pool().filter(i=>R(i).s<2);
function lic(k){let f=S.f||[];const j=f.indexOf(k);j<0?f.push(k):f.splice(j,1);if(f.length===LIC.length)f=[];S.f=f;sv();home()}
function licAll(){S.f=[];sv();home()}
let st=null,rs=false,rsT=null,onHome=false;
function disarm(){rs=false;clearTimeout(rsT)}
function home(){
 onHome=true;
 const P=pool(),f=S.f||[],wr=wrong(),um=unmastered();
 const mast=P.filter(i=>R(i).s>=2).length;
 let tn=0,tt=0;P.forEach(i=>{tn+=R(i).n;tt+=R(i).t});
 const us=[...new Set(P.map(i=>Q[i][0]))];
 const chip=u=>{const ix=P.filter(i=>Q[i][0]===u);let n=0,t=0;ix.forEach(i=>{n+=R(i).n;t+=R(i).t});return `<button class="chip" onclick="go(sh(pool().filter(i=>Q[i][0]==='${u}')),'${u}')">${u}（${ix.length}問${n?'・'+Math.round(t/n*100)+'%':''}）</button>`};
 $.innerHTML=`<h1>狩猟免許ドリル</h1><p class="sub">法令・鳥獣判別・猟具｜非公式の学習用。法令は改正されるため、最新の公式情報で確認してください。<br>写真：Bicanski（Pixnio、CC0）、photo-room.net</p>
 <div class="card"><div class="tag">受験する免許（複数選べます）</div><div class="chips" style="margin-top:8px"><button class="chip ${f.length?'':'on'}" onclick="licAll()">すべて</button>${LIC.map(l=>`<button class="chip ${f.includes(l[0])?'on':''}" onclick="lic('${l[0]}')">${l[1]}</button>`).join('')}</div>
 <div class="sub" style="margin:8px 0 0">対象：${f.length?LIC.filter(l=>f.includes(l[0])).map(l=>l[1]).join('・'):'すべて'}（${P.length}問）。4つとも選ぶと「すべて」になります。出題範囲は目安です。鳥獣の判別は、わな猟では獣類が中心です（環境省の例による）。受験する都道府県の案内で確認してください。</div></div>
 <div class="card st"><div><b>${mast}/${P.length}</b>習得</div><div><b>${tn?Math.round(tt/tn*100):0}%</b>正答率</div><div><b>${wr.length}</b>要復習</div></div>
 <button class="b p" onclick="go(sh(pool()),'全問練習')">全問練習（${P.length}問）</button>
 <button class="b p" onclick="mock(10)">模擬テスト（10問）</button>
 <button class="b p" onclick="mock(20)">模擬テスト（20問）</button>
 <button class="b" ${um.length?'':'disabled'} onclick="go(sh(unmastered()),'未習得だけ')">未習得だけ（${um.length}問）</button>
 <button class="b" ${wr.length?'':'disabled'} onclick="go(sh(wrong()),'まちがいの復習')">まちがいの復習（${wr.length}問）</button>
 <div class="card"><div class="tag">単元別（問題数・正答率）</div><div class="chips" style="margin-top:8px">${us.map(chip).join('')}</div></div>
 <button class="b" style="text-align:center;color:var(--mut)" onclick="rst()">${rs?'もう一度押すと記録を消去（5秒以内）':'記録をリセット'}</button>`;
}
function rst(){
 if(rs){disarm();S={};sv();home();return}
 rs=true;home();
 rsT=setTimeout(()=>{rs=false;if(onHome)home()},5000);
}
function mock(n){const gen=()=>sh(pool()).slice(0,n);go(gen(),'模擬テスト（'+n+'問）',gen)}
function go(list,title,gen){if(!list.length)return;disarm();onHome=false;st={list,title,gen,i:0,ok:0,sel:[],done:false,ord:null};view()}
function view(){
 const id=st.list[st.i],q=Q[id],need=q[3].length,multi=need>1;
 if(!st.ord)st.ord=sh([0,1,2,3]);
 const hit=k=>q[3].includes(k);
 const prog=(st.i+(st.done?1:0))/st.list.length*100;
 $.innerHTML=`<div class="tag">${st.title}｜${q[0]}</div>
 <div class="bar" style="margin:8px 0"><i style="width:${prog}%"></i></div>
 <div class="sub">${st.i+1} / ${st.list.length}${multi?'｜正しいものを'+need+'つ選ぶ':''}</div>
 <div class="card" style="font-weight:700">${q[1]}${q[5]?'<div style="font-weight:400;margin-top:10px">'+q[5]+'</div>':''}</div>
 ${st.ord.map(k=>{let c='b';if(st.done){if(hit(k))c+=' ok';else if(st.sel.includes(k))c+=' ng'}else if(st.sel.includes(k))c+=' sel';return`<button class="${c}" ${st.done?'disabled':''} onclick="pick(${k})">${q[2][k]}</button>`}).join('')}
 ${multi&&!st.done?`<button class="b p" ${st.sel.length===need?'':'disabled'} onclick="judge()">回答する（${st.sel.length}/${need}）</button>`:''}
 ${st.done?`<div class="card"><div class="fb" style="color:var(--${st.right?'ok':'ng'})">${st.right?'正解':'不正解'}</div>${q[4]}</div><button class="b p" onclick="next()">${st.i+1<st.list.length?'次へ':'結果を見る'}</button>`:''}`;
}
function pick(k){
 if(st.done)return;
 const need=Q[st.list[st.i]][3].length;
 if(need>1){const j=st.sel.indexOf(k);if(j<0){if(st.sel.length>=need)return;st.sel.push(k)}else st.sel.splice(j,1);view()}
 else{st.sel=[k];judge()}
}
function judge(){
 const id=st.list[st.i],a=Q[id][3];
 if(st.sel.length!==a.length)return;
 st.right=a.every(x=>st.sel.includes(x));
 st.done=true;if(st.right)st.ok++;
 const r=R(id);S[ID[id]]={n:r.n+1,t:r.t+(st.right?1:0),s:st.right?r.s+1:0};sv();view();
}
function next(){
 if(st.i+1<st.list.length){st.i++;st.sel=[];st.done=false;st.ord=null;view()}
 else fin();
}
function fin(){
 const n=st.list.length,wr=wrong();
 $.innerHTML=`<h1>結果</h1><div class="card st"><div><b>${st.ok}/${n}</b>正解</div><div><b>${Math.round(st.ok/n*100)}%</b>正答率</div></div>
 <button class="b p" onclick="go(st.gen?st.gen():sh(st.list),st.title,st.gen)">もう一度${st.gen?'（新しい問題）':''}</button>
 <button class="b" ${wr.length?'':'disabled'} onclick="go(sh(wrong()),'まちがいの復習')">まちがいを復習（${wr.length}問）</button>
 <button class="b" onclick="home()">ホームへ</button>`;
}
home();

if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})})}
