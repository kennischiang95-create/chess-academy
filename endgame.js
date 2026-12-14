'use strict';
// Lesson 6: twelve original exercises based on the supplied course titles. All moves use app.js.
const endLessons = [
 {"name": "1｜王后殘局：最後一擊", "difficulty": 1, "fen": "7k/8/5KQ1/8/8/8/8/8 w - - 0 1", "goal": "mate", "oneMove": true, "task": "一步將死黑王。", "rule": "白王保護皇后，並限制黑王逃格。", "tip": "找出白王保護的將軍格。"},
 {"name": "2｜王后殘局：側邊封鎖", "difficulty": 2, "fen": "8/6k1/8/4K3/2Q5/8/8/8 w - - 0 1", "goal": "mate", "oneMove": false, "task": "用皇后限制靠近邊緣的黑王，再配合白王將死。", "rule": "先縮小黑王活動空間，再靠近白王；不要把沒有被將軍的黑王封到無路可走。", "tip": "用皇后控制第六橫列，再向第七橫列推進。"},
 {"name": "3｜王后殘局：中央圍捕", "difficulty": 3, "fen": "8/8/8/5k2/8/2K5/1Q6/8 w - - 0 1", "goal": "mate", "oneMove": false, "task": "將中央附近的黑王逼向棋盤邊緣，再完成將死。", "rule": "皇后像一道可移動的牆：逐次縮小敵王活動空間，國王跟進。切勿讓皇后被吃或造成逼和。", "tip": "先用皇后劃出橫線，限制黑王向另一側移動。"},
 {"name": "4｜王車殘局：最後一擊", "difficulty": 1, "fen": "7k/8/6K1/8/8/8/8/R7 w - - 0 1", "goal": "mate", "oneMove": true, "task": "一步將死黑王。", "rule": "白王控制第七橫列的逃格，城堡沿第八橫列將軍。", "tip": "找出城堡能控制整條底線的位置。"},
 {"name": "5｜王車殘局：縮小空間", "difficulty": 3, "fen": "8/8/8/5k2/2K5/8/R7/8 w - - 0 1", "goal": "mate", "oneMove": false, "task": "以城堡切割棋盤，白王跟進，逐步縮小黑王的活動區域。", "rule": "王車合作比反覆將軍更重要。利用白王限制黑王，必要時把城堡移到安全的直行。", "tip": "先考慮 Ra5+，利用城堡建立封鎖。"},
 {"name": "6｜王車殘局：遠距離合作", "difficulty": 4, "fen": "8/8/8/4k3/8/8/R7/K7 w - - 0 1", "goal": "mate", "oneMove": false, "task": "白王距黑王較遠；先活化國王，再與城堡合作將死。", "rule": "不要急著連續將軍。白王靠近，城堡維持安全距離並切斷黑王的活動空間。", "tip": "白王先離開角落，再利用城堡切割棋盤。"},
 {"name": "7｜雙城堡：最後一擊", "difficulty": 1, "fen": "7k/R7/8/8/8/8/8/KR6 w - - 0 1", "goal": "mate", "oneMove": true, "task": "一步利用雙城堡將死。", "rule": "一車封鎖第七橫列，另一車將軍控制第八橫列。", "tip": "哪座城堡可以走到底線？"},
 {"name": "8｜雙城堡：交替封鎖", "difficulty": 2, "fen": "8/8/6k1/1R6/R7/8/1K6/8 w - - 0 1", "goal": "mate", "oneMove": false, "task": "使用兩車交替將軍與封鎖，完成階梯式將死。", "rule": "兩車各控制一條相鄰橫列；注意黑王是否可以吃掉城堡。", "tip": "先用 a4 的車將軍，另一座維持封鎖。"},
 {"name": "9｜雙城堡：中央圍捕", "difficulty": 3, "fen": "8/8/8/4k3/8/8/1R6/K2R4 w - - 0 1", "goal": "mate", "oneMove": false, "task": "將中央黑王趕到側邊，以兩座城堡形成封鎖。", "rule": "城堡可在直行或橫列交替封鎖，依黑王位置決定推進方向。", "tip": "先考慮沿 e 行將軍，觀察兩車能否改用直行封鎖。"},
 {"name": "10｜王兵殘局：對王優勢", "difficulty": 2, "fen": "8/3k4/8/4K3/4P3/8/8/8 w - - 0 1", "goal": "promote", "oneMove": false, "task": "取得對王優勢，護送士兵安全升變。", "rule": "兩王同一直行或橫列、中間隔一格時，輪到走棋的一方需讓步。國王先搶位置，再推兵。", "tip": "Kd5 可取得直接對王，讓黑王先移動。"},
 {"name": "11｜王兵殘局：側翼突破", "difficulty": 3, "fen": "1k6/8/2K5/1P6/8/8/8/8 w - - 0 1", "goal": "promote", "oneMove": false, "task": "利用側翼國王迂迴突破黑王的封鎖，護送 b 兵升變。", "rule": "非邊兵可以利用左右兩側的關鍵格；先讓白王控制升變路線，不要只顧推兵。", "tip": "Kb6 取得對王，黑王退開後讓白王向 c7 推進。"},
 {"name": "12｜王兵殘局：爭奪關鍵格", "difficulty": 4, "fen": "8/5k2/8/3K4/4P3/8/8/8 w - - 0 1", "goal": "promote", "oneMove": false, "task": "先爭取 e4 兵的關鍵格，再保護士兵向前升變。", "rule": "對位於第四橫列的非邊兵，前方兩格的三個格子是關鍵格；本題為 d6、e6、f6。白王先取得其中一格，再計算推兵。", "tip": "Kd6 直接進入關鍵格 d6，別急著推兵。"}
];
const egDistance=(a,b)=>Math.max(Math.abs((a&7)-(b&7)),Math.abs((a>>4)-(b>>4)));
const egEdge=i=>Math.min(i&7,7-(i&7),i>>4,7-(i>>4));
function egGoal(s,goal,moves=legal(s)){
 if(!moves.length)return s.t===-1&&checked(s)?1:-1;
 if(deadMaterial(s))return -1;
 if(goal==='promote'&&s.t===-1&&(s.b.includes('Q')||s.b.includes('R'))){return moves.some(m=>['Q','R'].includes(s.b[m[1]]))?-1:1;}
 if(goal==='promote'&&!s.b.includes('P'))return -1;
 return 0;
}
// A bounded proof search: only claims a forced result if every legal black reply succeeds.
function egEval(s,goal){
 const wk=s.b.indexOf('K'),bk=s.b.indexOf('k'),dist=egDistance(wk,bk);
 const pieces=all64.filter(i=>side(s.b[i])===1&&s.b[i]!=='K');
 if(!pieces.length)return -100000;
 if(goal==='promote'){
  const p=s.b.indexOf('P');if(p<0)return s.b.includes('Q')||s.b.includes('R')?10000:-5000;
  return (7-(p>>4))*35 - egDistance(wk,p)*12 + egDistance(bk,p)*6 - (wk>>4)*5;
 }
 // King activity plus the area reachable by the black king without crossing a white attack.
 const seen=new Set([bk]),queue=[bk];
 for(let j=0;j<queue.length;j++)for(const d of dirs.k){let t=queue[j]+d;if(on(t)&&!seen.has(t)&&s.b[t]!== 'K'&&!attacked(s,t,1)){seen.add(t);queue.push(t)}}
 const danger=pieces.filter(i=>egDistance(i,bk)===1&&!attacked(s,i,1)).length;
 return pieces.length*1200 - seen.size*20 - dist*17 - egEdge(bk)*45 - danger*1000;
}
function egRank(s,goal,moves){return moves.map(m=>{let n=apply(s,m),reply=legal(n),out=egGoal(n,goal,reply);let score=out?out*1000000:egEval(n,goal);return {m,n,score};}).sort((a,b)=>s.t===1?b.score-a.score:a.score-b.score);}
function egFind(s,goal,maxDepth=9,budget=45000){
 let nodes=0,aborted=false;const memo=new Map(),deadline=Date.now()+650;
 function solve(p,d){if(++nodes>budget||(nodes%64===0&&Date.now()>deadline)){aborted=true;return false;}const ms=legal(p),out=egGoal(p,goal,ms);if(out)return out===1;if(d===0)return false;
  const k=posKey(p)+'|'+d;if(memo.has(k))return memo.get(k);
  const ranked=egRank(p,goal,ms);let result=p.t===-1;
  for(const x of ranked){const v=solve(x.n,d-1);if(aborted)return false;if(p.t===1&&v){result=true;break}if(p.t===-1&&!v){result=false;break}}
  memo.set(k,result);return result;
 }
 const ms=legal(s);if(s.t!==1||egGoal(s,goal,ms))return null;
 const ranked=egRank(s,goal,ms);
 for(let d=1;d<=maxDepth;d+=2)for(const x of ranked){if(solve(x.n,d-1))return {m:x.m,depth:d,nodes};if(aborted)return null;}
 return null;
}
function egDefense(s,goal,history=[]){
 const ranked=egRank(s,goal,legal(s));
 // Prefer a legal draw/capture; otherwise avoid an immediate forced mate or safe promotion.
 let best=null,value=Infinity;
 for(const x of ranked){let score=x.score;const ms=legal(x.n);if(!egGoal(x.n,goal,ms)&&ms.some(m=>egGoal(apply(x.n,m),goal)===1))score+=100000;
  const times=history.filter(p=>posKey(p)===posKey(x.n)).length;score-=times*100;
  if(score<value){value=score;best=x.m;}}
 return best;
}
// Fixed reference solutions for step-by-step teaching; checked at startup.
const egLines=[
 "g6g7",
 "c4e6 g7f8 e6d7 f8g8 e5f6 g8f8 d7c8",
 "b2b5 f5e4 b5g5 e4f3 c3d3 f3f2 g5g4 f2f1 d3e3 f1e1 g4e2",
 "a1a8",
 "a2a5 f5e4 a5c5 e4f4 c4d3 f4f3 c5c4 f3g3 d3e2 g3g2 c4c3 g2h2 e2f2 h2h1 c3h3",
 "a1b2 e5d5 b2c3 d5e5 a2a5 e5d6 c3c4 d6c6 a5d5 c6b7 c4b5 b7c7 d5d4 c7b7 d4c4 b7a8 b5a6 a8b8 a6b6 b8a8 c4c8",
 "b1b8",
 "a4a6 g6g7 b5b7 g7g8 a6a8",
 "d1e1 e5f6 b2f2 f6g7 e1g1 g7h8 f2h2",
 "e5d5 d7c7 e4e5 c7d7 e5e6 d7e7 d5e5 e7d8 e5d6 d8c8 e6e7 c8b8 e7e8q",
 "c6b6 b8a8 b6c7 a8a7 b5b6 a7a6 b6b7 a6a7 b7b8q",
 "d5d6 f7f6 e4e5 f6f5 e5e6 f5f6 e6e7 f6f7 d6d7 f7f6 e7e8q"
];
const egNotes=[
 ["皇后在白王保護下將軍，黑王沒有逃格。"],
 ["皇后控制第六橫列，限制黑王。", "黑王退向邊緣。", "皇后控制第七橫列。", "黑王移往 g8。", "白王靠近，限制逃格。", "黑王退到 f8。", "皇后沿第八橫列將軍，白王配合封鎖。"],
 ["Qb5 控制第五橫列，限制黑王。", "黑王移到 e4。", "Qg5 同時限制 g 行及第五橫列。", "黑王移向 f3。", "白王向中央靠近。", "黑王向底線移動。", "Qg4 控制第四橫列和 g 行。", "黑王退到底線。", "白王在 e3 控制第二橫列附近逃格。", "黑王移到 e1。", "Qe2 在白王保護下完成將死。"],
 ["Ra8 沿第八橫列將軍，白王控制 g7、h7。"],
 ["Ra5+ 將軍，迫使黑王移動。", "黑王移到 e4。", "Rc5 以城堡和國王合作限制黑王。", "黑王移往 f4。", "白王靠近並控制中央。", "黑王移向 f3。", "Rc4 改變封鎖線。", "黑王移向 g3。", "白王往 e2 靠近。", "黑王移向 g2。", "Rc3 封鎖第三橫列。", "黑王移到 h2。", "Kf2 控制 g1、g2、g3。", "黑王退到 h1。", "Rh3 沿 h 行將軍，白王控制 g1、g2。"],
 ["白王離開角落，開始靠近黑王。", "黑王移到 d5。", "白王繼續接近中央。", "黑王移到 e5。", "Ra5+ 建立封鎖。", "黑王移到 d6。", "白王進到 c4。", "黑王移到 c6。", "Rd5 切割 d 行。", "黑王移到 b7。", "白王向 b5 靠近。", "黑王移往 c7。", "Rd4 維持直行封鎖。", "黑王移到 b7。", "Rc4 切割 c 行。", "黑王移向 a8。", "白王靠近 a6。", "黑王移往 b8。", "Kb6 控制 a7、b7、c7。", "黑王退回 a8。", "Rc8 沿底線將軍，白王封鎖逃格。"],
 ["Rb8 將軍，a7 的城堡封死第七橫列。"],
 ["Ra6 將軍，另一車封鎖第五橫列。", "黑王退向第七橫列。", "Rb7 將軍。", "黑王退到底線。", "Ra8 完成階梯式將死。"],
 ["Re1 將軍並限制 e 行。", "黑王移往 f6。", "Rf2 將軍，另一車封鎖 e 行。", "黑王移往 g7。", "Rg1 將軍並封鎖 g 行。", "黑王退到 h8。", "Rh2 將軍，另一車封鎖 g 行，完成將死。"],
 ["Kd5 取得直接對王，黑王必須移動。", "黑王移到 c7。", "e5 由白王護送。", "黑王回到 d7。", "e6+ 推進士兵。", "黑王移至 e7。", "Ke5 保持國王支援。", "黑王退到 d8。", "Kd6 白王向前控制關鍵位置。", "黑王移到 c8。", "e7 距離升變只差一步。", "黑王退到 b8。", "e8=Q，皇后不會立刻被吃。"],
 ["Kb6 取得直接對王。", "黑王退到 a8。", "Kc7 繞到側翼，控制 b8。", "黑王退至 a7。", "b6+ 由白王保護。", "黑王移到 a6。", "b7 由 c7 的白王保護。", "黑王移到 a7。", "b8=Q，白王保護升變格。"],
 ["Kd6 先取得 e4 兵的關鍵格 d6。", "黑王移到 f6。", "e5+ 推兵，國王已位於士兵前方。", "黑王移到 f5。", "e6 由白王保護。", "黑王移到 f6。", "e7 由白王保護。", "黑王移到 f7。", "Kd7 控制 e8 升變格。", "黑王移到 f6。", "e8=Q，完成安全升變。"]
];
for(let i=0;i<endLessons.length;i++){
 const l=endLessons[i];l.start=parseStudyFen(l.fen);l.line=egLines[i].split(' ');let s=l.start;l.states=[s];
 for(const u of l.line){const m=legal(s).find(x=>key(x)===u);if(!m||egGoal(s,l.goal))throw Error('殘局示範棋步不合法：'+l.name+' '+u);s=apply(s,m);l.states.push(s);}
 if(egGoal(s,l.goal)!==1||l.line.length!==egNotes[i].length||(l.oneMove&&l.line.length!==1))throw Error('殘局示範未完成：'+l.name);
}
const egCompleted=new Set(),egIndependent=new Set();let egQuizPassed=false;
let E={mode:'teach',i:0,h:[],notes:[],sel:-1,pending:null,dirty:false,hint:null,deck:[],results:[]};
const egCurrent=()=>E.h[E.h.length-1];
const egStars=l=>'★'.repeat(l.difficulty)+'☆'.repeat(5-l.difficulty);
const egLabel=l=>l.name+'｜'+egStars(l);
function egStatus(){const s=egCurrent(),l=endLessons[E.i],status=situation(s,E.h),out=egGoal(s,l.goal,status.moves);if(E.claimed)return {...status,over:true,success:false,text:'已申請和棋'};if(out===1)return {...status,over:true,success:true,text:l.goal==='promote'&&status.moves.length?'安全升變｜任務完成':'將死｜白方獲勝'};if(l.oneMove&&E.notes.length>=1)return {...status,over:true,success:false,text:'未能一步將死｜本關未完成'};if(status.over)return {...status,success:false};if(out===-1)return {...status,over:true,success:false,text:'升變任務失敗｜升變子可能被立刻吃掉，或士兵已失去'};return {...status,success:false};}
function egPrefix(){const l=endLessons[E.i];return E.notes.every((n,j)=>n.uci===l.line[j])&&E.notes.length<l.line.length;}
function egLoad(i){E.claimed=false;E.i=i;E.h=[endLessons[i].start];E.notes=[];E.sel=-1;E.pending=null;E.dirty=false;E.hint=null;$('e-select').value=String(i);feedback('e-feedback','白方先走；黑方將自動合法回應。');egRender();}
function egRecord(status){if(!status.over)return;if(status.success){egCompleted.add(E.i);if(!E.dirty)egIndependent.add(E.i);}if(E.mode==='mix'&&!E.results.some(x=>x.i===E.i))E.results.push({i:E.i,success:status.success,independent:status.success&&!E.dirty});}
function egRender(){const l=endLessons[E.i],s=egCurrent(),status=egStatus(),mixed=E.mode==='mix',concealed=mixed&&!status.over,high={};
 if($('e-attacks').checked)for(const i of all64)if(attacked(s,i,1))high[i]='eg-attack';
 if(E.notes.length){const u=E.notes[E.notes.length-1].uci;high[index(u.slice(0,2))]='last';high[index(u.slice(2,4))]='last';}
 if(E.hint){high[E.hint[0]]='eg-hint';high[E.hint[1]]='eg-hint';}if(E.sel>=0)high[E.sel]='sel';if(status.check)high[s.b.indexOf(s.t===1?'K':'k')]='checked';
 $('e-title').textContent=concealed?'混合殘局挑戰':egLabel(l);$('e-task').textContent=concealed?(l.oneMove?'找出一步將死。':'觀察棋子，嘗試完成將死或安全升變。'):l.task;$('e-rule').textContent=concealed?'完成後揭曉本題觀念。':l.rule;$('e-turn').textContent=status.text;
 $('e-select').disabled=mixed;$('e-select').hidden=concealed;$('e-select-label').hidden=concealed;$('e-teach').className='btn'+(!mixed?' primary':'');$('e-mix').className='btn'+(mixed?' primary':'');
 $('e-progress').textContent=mixed?`本輪已結束 ${E.results.length}/${endLessons.length}｜成功 ${E.results.filter(x=>x.success).length}｜獨立 ${E.results.filter(x=>x.independent).length}`:`白方已走 ${Math.ceil(E.notes.length/2)} 步｜${E.dirty?'使用過輔助':'尚未使用提示／示範／悔棋'}`;
 materialPanel('e-material',s);$('e-status').textContent=status.text+'；'+(status.over?'本局已結束。':'合法走法 '+status.moves.length+'。');
 const stalemateMoves=!status.over&&s.t===1?status.moves.filter(m=>{let n=apply(s,m);return !checked(n)&&legal(n).length===0;}):[];
 $('e-warning').textContent=$('e-warn').checked&&!status.over?(stalemateMoves.length?'逼和預警：目前有 '+stalemateMoves.length+' 種走法會造成逼和。':'逼和預警：目前未發現一步逼和的走法。'):'';
 const targets=!status.over&&$('e-targets').checked?status.moves.filter(m=>m[0]===E.sel).map(m=>m[1]):[];
 renderBoard('e-board',{state:s,axes:true,labels:$('e-labels').checked,highlight:high,targets,disabled:status.over,click:egClick});
 $('e-hint').disabled=$('e-demo').disabled=status.over||!!E.pending;$('e-back').disabled=!E.notes.length||(mixed&&status.over);$('e-reset').disabled=mixed&&status.over;$('e-next').disabled=mixed&&(!status.over||!E.deck.length);$('e-next').textContent=mixed?(E.deck.length?'下一關':'本輪結束'):'下一關';
 $('e-claim').hidden=status.over||!status.text.includes('可申請和棋');
 $('e-promotion').replaceChildren();$('e-promotion').hidden=!E.pending;if(E.pending){for(const m of E.pending){const b=el('button','btn',names[m[2].toUpperCase()]);b.onclick=()=>egPlay(m);$('e-promotion').append(b);}const b=el('button','btn','取消');b.onclick=()=>{E.pending=null;egRender()};$('e-promotion').append(b);}
 $('e-moves').replaceChildren(...E.notes.map(n=>el('span','move-pill',n.label)));egMastery();}
