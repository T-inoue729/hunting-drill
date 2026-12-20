// 品質検査：node tools/qa.js（エラーがあれば終了コード1。警告は表示のみ）
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8')+';this.Q=Q;this.PH=PH;this.TAG=TAG;this.LEGACY=LEGACY;this.qid=qid;',ctx);
const {Q,TAG,LEGACY,qid}=ctx,errs=[],warns=[];
const bad=['薄室','発砂','発砲','オス','メス','同行者','住所地の知事'];
const seen=new Map(),ids=new Map();
Q.forEach((q,i)=>{
 const n=i+1,[u,s,o,a,e]=q,id=qid(q);
 if(!u||!s||!e)errs.push(n+': 空の項目');
 if(o.length!==4)errs.push(n+': 選択肢が4つではない');
 if(new Set(o).size!==o.length)errs.push(n+': 選択肢の重複');
 if(!Array.isArray(a)||!a.length||a.some(k=>!Number.isInteger(k)||k<0||k>3))errs.push(n+': 正解番号が不正');
 if(/2つ/.test(s)&&a.length!==2)errs.push(n+': 「2つ」と正解数が不一致');
 if(a.length===2&&!/2つ/.test(s))errs.push(n+': 正解が2つなのに問題文に「2つ」がない');
 if(!/[？。）]$/.test(s))errs.push(n+': 問題文の末尾');
 if(/か。$/.test(s))errs.push(n+': 問題文の末尾が「か。」');
 if(/undefined|NaN/.test(JSON.stringify(q)))errs.push(n+': undefined/NaN');
 bad.forEach(b=>{if(JSON.stringify(q.slice(0,5)).includes(b))errs.push(n+': 用語「'+b+'」')});
 if(/AとB/.test(s)&&((q[5]||'').match(/<img/g)||[]).length!==2)errs.push(n+': 「AとB」なのに画像が2枚ない');
 if(ids.has(id))errs.push(n+': #'+ids.get(id)+' と記録IDが重複');else ids.set(id,n);
 if(!TAG[id])errs.push(n+': 免許タグがない（node tools/gentags.js を実行）');
 else if(!TAG[id].length||TAG[id].some(t=>!['g1','g2','wa','am'].includes(t)))errs.push(n+': 免許タグが不正');
 const key=s+'|'+o.slice().sort().join('|')+'|'+(q[5]||'').length;
 if(seen.has(key))errs.push(n+': #'+seen.get(key)+' と同じ問題');else seen.set(key,n);
 if(a.length===1){const L=o.map(x=>x.length),c=L[a[0]],m=Math.max(...L.filter((_,j)=>j!==a[0]));if(c-m>=15)warns.push(n+': 正解が他より15字以上長い（'+c+'字 vs '+m+'字）')}
});
Object.keys(TAG).forEach(k=>{if(!ids.has(k))errs.push('使われていない免許タグ: '+k)});
LEGACY.forEach((k,i)=>{if(!ids.has(k))warns.push('旧記録の対応表に現在の問題がない: 旧#'+(i+1))});
Object.values(ctx.PH).forEach(p=>{if(!fs.existsSync(path.join(root,p)))errs.push('写真がない: '+p)});
// 免許別の出題数と偏り
const cnt={g1:0,g2:0,wa:0,am:0};Object.values(TAG).forEach(t=>t.forEach(k=>cnt[k]++));
Object.entries(cnt).forEach(([k,v])=>{if(v<50)errs.push('免許 '+k+' の問題数が少ない: '+v)});
const neg=Q.filter(q=>/誤っている|当たらない|含まれない|正しくない|でないもの/.test(q[1])).length;
if(neg/Q.length<0.08)warns.push('否定形の問題が少ない: '+neg+'/'+Q.length);
const all=JSON.stringify(Q.map(q=>q.slice(0,5)));
if(/R\d/.test(all)&&/令和/.test(all))warns.push('元号の表記ゆれ（R〇年と令和）');
const units={};Q.forEach(q=>units[q[0]]=(units[q[0]]||0)+1);
console.log('問題数',Q.length,'｜免許別',JSON.stringify(cnt),'｜否定形',neg);
console.log('単元',JSON.stringify(units));
if(warns.length){console.log('警告 '+warns.length+'件');warns.slice(0,40).forEach(w=>console.log(' ・'+w))}
if(errs.length){console.log('NG\n'+errs.join('\n'));process.exit(1)}
console.log('OK');
