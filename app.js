
(function(){window.addEventListener('error',function(e){var msg=document.getElementById('startup-message');if(document.getElementById('trainer').hidden&&msg){msg.textContent='互動程式啟動失敗。請改用支援 JavaScript 的瀏覽器或 HTML 閱讀器。錯誤資訊：'+(e.message||'未知錯誤');}});})();


'use strict';
// 隨機抽樣：Web Crypto + rejection sampling；無法使用時才退回 Math.random。
function rand(n){if(n<=1)return 0;try{var c=window.crypto||window.msCrypto;if(c&&typeof c.getRandomValues==='function'){var a=new Uint32Array(1),limit=4294967296-4294967296%n;do{c.getRandomValues(a)}while(a[0]>=limit);return a[0]%n}}catch(e){}return Math.floor(Math.random()*n)}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
if(!Element.prototype.replaceChildren){Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild);for(var i=0;i<arguments.length;i++)this.appendChild(arguments[i]);};}
const $=id=>document.getElementById(id), all64=Array.from({length:64},(_,j)=>(j>>3)*16+(j&7));
const glyph={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'\u265f\ufe0e','.':''};
const names={K:'國王',Q:'皇后',R:'城堡',B:'主教',N:'騎士',P:'士兵'}, sq=i=>'abcdefgh'[i&7]+(8-(i>>4)), index=s=>(8-Number(s[1]))*16+'abcdefgh'.indexOf(s[0]);
const side=p=>!p||p==='.'?0:p===p.toUpperCase()?1:-1;
function el(tag,cls,text){let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function renderBoard(id,opts){const root=$(id);root.replaceChildren();let ordered=opts.flip?all64.slice().reverse():all64;ordered.forEach((i,j)=>{let b=el('button','sq '+(((i>>4)+(i&7))%2?'dark':'light'));b.type='button';b.dataset.square=sq(i);b.setAttribute('aria-label',sq(i)+(opts.state&&opts.state.b[i]!=='.'?' '+names[opts.state.b[i].toUpperCase()] :''));if(opts.highlight&&opts.highlight[i])b.classList.add(opts.highlight[i]);if(opts.state){let p=opts.state.b[i];if(p!=='.')b.append(el('span','piece '+(side(p)===1?'white':'black'),glyph[p]));if(opts.targets && opts.targets.indexOf(i)!==-1)b.append(el('span','dot'+(p!=='.'?' capture':'')))}if(opts.axes&&j%8===0)b.append(el('span','rank',sq(i)[1]));if(opts.axes&&j>=56)b.append(el('span','file',sq(i)[0]));if(opts.labels)b.append(el('span','coord',sq(i)));b.disabled=!!opts.disabled;b.addEventListener('click',e=>{if(!opts.drag||e.detail===0)opts.click(i)});root.append(b)})}
function stats(id,arr){$(id).replaceChildren(...arr.map(([label,value])=>{let d=el('div','stat');d.append(el('small','',label),el('b','',value));return d}))}
function feedback(id,msg,kind=''){$(id).textContent=msg;$(id).className='feedback '+kind}
function percent(a,b){return b?Math.round(a/b*100)+'%':'—'}
function progress(id,a,b){$(id).style.width=(b?a/b*100:0)+'%'}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));['movement','coord','piece','pgn','notation','tactics','review','endgame','freeplay'].forEach(id=>$(id).hidden=id!==b.dataset.tab)});
// 座標
let C;function cNew(){C={questions:shuffle(all64).slice(0,+$('c-count').value),pos:0,first:0,miss:0,dirty:false,wrong:-1,flip:rand(2)===1,changed:false};feedback('c-feedback','先找到指定格子，不限時間。');cRender()}
function cRender(){let done=C.pos===C.questions.length;let mode=$('c-view').value;const flipped=mode==='random'?C.flip:mode==='b';const orientation=$('c-orientation');orientation.classList.toggle('is-black',flipped);$('c-board').classList.toggle('black-view',flipped);$('c-side-icon').textContent=flipped?'♚':'♔';$('c-side-title').textContent=flipped?'黑方視角｜黑方在下':'白方視角｜白方在下';$('c-side-detail').textContent=flipped?'棋盤已旋轉 180°，數字方向相反':'棋盤維持標準方向';$('c-side-change').hidden=!(mode==='random'&&C.changed&&!done); $('c-target').textContent=done?'完成':sq(C.questions[C.pos]);stats('c-stats',[['進度',C.pos+'/'+C.questions.length],['首答正確率',percent(C.first,C.pos)],['錯誤點擊',C.miss]]);progress('c-progress',C.pos,C.questions.length);renderBoard('c-board',{flip:mode==='random'?C.flip:mode==='b',axes:$('c-axes').checked,labels:$('c-labels').checked,disabled:done,highlight:{[C.wrong]:'wrong'},click:i=>{if(i===C.questions[C.pos]){if(!C.dirty)C.first++;C.pos++;C.dirty=false;C.wrong=-1;const oldFlip=C.flip;C.flip=rand(2)===1;C.changed=oldFlip!==C.flip;feedback('c-feedback',C.pos===C.questions.length?'本輪完成！首答正確率 '+percent(C.first,C.pos)+'。':'答對了！下一題。','good')}else{C.miss++;C.dirty=true;C.wrong=i;feedback('c-feedback','你點了 '+sq(i)+'，請再找一次。','bad')}cRender()}})}
$('c-reset').onclick=cNew;$('c-count').onchange=cNew;['c-labels','c-axes','c-view'].forEach(id=>$(id).onchange=()=>{C.wrong=-1;C.changed=false;cRender()});
// 棋子辨識
const pieceTypes=['K','Q','R','B','N','P'];const examples={K:['Kf2','Kg1','Kxe5','Kd4','Kh7'],Q:['Qh5','Qxf7#','Qd2','Qe7+','Qxb2'],R:['Re1','Rxe8+','Rd7','Ra8#','Rfc1'],B:['Bc4','Bb5','Bxc6','Be7','Bxd5+'],N:['Nf3','Nc6','Nxd4','Nxf7+','Nbd7'],P:['e4','d5','exd5','c4','a8=Q','gxh8=N+','b6','f3']};let P;
function pNew(){let count=+$('p-count').value,mode=$('p-style').value;let questions=[];for(let n=0;n<count;n+=6){for(let k of shuffle(pieceTypes)){let asLetter=mode==='letter'||(mode==='mix'&&rand(2)===0);questions.push({k,question:asLetter&&k!=='P'?k:examples[k][rand(examples[k].length)],order:shuffle(pieceTypes)})}}P={questions,pos:0,first:0,miss:0,dirty:false,wrong:''};feedback('p-feedback','選出正確棋子種類。');pRender()}
function pRender(){const q=P.questions[P.pos],done=!q;$('p-target').textContent=done?'完成':q.question;stats('p-stats',[['進度',P.pos+'/'+P.questions.length],['首答正確率',percent(P.first,P.pos)],['錯誤點擊',P.miss]]);progress('p-progress',P.pos,P.questions.length);$('p-choices').replaceChildren(...((q && q.order)||pieceTypes).map(k=>{let b=el('button','choice'+(P.wrong===k?' wrong':''));b.disabled=done;b.append(el('span','piece white',glyph[k]),el('span','',names[k]));b.onclick=()=>{if(k===q.k){if(!P.dirty)P.first++;P.pos++;P.dirty=false;P.wrong='';feedback('p-feedback',P.pos===P.questions.length?'本輪完成！首答正確率 '+percent(P.first,P.pos)+'。':'答對了！下一題。','good')}else{P.miss++;P.dirty=true;P.wrong=k;feedback('p-feedback','再試一次，注意棋譜的開頭。','bad')}pRender()};return b}))}
$('p-reset').onclick=pNew;$('p-count').onchange=pNew;$('p-style').onchange=pNew;
// 完整合法走棋：0x88 board representation。
const dirs={n:[-33,-31,-18,-14,14,18,31,33],b:[-17,-15,15,17],r:[-16,-1,1,16],k:[-17,-16,-15,-1,1,15,16,17],q:[-17,-16,-15,-1,1,15,16,17]};
const on=i=>i>=0&&i<128&&!(i&0x88), key=m=>sq(m[0])+sq(m[1])+m[2];
function start(){const b=Array(128).fill('.');['rnbqkbnr','pppppppp','........','........','........','........','PPPPPPPP','RNBQKBNR'].forEach((r,y)=>[...r].forEach((p,x)=>b[y*16+x]=p));return {b,t:1,c:15,ep:-1,half:0,full:1}}
function attacked(s,target,by){for(let f of all64){if(side(s.b[f])!==by)continue;let p=s.b[f].toLowerCase();if(p==='p'){if(target===f-16*by-1||target===f-16*by+1)return true;continue}for(let d of dirs[p])for(let t=f+d;on(t);t+=d){if(t===target)return true;if(s.b[t]!=='.'||p==='n'||p==='k')break}}return false}
const checked=(s,color=s.t)=>attacked(s,s.b.indexOf(color===1?'K':'k'),-color);
function apply(s,m){const [f,t,promo,flag]=m,b=s.b.slice(),piece=b[f],captured=b[t];let c=s.c;b[f]='.';b[t]=promo?(s.t===1?promo.toUpperCase():promo):piece;if(flag==='ep')b[t+16*s.t]='.';if(flag==='castle'){let rf=t>f?f+3:f-4,rt=t>f?f+1:f-1;b[rt]=b[rf];b[rf]='.'}if(piece==='K')c&=~3;if(piece==='k')c&=~12;let bits={119:1,112:2,7:4,0:8};if(piece.toLowerCase()==='r')c&=~(bits[f]||0);if(captured.toLowerCase()==='r')c&=~(bits[t]||0);return {b,t:-s.t,c,ep:piece.toLowerCase()==='p'&&Math.abs(t-f)===32?(t+f)/2:-1,half:piece.toLowerCase()==='p'||captured!=='.'||flag==='ep'?0:s.half+1,full:s.full+(s.t===-1?1:0)}}
function pseudo(s){let out=[];for(let f of all64){if(side(s.b[f])!==s.t)continue;let p=s.b[f].toLowerCase();const add=(t,flag='')=>{if(s.b[t].toLowerCase()==='k')return;if(p==='p'&&((t>>4)===0||(t>>4)===7)){for(let q of ['q','r','b','n'])out.push([f,t,q,flag])}else out.push([f,t,'',flag])};if(p==='p'){let t=f-16*s.t;if(on(t)&&s.b[t]==='.'){add(t);let u=t-16*s.t;if((f>>4)===(s.t===1?6:1)&&s.b[u]==='.')add(u)}for(let d of [-1,1]){let u=t+d;if(!on(u))continue;if(side(s.b[u])===-s.t)add(u);else if(u===s.ep&&s.b[u]==='.'&&s.b[u+16*s.t]===(s.t===1?'p':'P'))add(u,'ep')}}else{for(let d of dirs[p])for(let t=f+d;on(t);t+=d){if(side(s.b[t])===s.t)break;add(t);if(s.b[t]!=='.'||p==='n'||p==='k')break}let home=s.t===1?116:4,rook=s.t===1?'R':'r',bits=s.t===1?[1,2]:[4,8];if(p==='k'&&f===home&&!checked(s)){if((s.c&bits[0])&&s.b[f+3]===rook&&s.b[f+1]==='.'&&s.b[f+2]==='.'&&!attacked(s,f+1,-s.t)&&!attacked(s,f+2,-s.t))add(f+2,'castle');if((s.c&bits[1])&&s.b[f-4]===rook&&s.b[f-1]==='.'&&s.b[f-2]==='.'&&s.b[f-3]==='.'&&!attacked(s,f-1,-s.t)&&!attacked(s,f-2,-s.t))add(f-2,'castle')}}}return out}
const legal=s=>pseudo(s).filter(m=>!checked(apply(s,m),s.t));
function san(s,m){let [f,t,promo,flag]=m,p=s.b[f].toUpperCase(),capture=s.b[t]!=='.'||flag==='ep',txt='';if(flag==='castle')txt=t>f?'O-O':'O-O-O';else{if(p!=='P'){txt=p;let other=legal(s).filter(x=>x[0]!==f&&x[1]===t&&s.b[x[0]]===s.b[f]);if(other.length)txt+=!other.some(x=>(x[0]&7)===(f&7))?sq(f)[0]:!other.some(x=>(x[0]>>4)===(f>>4))?sq(f)[1]:sq(f)}else if(capture)txt=sq(f)[0];txt+=(capture?'x':'')+sq(t)+(promo?'='+promo.toUpperCase():'')}let n=apply(s,m);return txt+(checked(n)?legal(n).length?'+':'#':'')}
const moveLabel=(s,m)=>s.full+(s.t===1?'. ':'... ')+san(s,m);
function describe(s,m){const [f,t,p,flag]=m;let name=names[s.b[f].toUpperCase()],capture=s.b[t]!=='.'||flag==='ep';if(flag==='castle')return '國王從 '+sq(f)+' 移到 '+sq(t)+'，完成'+(t>f?'王翼':'后翼')+'易位。';return name+'從 '+sq(f)+' 移到 '+sq(t)+(capture?'，吃棋':'')+(flag==='ep'?'（吃過路兵）':'')+(p?'，升變為'+names[p.toUpperCase()]:'')+'。'}
const openings=[
{name:'義大利開局｜Italian Game',desc:'古典慢速布局：c3、d3、王車易位，練習中央與棋子發展。',uci:'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8 f1e1 a7a6 c4b3 c5a7'},
{name:'西班牙開局｜Ruy Lopez',desc:'封閉式入門路線：Bb5、Ba4、易位與中央準備。',uci:'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8'},
{name:'蘇格蘭開局｜Scotch Game',desc:'提早 d4 挑戰中央，練習吃棋、兵的交換與開放式棋局。',uci:'e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 d4c6 b7c6 f1d3 d7d5 e4d5 c6d5 e1g1 f8e7'},
{name:'后翼棄兵｜Queen’s Gambit',desc:'拒絕后翼棄兵的示範，練習 d4、c4、主教及騎士發展。',uci:'d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 b8d7 a1c1 c7c6 f1d3 d5c4 d3c4'},
{name:'西西里防禦｜Sicilian Defense',desc:'納吉多夫變例示範，練習非對稱兵形、中央交換及騎士消歧義。',uci:'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6 c1e3 e7e5 d4b3 c8e6 f2f3 f8e7 d1d2 e8g8'}];
// 每條棋譜從標準初始局面逐步驗證，不允許非法教學路線。
for(let o of openings){let s=start();o.line=o.uci.split(' ').map(u=>{let m=legal(s).find(m=>key(m)===u);if(!m)throw Error(o.name+' illegal: '+u);let a={uci:u,san:san(s,m),label:moveLabel(s,m),desc:describe(s,m)};s=apply(s,m);return a})}
$('m-select').replaceChildren(...openings.map((o,i)=>{let e=el('option','',o.name);e.value=i;return e}));
let M,deck=[];function randomOpening(){if(!deck.length){deck=shuffle(openings.map((_,i)=>i));if(M&&deck.length>1&&deck[deck.length-1]===M.o){[deck[0],deck[deck.length-1]]=[deck[deck.length-1],deck[0]]}}mNew(deck.pop())}
function mNew(o){M={o,h:[start()],notes:[],a:-1,pending:null,wrong:-1,attemptMiss:0,dirty:false,hinted:false,hint:false};$('m-select').value=o;feedback('m-feedback','請依照指定棋譜，先辨認棋子，再尋找目的地。');mRender()}
function mCurrent(){let g=M.h[M.h.length-1],pos=M.notes.length,moves=legal(g),step=openings[M.o].line[pos],target=step?moves.find(m=>key(m)===step.uci):null;return {g,pos,moves,step,target}}
function mRender(){let {g,pos,moves,step,target}=mCurrent(),o=openings[M.o],done=!step,high={};if(M.notes.length){let last=M.notes[M.notes.length-1];high[index(last.uci.slice(2,4))]='last'}if(M.a>=0)high[M.a]='sel';if(M.wrong>=0)high[M.wrong]='wrong';if(M.hint&&target){if(M.a<0)high[target[0]]='hint';high[target[1]]='hint'}if(checked(g))high[g.b.indexOf(g.t===1?'K':'k')]='checked';$('m-turn').textContent=done?'本局練習完成':g.t===1?'白方走棋':'黑方走棋';$('m-target').textContent=done?'完成！':moveLabel(g,target);$('m-hint').textContent=M.hint&&step?step.desc:'';$('m-name').textContent=o.name;$('m-desc').textContent=o.desc;stats('m-stats',[['進度',pos+'/'+o.line.length],['獨立首答',percent(M.notes.filter(n=>n.clean).length,pos)],['錯誤次數',M.attemptMiss]]);progress('m-progress',pos,o.line.length);renderBoard('m-board',{state:g,axes:$('m-axes').checked,labels:$('m-labels').checked,disabled:done||!!M.pending,highlight:high,targets:$('m-targets').checked?moves.filter(m=>m[0]===M.a).map(m=>m[1]):[],click:mClick});$('m-back').disabled=!pos;$('m-help').disabled=done||!!M.pending;$('m-demo').disabled=done||!!M.pending;$('m-help').textContent=M.hint?'隱藏提示':'中文提示';$('promotion').hidden=!M.pending;$('promotion').replaceChildren();if(M.pending){for(let m of M.pending){let b=el('button','btn',names[m[2].toUpperCase()]);b.onclick=()=>mPlay(m);$('promotion').append(b)}let b=el('button','btn','取消');b.onclick=()=>{M.pending=null;mRender()};$('promotion').append(b)}let log=$('m-moves');log.replaceChildren();for(let i=0;i<M.notes.length;i+=2){log.append(el('span','number',Math.floor(i/2)+1+'.'));for(let n of [M.notes[i],M.notes[i+1]])log.append(el('span',n&&!n.clean?'assisted':'',(n && n.san)||''))}log.scrollTop=log.scrollHeight}
function mFail(i,msg){M.attemptMiss++;M.dirty=true;M.wrong=i;M.pending=null;feedback('m-feedback',msg,'bad');mRender()}
function mClick(i){let {g,moves,step}=mCurrent();if(!step||M.pending)return;if(side(g.b[i])===g.t){M.a=M.a===i?-1:i;M.wrong=-1;mRender();return}if(M.a<0){feedback('m-feedback','請先選擇輪到走棋的一方的棋子。');return}let choices=moves.filter(m=>m[0]===M.a&&m[1]===i);if(choices.length>1){M.pending=choices;mRender()}else if(choices.length===1)mPlay(choices[0]);else mFail(i,'這一步不合法。請重新確認棋子與目的地。')}
function mPlay(m,assisted=false){let {g,moves,step}=mCurrent();if(!step)return;let found=moves.find(x=>key(x)===key(m));if(!found)return mFail(m[1],'不合法的走法。');if(key(found)!==step.uci)return mFail(found[1],'你走的是 '+san(g,found)+'，與指定棋譜 '+step.san+' 不同。棋子沒有移動，再試一次。');let clean=!assisted&&!M.dirty&&!M.hinted;M.notes.push({...step,clean});M.h.push(apply(g,found));M.a=-1;M.pending=null;M.wrong=-1;M.dirty=false;M.hinted=false;M.hint=false;let done=M.notes.length===openings[M.o].line.length;feedback('m-feedback',(assisted?'已示範：':'正確！')+step.desc+(done?' 本局完成，獨立首答正確率 '+percent(M.notes.filter(n=>n.clean).length,M.notes.length)+'。':''),'good');mRender()}
$('m-back').onclick=()=>{if(M.notes.length){M.notes.pop();M.h.pop();M.a=-1;M.pending=null;M.wrong=-1;M.dirty=true;M.hinted=false;M.hint=false;feedback('m-feedback','已回到上一步。重新操作不計為首答正確。');mRender()}};
$('m-help').onclick=()=>{M.hint=!M.hint;if(M.hint)M.hinted=true;mRender()};$('m-demo').onclick=()=>{let {target}=mCurrent();if(target)mPlay(target,true)};$('m-restart').onclick=()=>mNew(M.o);$('m-load').onclick=()=>mNew(+$('m-select').value);$('m-random').onclick=randomOpening;['m-labels','m-axes','m-targets'].forEach(id=>$(id).onchange=mRender);
// 走法教學：獨立棋局共用原本的合法走棋引擎。
const movementTopics=[
 {name:'國王 King（K）',piece:'K',at:'d4',fen:'4r2k/8/8/8/2pK4/8/8/8 w - - 0 1',rule:'國王向任意方向走一格，可吃敵方棋子，但不能走到敵方控制的格子，也不能讓自己被將軍。',note:'試試吃 c4 的黑兵；e 行受黑車控制，不能走到 e3、e4、e5。'},
 {name:'皇后 Queen（Q）',piece:'Q',at:'d4',fen:'7k/8/3p1p2/8/2PQ4/8/8/K7 w - - 0 1',rule:'皇后沿直線、橫線或斜線移動任意格數，不能越過任何棋子。可吃路線上第一個敵方棋子。',note:'白兵 c4 阻擋左方，黑兵 d6 與 f6 可吃，但不能越過。'},
 {name:'城堡 Rook（R）',piece:'R',at:'d4',fen:'7k/8/3p4/8/2PR4/8/8/K7 w - - 0 1',rule:'城堡沿直線或橫線移動任意格數，不能跳過棋子。',note:'黑兵 d6 可以吃，白兵 c4 不能吃，也不能穿過。'},
 {name:'主教 Bishop（B）',piece:'B',at:'d4',fen:'7k/8/1p3p2/8/3B4/2P5/8/K7 w - - 0 1',rule:'主教只能沿斜線移動任意格數，永遠停留在相同顏色的格子，不能跳過棋子。',note:'比較 b6、f6 的黑兵與 c3 白兵如何影響斜線。'},
 {name:'騎士 Knight（N）',piece:'N',at:'d4',fen:'7k/8/2p1P3/3P4/2PNP3/3P4/8/K7 w - - 0 1',rule:'騎士以 L 字形走棋：沿一方向兩格，再垂直一格。可以跳過棋子，但目的地不能有己方棋子。',note:'周圍被白兵包圍仍然可以跳出；c6 可吃，e6 被白兵占據。'},
 {name:'士兵 Pawn（無前綴）',piece:'P',at:'e2',fen:'7k/8/8/8/8/3p1p2/4P3/K7 w - - 0 1',rule:'白兵朝第 8 排、黑兵朝第 1 排前進。通常直走一格，初始位置可走兩格；前方必須沒有阻礙。吃棋則向前斜走一格。',note:'e3、e4 都能前進；d3、f3 的黑兵可以吃。不能直走吃棋，也不能斜走到空格。'},
 {name:'特殊規則｜王車易位',piece:'K',at:'e1',fen:'r3k2r/ppp2ppp/8/8/8/8/PPP2PPP/R3K2R w KQkq - 0 1',rule:'國王與參與易位的城堡從未移動、中間無棋子、國王目前未被將軍，且經過與抵達的格子不受攻擊，才可易位。',note:'將白王移到 g1 或 c1，觀察城堡自動移動。'},
 {name:'特殊規則｜士兵升變',piece:'P',at:'a7',fen:'7k/P7/8/8/8/8/8/7K w - - 0 1',rule:'士兵到達對面底線必須升變成皇后、城堡、主教或騎士。',note:'走到 a8，選擇升變棋子。即使已有皇后，仍可升變成皇后。'},
 {name:'特殊規則｜吃過路兵',piece:'P',at:'e5',fen:'4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2',rule:'對方士兵從初始位置前進兩格，與己方士兵並排時，可在緊接著的一步斜走到它越過的格子並吃掉它；不能延後使用。',note:'黑兵剛從 d7 到 d5，白兵可走 e5→d6，並移除 d5 黑兵。'}
];
function fromFen(fen){let f=fen.split(' '),b=Array(128).fill('.');f[0].split('/').forEach((r,y)=>{let x=0;for(let p of r){if(/[1-8]/.test(p))x+=+p;else b[y*16+x++]=p}if(x!==8)throw Error('Invalid FEN rank')});return {b,t:f[1]==='w'?1:-1,c:(f[2].includes('K')?1:0)|(f[2].includes('Q')?2:0)|(f[2].includes('k')?4:0)|(f[2].includes('q')?8:0),ep:f[3]==='-'?-1:index(f[3]),half:+f[4],full:+f[5]}}
const lessonStates=movementTopics.map(l=>{let s=fromFen(l.fen);if(s.b[index(l.at)]!==l.piece||checked(s,-s.t)||!legal(s).some(m=>m[0]===index(l.at)))throw Error('Invalid movement lesson '+l.name);return s});
$('l-select').replaceChildren(...movementTopics.map((l,i)=>{let o=el('option','',l.name);o.value=i;return o}));
for(let k of pieceTypes){let o=el('option','',names[k]);o.value=k;$('l-filter').append(o)}
let L;
function lTeach(){let i=+$('l-select').value;L={mode:'teach',i,s:lessonStates[i],at:index(movementTopics[i].at),moved:false,pending:null,wrong:-1};feedback('l-feedback','選擇合法目的地，觀察棋子移動。開啟提示可看到綠點或綠圈。');lRender()}
function randomMovement(k,color){
 for(let attempt=0;attempt<3000;attempt++){
  let b=Array(128).fill('.'),t=color,at=all64[rand(64)];if(k==='P'&&((at>>4)===0||(at>>4)===7||(at>>4)===(t===1?1:6)))continue;
  b[at]=t===1?k:k.toLowerCase();let avail=shuffle(all64.filter(i=>i!==at));let ownK=k==='K'?at:avail.pop(),enemyK=avail.pop();if(k!=='K')b[ownK]=t===1?'K':'k';b[enemyK]=t===1?'k':'K';
  let obstacles=2+rand(5);for(let n=0;n<obstacles;n++){let i=avail.pop();if(i===undefined)break;if(b[i]!=='.'||(i>>4)===0||(i>>4)===7)continue;b[i]=rand(2)===0?'P':'p'}
  let s={b,t,c:0,ep:-1,half:0,full:1};if(checked(s,1)||checked(s,-1))continue;
  let targets=[...new Set(legal(s).filter(m=>m[0]===at).map(m=>m[1]))];if(!targets.length)continue;
  return {s,at,k,targets};
 }
 throw Error('無法生成走法題目，請重試。');
}
function lNew(){$('l-hint').textContent='顯示解答';let count=+$('l-count').value,filter=$('l-filter').value,color=$('l-color').value,ks=[];while(ks.length<count)ks.push(...shuffle(filter==='all'?pieceTypes:[filter]));let questions=ks.slice(0,count).map(k=>randomMovement(k,color==='random'?(rand(2)?1:-1):color==='w'?1:-1));L={mode:'quiz',questions,pos:0,found:[],miss:0,first:0,dirty:false,reveal:false,wrong:-1,finished:false};feedback('l-feedback','點選所有合法目的地。答錯可以繼續，找齊後按下一題。');lRender()}
function lRender(){let quiz=L.mode==='quiz';$('l-board').classList.toggle('drag-quiz',quiz);$('l-drag-guide').hidden=!quiz;let q=quiz?L.questions[Math.min(L.pos,L.questions.length-1)]:null,topic=quiz?null:movementTopics[L.i],s=quiz?q.s:L.s,at=quiz?q.at:L.at;let moves=quiz?[]:legal(s).filter(m=>m[0]===at),targets=quiz?q.targets:[...new Set(moves.map(m=>m[1]))],high={};high[at]='sel';if(L.wrong>=0)high[L.wrong]='wrong';if(quiz)L.found.forEach(i=>high[i]='found');
 let complete=quiz&&L.found.length===targets.length;
 $('l-teach').className='btn'+(!quiz?' primary':'');$('l-quiz').className='btn'+(quiz?' primary':'');$('l-teach-settings').hidden=quiz;$('l-quiz-settings').hidden=!quiz;$('l-mode').textContent=quiz?'隨機走法測驗':'互動教學';$('l-title').textContent=quiz?(L.finished?'本輪完成！':(s.t===1?'白方':'黑方')+names[q.k]+' · '+sq(at)):topic.name;$('l-prompt').textContent=quiz?'找出黃色棋子的所有合法目的地':L.moved?'示範完成，可重置再試。':'點選目的地，實際移動指定棋子';
 $('l-reset').hidden=quiz;$('l-hint').hidden=!quiz;$('l-next').hidden=!quiz;$('l-hint').disabled=!!(quiz&&(complete||L.finished));$('l-next').disabled=!!(quiz&&(!complete||L.finished));$('l-next').textContent=quiz&&L.pos===L.questions.length-1?'完成本輪':'下一題';
 if(!quiz){$('l-rule').textContent=topic.rule;$('l-note').textContent=topic.note}else{stats('l-stats',[['進度',(L.finished?L.questions.length:L.pos+(complete?1:0))+'/'+L.questions.length],['首答全對',percent(L.first,L.finished?L.questions.length:L.pos+(complete?1:0))],['錯誤點擊',L.miss]]);progress('l-progress',L.pos+(complete&&!L.finished?1:0),L.questions.length);$('l-remaining').textContent=L.finished?'本輪已完成。':'已找出 '+L.found.length+' / '+targets.length+' 個合法目的地。'}
 renderBoard('l-board',{state:s,axes:$('l-axes').checked,labels:$('l-labels').checked,disabled:quiz?L.finished||complete:L.moved||!!L.pending,highlight:high,drag:quiz,targets:quiz?(L.reveal?targets.filter(i=>!L.found.includes(i)):[]):(!$('l-targets').checked||L.moved?[]:targets),click:lClick});
 if(typeof updateLessonMaterial==='function')updateLessonMaterial(s,quiz,at);
 let box=$('l-promotion');box.hidden=quiz||!L.pending;box.replaceChildren();if(!quiz&&L.pending){for(let m of L.pending){let b=el('button','btn',names[m[2].toUpperCase()]);b.onclick=()=>lApply(m);box.append(b)}let b=el('button','btn','取消');b.onclick=()=>{L.pending=null;lRender()};box.append(b)}
}
function lApply(m){let old=L.s;L.s=apply(old,m);L.at=m[1];L.moved=true;L.pending=null;L.wrong=-1;feedback('l-feedback',moveLabel(old,m)+'：'+describe(old,m)+' 可重置後試其他合法走法。','good');lRender()}
function lClick(i){if(L.mode==='teach'){if(L.moved||L.pending)return;let opts=legal(L.s).filter(m=>m[0]===L.at&&m[1]===i);if(opts.length>1){L.pending=opts;lRender()}else if(opts.length===1)lApply(opts[0]);else if(i!==L.at){L.wrong=i;feedback('l-feedback','這個目的地不合法，檢查移動方向、障礙物及國王安全。','bad');lRender()}return}
 let q=L.questions[L.pos];if(L.finished||L.found.length===q.targets.length||i===q.at||L.found.includes(i))return;
 if(q.targets.includes(i)){L.found.push(i);L.wrong=-1;if(L.found.length===q.targets.length){if(!L.dirty)L.first++;feedback('l-feedback','找齊所有合法目的地！'+(L.dirty?'本題曾使用提示或答錯。':'本題首答全對。'),'good')}else feedback('l-feedback','正確！還有其他合法目的地。','good')}
 else{L.miss++;L.dirty=true;L.wrong=i;feedback('l-feedback',sq(i)+' 不是合法目的地，再試一次。','bad')}lRender();
}
$('l-teach').onclick=lTeach;$('l-quiz').onclick=()=>{if(L.mode!=='quiz')lNew()};$('l-select').onchange=lTeach;$('l-reset').onclick=lTeach;$('l-new').onclick=lNew;['l-count','l-filter','l-color'].forEach(id=>$(id).onchange=lNew);['l-axes','l-labels','l-targets'].forEach(id=>$(id).onchange=lRender);
$('l-hint').onclick=()=>{if(L.mode==='quiz'){L.dirty=true;L.reveal=!L.reveal;$('l-hint').textContent=L.reveal?'隱藏解答':'顯示解答';lRender()}};
$('l-next').onclick=()=>{if(L.mode!=='quiz'||L.finished||L.found.length!==L.questions[L.pos].targets.length)return;if(L.pos===L.questions.length-1){L.finished=true;L.pos++;feedback('l-feedback','本輪完成！首答全對率 '+percent(L.first,L.questions.length)+'。','good')}else{L.pos++;L.found=[];L.dirty=false;L.reveal=false;L.wrong=-1;feedback('l-feedback','下一題：請找出所有合法目的地。')} $('l-hint').textContent='顯示解答';lRender()};