function egAppend(m){const s=egCurrent(),u=key(m),prefix=egPrefix(),note=prefix&&endLessons[E.i].line[E.notes.length]===u?egNotes[E.i][E.notes.length]:describe(s,m);E.notes.push({uci:u,label:moveLabel(s,m),note});E.h.push(apply(s,m));return E.notes[E.notes.length-1];}
function egPlay(m){let s=egCurrent(),status=egStatus(),l=endLessons[E.i];if(status.over||s.t!==1||!status.moves.some(x=>key(x)===key(m)))return;
 let n=egAppend(m),msg=n.label+'｜'+n.note;E.sel=-1;E.pending=null;E.hint=null;status=egStatus();
 if(!status.over){s=egCurrent();let reply=egPrefix()?legal(s).find(x=>key(x)===l.line[E.notes.length]):egDefense(s,l.goal,E.h);if(reply){n=egAppend(reply);msg+='　黑方 '+n.label+'｜'+n.note;}}
 status=egStatus();egRecord(status);if(status.over)msg+='　'+status.text+(status.success?'。':'，可重置後再練習。');feedback('e-feedback',msg,status.over&&!status.success?'bad':'good');egRender();}
function egClick(i){const s=egCurrent(),status=egStatus();if(status.over||E.pending)return;if(side(s.b[i])===1){E.sel=E.sel===i?-1:i;egRender();return;}const ms=status.moves.filter(m=>m[0]===E.sel&&m[1]===i);if(ms.length>1){E.pending=ms;egRender()}else if(ms.length===1)egPlay(ms[0]);else feedback('e-feedback','不合法的走法。請選白方棋子及合法目的地。','bad');}
function egSuggestion(){const l=endLessons[E.i],s=egCurrent();if(egPrefix())return {m:legal(s).find(x=>key(x)===l.line[E.notes.length]),text:'參考示範路線：'+egNotes[E.i][E.notes.length]};const r=egFind(s,l.goal);if(r)return {m:r.m,text:'有限深度搜尋找到可達成目標的路線（未計入歷史和棋申請）。'};return {m:null,text:'有限搜尋未找到可確認的解法，不能據此判定和棋。可自行嘗試，或重置回參考示範。'};}
$('e-hint').onclick=()=>{E.dirty=true;const r=egSuggestion();E.hint=r.m||null;feedback('e-feedback',(r.m?moveLabel(egCurrent(),r.m)+'｜':'')+r.text);egRender();};
$('e-demo').onclick=()=>{E.dirty=true;const r=egSuggestion();if(r.m)egPlay(r.m);else{feedback('e-feedback',r.text);egRender();}};
$('e-back').onclick=()=>{if(!E.notes.length)return;E.claimed=false;let n=E.notes.length;const count=E.h[n].t===1?2:1;const end=Math.max(0,n-count);E.notes.length=end;E.h.length=end+1;E.sel=-1;E.pending=null;E.hint=null;E.dirty=true;feedback('e-feedback','已回到上一個白方走棋局面。');egRender();};
$('e-reset').onclick=()=>{const dirty=E.dirty;egLoad(E.i);if(E.mode==='mix'){E.dirty=dirty;egRender();}};
$('e-select').onchange=()=>egLoad(+$('e-select').value);$('e-teach').onclick=()=>{E.mode='teach';egLoad(E.i);};$('e-mix').onclick=()=>{E.mode='mix';E.deck=shuffle(endLessons.map((_,i)=>i));E.results=[];egLoad(E.deck.pop());};$('e-next').onclick=()=>{if(E.mode==='mix'){if(E.deck.length&&egStatus().over)egLoad(E.deck.pop());}else egLoad((E.i+1)%endLessons.length);};
$('e-claim').onclick=()=>{if(!egStatus().over&&egStatus().text.includes('可申請和棋')){E.claimed=true;egRecord(egStatus());feedback('e-feedback','已申請和棋，本關未完成。');egRender();}};
for(const id of ['e-attacks','e-warn','e-labels','e-targets'])$(id).onchange=egRender;
$('e-select').replaceChildren(...endLessons.map((l,i)=>{const o=el('option','',egLabel(l));o.value=i;return o;}));
const egDiagrams=[
 {name:'正方形法則：黑王在外',fen:'8/8/8/7k/2P5/8/8/K7 w - - 0 1',square:true,text:'c4 白兵距升變還有四步，正方形為 c4 至 g8。白方先走且無其他阻礙時，h5 黑王來不及進入縮小後的正方形。'},
 {name:'正方形法則：黑王在內',fen:'8/8/8/6k1/2P5/8/8/K7 w - - 0 1',square:true,text:'g5 黑王在正方形內，可沿斜線追上白兵。此法假設單獨通過兵、路線無障礙；若士兵在起始格可走兩格，須另外計算。'},
 {name:'對王：白方先走',fen:'4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',text:'兩王同一直行，中間隔一格。白方先走，黑王暫時掌握直接對王；白方仍可能藉側翼迂迴推兵。對王是手段，不是自動勝負。'},
 {name:'對王：黑方先走',fen:'4k3/8/4K3/4P3/8/8/8/8 b - - 0 1',text:'相同棋子位置，改為黑方先走。白王掌握直接對王，黑王必須移開，不能停在原地。這就是走棋權影響局面的例子。'},
 {name:'通過兵：沒有敵兵阻擋',fen:'7k/8/8/3P4/8/8/5p2/K7 w - - 0 1',text:'d5 白兵的同一直行及相鄰直行，前方沒有黑兵能阻止它，稱為通過兵。黑方 f2 也有通過兵；仍需計算升變競賽、國王位置與將軍。'}
];
$('e-diagram-select').replaceChildren(...egDiagrams.map((d,i)=>{const o=el('option','',d.name);o.value=i;return o;}));
function egDiagramRender(){const d=egDiagrams[+$('e-diagram-select').value],s=parseStudyFen(d.fen),high={};if(d.square&&$('e-square').checked){for(const i of all64)if((i&7)>=2&&(i&7)<=6&&(i>>4)<=4)high[i]='eg-square';}if(d.name.startsWith('對王')){high[index('e7')]='eg-square';}renderBoard('e-diagram-board',{state:s,axes:true,disabled:true,highlight:high,click:()=>{}});$('e-diagram-text').textContent=(s.t===1?'白方先走｜':'黑方先走｜')+d.text;$('e-square').disabled=!d.square;}
$('e-diagram-select').onchange=egDiagramRender;$('e-square').onchange=egDiagramRender;
const egQuestions=[
 ['殘局中，國王通常應如何運用？','在安全前提下積極參與','永遠留在起始格','只讓皇后行動','棋子減少後，國王可護兵及限制敵王。'],
 ['王后將死的主要風險是？','未將軍卻封死黑王逃格，造成逼和','皇后不能直線移動','白王不能靠近任何棋子','逼和時輪到的一方未被將軍且沒有合法走法。'],
 ['王車將死應如何完成？','車切割棋盤，國王控制逃格','城堡單獨任意將軍即可','用國王直接吃掉對方國王','王車需要合作將敵王逼向邊緣。'],
 ['雙城堡階梯式將死的核心？','交替封鎖與將軍，留意兩車安全','讓兩車一直待在同一格','只走國王','一車封鎖，另一車推進將軍。'],
 ['正方形法則主要用來判斷什麼？','敵王能否追上孤立通過兵','士兵可否斜向空格移動','皇后是否被牽制','須考慮走棋權、起始格雙步及其他阻礙。'],
 ['通過兵的定義？','同一直行與相鄰直行前方無敵兵能阻擋','任何位於中央的士兵','任何沒有友兵保護的士兵','通過兵仍可能被敵王或其他棋子阻止。'],
 ['兩王直接對王，中間隔一格，通常誰掌握對王？','不必先走的一方','先走的一方','子力較多的一方必然掌握','必須走棋的一方不能原地等待；但不代表對方必勝。'],
 ['楚茨文克（Zugzwang）是什麼？','所有合法走法都使自身局面變差','完全沒有合法走法','所有走法都能將軍','有合法走法，但走棋義務使自己更不利。'],
 ['士兵升變時可以選擇哪些棋子？','皇后、城堡、主教、騎士','國王或皇后','只能選皇后','可低升變；避免升變後立刻被吃或逼和。'],
 ['領先子力時，應如何轉換優勢？','有利時交換棋子，保護通過兵並確認殘局可贏','無條件交換所有棋子和士兵','只要多一兵便保證獲勝','簡化須檢查結果，不能把可贏局面換成和棋。']
];
let egQ=[];
function egQuizReset(){egQ=shuffle(egQuestions).map(q=>({q,opts:shuffle(q.slice(1,4))}));$('e-quiz').replaceChildren(...egQ.map((o,i)=>{const d=el('fieldset','concept');d.append(el('legend','',`${i+1}. ${o.q[0]}`));o.opts.forEach((opt,j)=>{const l=el('label'),input=el('input');input.type='radio';input.name='egq'+i;input.value=String(j);l.append(input,document.createTextNode(' '+opt));d.append(l);});d.append(el('p','concept-answer',''));return d;}));$('e-submit').disabled=false;feedback('e-score','完成十題後提交。');}
$('e-submit').onclick=()=>{const answers=egQ.map((_,i)=>document.querySelector(`input[name="egq${i}"]:checked`));if(answers.some(a=>!a)){feedback('e-score','請完成全部十題。','bad');return;}let score=0;Array.from($('e-quiz').children).forEach((d,i)=>{const q=egQ[i],correct=q.opts[+answers[i].value]===q.q[1];if(correct)score++;d.querySelector('.concept-answer').textContent=(correct?'答對｜':'正解：'+q.q[1]+'｜')+q.q[4];d.querySelectorAll('input').forEach(x=>x.disabled=true);});if(score>=8)egQuizPassed=true;feedback('e-score',`本輪 ${score}/10 正確｜熟練度門檻 8/10。`,score>=8?'good':'');$('e-submit').disabled=true;egMastery();};$('e-quiz-reset').onclick=egQuizReset;
function egMastery(){const items=endLessons.map((l,i)=>[l.name.split('｜')[1]+' '+egStars(l),egIndependent.has(i)?'獨立完成':egCompleted.has(i)?'輔助完成':'尚未完成']);items.push(['殘局觀念（8/10）',egQuizPassed?'達標':'尚未達標']);$('e-mastery').replaceChildren(...items.map(([label,value])=>{const d=el('div','eg-mastery-row');d.append(el('span','',label),el('strong','',value));return d;}));progress('e-mastery-progress',egIndependent.size+Number(egQuizPassed),endLessons.length+1);$('e-mastery-count').textContent=`獨立完成／達標 ${egIndependent.size+Number(egQuizPassed)}/${endLessons.length+1}（本頁記錄）`;}
$('e-mastery-reset').onclick=()=>{egCompleted.clear();egIndependent.clear();egQuizPassed=false;egMastery();};
egLoad(0);egDiagramRender();egQuizReset();if($('e-board').children.length!==64||$('e-diagram-board').children.length!==64)throw Error('殘局初始化不完整');
$('trainer').hidden=false;$('startup').hidden=true;document.documentElement.setAttribute('data-trainer-ready','true');
