'use strict';
// Lesson 6: original exercises based on the course outline. All moves use app.js.
const endLessons = [
 {name:'1｜王后最後一擊',fen:'7k/8/5KQ1/8/8/8/8/8 w - - 0 1',goal:'mate',task:'白方一步將死黑王。',rule:'皇后負責將軍，白王負責保護皇后並限制逃格。落子前檢查黑王是否仍有合法走法。',tip:'找出白王保護的將軍格。'},
 {name:'2｜王后完整將死',fen:'8/6k1/8/4K3/2Q5/8/8/8 w - - 0 1',goal:'mate',task:'運用白王與皇后合作完成將死。',rule:'先用皇后縮小黑王的活動空間，再讓白王靠近。當黑王已在邊緣時，避免無意間封死所有逃格而沒有將軍。',tip:'縮小黑王空間、讓白王靠近，再完成最後一擊。'},
 {name:'3｜王車完整將死',fen:'8/7k/8/4K3/8/8/8/R7 w - - 0 1',goal:'mate',task:'以白王和一座城堡將死黑王。',rule:'城堡切斷一條橫線或直行，國王逐步逼近。黑王無法安全接近我方國王；最後在邊緣以城堡將軍。',tip:'用城堡切割棋盤，讓白王控制逃格。'},
 {name:'4｜雙城堡階梯式將死',fen:'8/8/6k1/1R6/R7/8/1K6/8 w - - 0 1',goal:'mate',task:'交替使用兩座城堡，將黑王逼到邊緣並將死。',rule:'一座城堡封鎖一排，另一座從下一排將軍。交替向前，必要時將城堡移離黑王的攻擊範圍。',tip:'兩車各自封鎖相鄰橫列，注意黑王不能吃車。'},
 {name:'5｜王兵：對王與升變',fen:'4k3/8/4K3/4P3/8/8/8/8 w - - 0 1',goal:'promote',task:'利用白王護兵並取得安全的皇后或城堡升變（本關目標為升變，不必再將死）。',rule:'國王走在士兵前方，利用對王與走棋權逼開黑王。不是每個王兵殘局都能贏；升變後也要避免立刻被吃或逼和。',tip:'先確認士兵是否安全，以及黑王是否能堵住升變格。'}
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
 'g6g7',
 'c4e6 g7f8 e6d7 f8g8 e5f6 g8f8 d7c8',
 'e5f6 h7g8 a1h1 g8f8 h1h8',
 'a4a6 g6g7 b5b7 g7g8 a6a8',
 'e6d6 e8f7 e5e6 f7f6 e6e7 f6f7 d6d7 f7f6 e7e8q'
];
const egNotes=[
 ['皇后在白王保護下將軍，黑王無法吃后或逃走。'],
 ['皇后控制斜線與第六橫列，限制黑王。','黑王退向邊緣。','皇后進一步控制第七橫列。','黑王移往 g8。','白王靠近，控制黑王附近逃格。','黑王退到 f8。','皇后沿第八橫列將軍，白王和皇后共同封鎖。'],
 ['白王接近黑王，建立控制。','黑王退到 g8。','城堡切斷 h 行，限制黑王。','黑王退到 f8。','城堡沿第八橫列將軍，白王封鎖第七橫列。'],
 ['第一座城堡在第六橫列將軍，另一座封鎖第五橫列。','黑王退到第七橫列。','第二座城堡在第七橫列將軍。','黑王退到第八橫列。','第一座城堡進到第八橫列完成階梯式將死。'],
 ['白王向側邊繞行，讓出士兵前進空間。','黑王到 f7。','推兵到 e6，由白王保護。','黑王到 f6。','推兵到 e7，仍受白王保護。','黑王到 f7，威脅升變格。','白王到 d7，保護 e8。','黑王無法阻止安全升變。','升變成皇后，黑王無法吃掉它。']
];
for(let i=0;i<endLessons.length;i++){
 const l=endLessons[i];l.start=parseStudyFen(l.fen);l.line=egLines[i].split(' ');let s=l.start;l.states=[s];
 for(const u of l.line){const m=legal(s).find(x=>key(x)===u);if(!m||egGoal(s,l.goal))throw Error('殘局示範棋步不合法：'+l.name+' '+u);s=apply(s,m);l.states.push(s);}
 if(egGoal(s,l.goal)!==1||l.line.length!==egNotes[i].length)throw Error('殘局示範未完成：'+l.name);
}
const egCompleted=new Set(),egIndependent=new Set();let egQuizPassed=false;
let E={mode:'teach',i:0,h:[],notes:[],sel:-1,pending:null,dirty:false,hint:null,deck:[],results:[]};
const egCurrent=()=>E.h[E.h.length-1];
function egStatus(){const s=egCurrent(),l=endLessons[E.i],status=situation(s,E.h),out=egGoal(s,l.goal,status.moves);if(E.claimed)return {...status,over:true,success:false,text:'已申請和棋'};if(out===1)return {...status,over:true,success:true,text:l.goal==='promote'&&status.moves.length?'安全升變｜任務完成':'將死｜白方獲勝'};if(status.over)return {...status,success:false};if(out===-1)return {...status,over:true,success:false,text:'升變任務失敗｜升變子可能被立刻吃掉，或士兵已失去'};return {...status,success:false};}
function egPrefix(){const l=endLessons[E.i];return E.notes.every((n,j)=>n.uci===l.line[j])&&E.notes.length<l.line.length;}
function egLoad(i){E.claimed=false;E.i=i;E.h=[endLessons[i].start];E.notes=[];E.sel=-1;E.pending=null;E.dirty=false;E.hint=null;$('e-select').value=String(i);feedback('e-feedback','白方先走；黑方將自動合法回應。');egRender();}
function egRecord(status){if(!status.over)return;if(status.success){egCompleted.add(E.i);if(!E.dirty)egIndependent.add(E.i);}if(E.mode==='mix'&&!E.results.some(x=>x.i===E.i))E.results.push({i:E.i,success:status.success,independent:status.success&&!E.dirty});}
function egRender(){const l=endLessons[E.i],s=egCurrent(),status=egStatus(),mixed=E.mode==='mix',concealed=mixed&&!status.over,high={};
 if($('e-attacks').checked)for(const i of all64)if(attacked(s,i,1))high[i]='eg-attack';
 if(E.notes.length){const u=E.notes[E.notes.length-1].uci;high[index(u.slice(0,2))]='last';high[index(u.slice(2,4))]='last';}
 if(E.hint){high[E.hint[0]]='eg-hint';high[E.hint[1]]='eg-hint';}if(E.sel>=0)high[E.sel]='sel';if(status.check)high[s.b.indexOf(s.t===1?'K':'k')]='checked';
 $('e-title').textContent=concealed?'混合殘局挑戰':l.name;$('e-task').textContent=concealed?'觀察棋子，嘗試完成將死或安全升變。':l.task;$('e-rule').textContent=concealed?'完成後揭曉本題觀念。':l.rule;$('e-turn').textContent=status.text;
 $('e-select').disabled=mixed;$('e-teach').className='btn'+(!mixed?' primary':'');$('e-mix').className='btn'+(mixed?' primary':'');
 $('e-progress').textContent=mixed?`本輪已結束 ${E.results.length}/5｜成功 ${E.results.filter(x=>x.success).length}｜獨立 ${E.results.filter(x=>x.independent).length}`:`白方已走 ${Math.ceil(E.notes.length/2)} 步｜${E.dirty?'使用過輔助':'尚未使用提示／示範／悔棋'}`;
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
$('e-select').replaceChildren(...endLessons.map((l,i)=>{const o=el('option','',l.name);o.value=i;return o;}));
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
function egMastery(){const items=endLessons.map((l,i)=>[l.name.split('｜')[1],egIndependent.has(i)?'獨立完成':egCompleted.has(i)?'輔助完成':'尚未完成']);items.push(['殘局觀念（8/10）',egQuizPassed?'達標':'尚未達標']);$('e-mastery').replaceChildren(...items.map(([label,value])=>{const d=el('div','eg-mastery-row');d.append(el('span','',label),el('strong','',value));return d;}));progress('e-mastery-progress',egIndependent.size+Number(egQuizPassed),6);$('e-mastery-count').textContent=`獨立完成／達標 ${egIndependent.size+Number(egQuizPassed)}/6（本頁記錄）`;}
$('e-mastery-reset').onclick=()=>{egCompleted.clear();egIndependent.clear();egQuizPassed=false;egMastery();};
egLoad(0);egDiagramRender();egQuizReset();if($('e-board').children.length!==64||$('e-diagram-board').children.length!==64)throw Error('殘局初始化不完整');
$('trainer').hidden=false;$('startup').hidden=true;document.documentElement.setAttribute('data-trainer-ready','true');
