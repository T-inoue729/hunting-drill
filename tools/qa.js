// 品質検査：node tools/qa.js
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const ctx={};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'data.js'),'utf8')+';this.Q=Q;this.PH=PH;',ctx);
const Q=ctx.Q,errs=[];
const bad=['薄室','発砂','発砲','オス','メス','同行者','住所地の知事'];
const seen=new Map();
Q.forEach((q,i)=>{
 const n=i+1,[u,s,o,a,e]=q;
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
 const key=s+'|'+o.slice().sort().join('|')+'|'+(q[5]||'').length;
 if(seen.has(key))errs.push(n+': #'+seen.get(key)+' と同じ問題');else seen.set(key,n);
});
Object.values(ctx.PH).forEach(p=>{if(!fs.existsSync(path.join(root,p)))errs.push('写真がない: '+p)});
const units={};Q.forEach(q=>units[q[0]]=(units[q[0]]||0)+1);
console.log('問題数',Q.length,JSON.stringify(units));
if(errs.length){console.log('NG\n'+errs.join('\n'));process.exit(1)}
console.log('OK');