// Pointer Events: the board root remains mounted while square children are redrawn.
// Capture the pointer on the root; use coordinates (not event.target) to hit-test.
// Each square is scored at most once per stroke, including fast movements.
(function(){
 const board=$('l-board');let stroke=null;
 function visit(x,y){if(!stroke||L!==stroke.round||L.mode!=='quiz'||L.pos!==stroke.pos||L.finished)return;
  const r=board.getBoundingClientRect(),left=r.left+board.clientLeft,top=r.top+board.clientTop,w=board.clientWidth,h=board.clientHeight;
  if(x<left||y<top||x>=left+w||y>=top+h)return;
  const col=Math.floor((x-left)*8/w),row=Math.floor((y-top)*8/h),i=row*16+col;
  if(stroke.seen.has(i))return;stroke.seen.add(i);lClick(i);
 }
 function sample(e){const x=e.clientX,y=e.clientY;if(!stroke)return;const dx=x-stroke.x,dy=y-stroke.y,step=Math.max(3,Math.min(board.clientWidth,board.clientHeight)/32),n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/step));
  for(let a=1;a<=n;a++)visit(stroke.x+dx*a/n,stroke.y+dy*a/n);stroke.x=x;stroke.y=y;
 }
 function stop(e){if(!stroke||e.pointerId!==stroke.id)return;stroke=null;}
 board.addEventListener('pointerdown',e=>{if(L.mode!=='quiz'||L.finished||stroke||!e.isPrimary||e.button!==0)return; e.preventDefault();stroke={id:e.pointerId,round:L,pos:L.pos,x:e.clientX,y:e.clientY,seen:new Set()};try{board.setPointerCapture(e.pointerId)}catch(err){}visit(e.clientX,e.clientY);});
 board.addEventListener('pointermove',e=>{if(!stroke||e.pointerId!==stroke.id)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){stop(e);return;}e.preventDefault();const points=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[];for(const point of points)sample(point);sample(e);});
 board.addEventListener('pointerup',e=>{if(stroke&&e.pointerId===stroke.id){sample(e);stop(e);}});
 board.addEventListener('pointercancel',stop);board.addEventListener('lostpointercapture',stop);
 window.addEventListener('blur',()=>{stroke=null});
 board.addEventListener('contextmenu',e=>{if(L.mode==='quiz')e.preventDefault()});
})();
// SAN reference and independent randomized interpretation exercises.
const english={K:'King',Q:'Queen',R:'Rook',B:'Bishop',N:'Knight',P:'Pawn'};
$('n-pieces').replaceChildren(...pieceTypes.map(k=>{const row=el('div','symbol-row');row.append(el('span','piece white',glyph[k]),el('span','',names[k]+' '+english[k]),el('b','notation',k==='P'?'無前綴':k));return row}));
const notationQuestions=[
 ['Nf3','騎士走到 f3','主教走到 f3','騎士從 f3 出發','騎士吃 f3'],
 ['Bc4','主教走到 c4','城堡走到 c4','主教吃 c4','士兵走到 c4'],
 ['Qh5','皇后走到 h5','國王走到 h5','皇后吃 h5','皇后從 h5 出發'],
 ['Rxe8+','城堡吃 e8 並將軍','城堡走到 e8 並將死','皇后吃 e8 並將軍','城堡走到 e8，沒有吃棋'],
 ['exd5','e 行士兵吃 d5','d 行士兵吃 e5','士兵從 e5 直走 d5','皇后吃 d5'],
 ['Qxf7#','皇后吃 f7 並將死','皇后吃 f7 並將軍但未將死','皇后走到 f7，沒有吃棋','騎士吃 f7 並將死'],
 ['O-O','王翼易位','后翼易位','士兵升變','雙重將軍'],
 ['O-O-O','后翼易位','王翼易位','三次重複','士兵升變'],
 ['a8=Q','士兵走到 a8 升變為皇后','皇后走到 a8','士兵吃 a8 升變為皇后','士兵走到 a8 升變為騎士'],
 ['Nbd7','b 行的騎士走到 d7','騎士走到 b7','主教走到 d7','騎士吃掉 d7'],
 ['R1e2','第 1 列的城堡走到 e2','e 行的城堡走到第 1 列','第一回合城堡吃 e2','城堡走到 e2 並將軍'],
 ['1... e5','第 1 回合黑方士兵走到 e5','第 1 回合白方士兵走到 e5','第 5 回合黑方士兵走到 e1','黑方皇后走到 e5'],
 ['gxh8=N+','g 行士兵吃 h8，升變騎士並將軍','騎士吃 h8 並將軍','g 行士兵走到 h8，升變皇后','g 行士兵吃 h8，升變騎士並將死'],
 ['Kxe5','國王吃 e5','騎士吃 e5','國王走到 e5，沒有吃棋','國王吃 e5 並將軍']
];let NQ;
function nNew(){NQ={questions:shuffle(notationQuestions).slice(0,12).map(q=>({q,options:shuffle(q.slice(1))})),pos:0,score:0,answer:null};nRender()}
function nRender(){const item=NQ.questions[NQ.pos],done=!item;$('n-progress').textContent=done?'本輪完成｜'+NQ.score+'/12 正確':`第 ${NQ.pos+1}/12 題｜已答對 ${NQ.score} 題`;$('n-target').textContent=done?'完成':item.q[0];$('n-next').disabled=done||NQ.answer===null;$('n-next').textContent=NQ.pos===11?'完成本輪':'下一題';$('n-options').replaceChildren();if(done){feedback('n-feedback','本輪正確率 '+percent(NQ.score,12)+'。','good');return}for(const option of item.options){const b=el('button','btn',option);b.disabled=NQ.answer!==null;if(NQ.answer!==null){if(option===item.q[1])b.classList.add('answer-good');else if(option===NQ.answer)b.classList.add('answer-bad')}b.onclick=()=>{NQ.answer=option;if(option===item.q[1])NQ.score++;nRender()};$('n-options').append(b)}feedback('n-feedback',NQ.answer===null?'請選擇正確的中文解讀。':(NQ.answer===item.q[1]?'答對！':'正確解讀：')+item.q[1],NQ.answer===null?'':NQ.answer===item.q[1]?'good':'bad')}
$('n-next').onclick=()=>{if(NQ.answer!==null){NQ.pos++;NQ.answer=null;nRender()}};$('n-reset').onclick=nNew;nNew();

cNew();pNew();randomOpening();lTeach();
if ($('c-board').children.length!==64 || $('p-choices').children.length!==6 || $('m-board').children.length!==64 || $('l-board').children.length!==64) throw Error('訓練介面初始化不完整');
// New study.js completes initialization.
