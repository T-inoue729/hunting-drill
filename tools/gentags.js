// 免許タグ（g1=第一種銃猟 g2=第二種銃猟 wa=わな猟 am=網猟）を data.js に書き出す。
// 問題を追加・変更したら実行：node tools/gentags.js   → その後 node tools/qa.js
const fs=require('fs'),vm=require('vm'),path=require('path');
const f=path.join(__dirname,'..','data.js');
let src=fs.readFileSync(f,'utf8').replace(/\n?\/\/ TAG-BEGIN[\s\S]*?\/\/ TAG-END\n?/,'\n');
const ctx={};vm.createContext(ctx);vm.runInContext(src+';this.Q=Q;this.qid=qid;',ctx);
const A=['g1','g2','wa','am'];
// 個別に指定するタグ（問題文の先頭で照合）
const OVR=[
 ['禁止猟法に当たらないもの',['g1','g2','wa']],['危険猟法に当たるもの',A],['禁止猟法について正しいもの',['g1','g2','am']],
 ['ヤマドリ・キジを捕獲するために',['g1','g2','am']],['狩猟でわなを使って捕獲してはならない対象として誤',['wa']],
 ['第一種銃猟の技能試験の目測',['g1']],['わな猟・網猟の技能試験',['wa','am']],['技能試験の鳥獣判別',A],['技能試験の合格基準',A],
 ['技能試験で目測を行う免許',['g1','g2']]];
const G=u=>/^(銃の知識|銃刀法・所持|技能試験)$/.test(u);
function tg(q){const s=q[1],u=q[0];
 for(const [k,t] of OVR) if(s.startsWith(k)) return t;
 if(u==='鳥獣判別'){const t=(s+q[3].map(k=>q[2][k]).join('')).replace(/鳥獣/g,'');
  const b=/鳥|ウズラ|ゴイサギ|キジ|ヤマドリ|カモ|マガモ|オシドリ|ひな/.test(t)||/<img/.test(q[5]||'');
  const m=/獣|シカ|イノシシ|タヌキ|ノウサギ|イタチ|クマ/.test(t);
  return (b&&!m)?['g1','g2','am']:A}
 if(u==='網猟')return['am'];
 if(u==='銃猟')return['g1','g2'];
 if(G(u)&&/第二種/.test(s))return['g2'];
 if(G(u))return /スラッグ|散弾銃の特徴|ライフル銃の方式|第一種銃猟免許で使える|第一種銃猟の技能試験|火薬類/.test(s)?['g1']:['g1','g2'];
 if(u==='禁止猟法')return /空気銃・わな/.test(s)?['g1','g2','wa']:['g1','g2'];
 if(u==='わな・標識'){if(/はり網/.test(s))return['am'];if(/標識/.test(s))return['wa','am'];if(/くくりわな|とらばさみ|わなの数|わなを使って|止め刺し|クマ類が|囲いわな|わな猟免許/.test(s))return['wa'];return A}
 return A}
const tags={};ctx.Q.forEach(q=>{tags[ctx.qid(q)]=tg(q)});
fs.writeFileSync(f,src.replace(/\s*$/,'\n')+'// TAG-BEGIN（tools/gentags.js が生成。免許タグ）\nconst TAG='+JSON.stringify(tags)+';\n// TAG-END\n');
console.log('tags written:',Object.keys(tags).length);
