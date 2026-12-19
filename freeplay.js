// Chess Academy v1.6.0 — standalone local analysis board.
'use strict';
(()=>{
  let states=[start()], notes=[], cursor=0, selected=-1, pending=null, claimed=-1;
  const state=()=>states[cursor], history=()=>states.slice(0,cursor+1);
  const status=()=>situation(state(),history());
  const terminal=()=>claimed===cursor||status().over;
  function result(){
    if(claimed===cursor)return '1/2-1/2';
    const st=status();
    if(!st.over)return '*';
    return st.check&&!st.moves.length?(state().t===1?'0-1':'1-0'):'1/2-1/2';
  }
  function pgn(){
    const moves=notes.slice(0,cursor).map((n,i)=>(i%2?'':(Math.floor(i/2)+1)+'. ')+n.san);
    return '[Event "Chess Academy Free Play"]\n[Result "'+result()+'"]\n\n'+[...moves,result()].join(' ');
  }
  function jump(i){
    cursor=Math.max(0,Math.min(notes.length,i));selected=-1;pending=null;
    feedback('f-feedback','已移至第 '+cursor+' 個半回合。');render();
  }
  function play(m){
    if(terminal()||!legal(state()).some(x=>key(x)===key(m)))return;
    const s=state();
    states=states.slice(0,cursor+1);notes=notes.slice(0,cursor);
    if(claimed>=cursor)claimed=-1;
    notes.push({san:san(s,m),label:moveLabel(s,m),uci:key(m)});
    states.push(apply(s,m));cursor++;selected=-1;pending=null;
    feedback('f-feedback',moveLabel(s,m)+'｜'+describe(s,m),'good');render();
  }
  function click(i){
    if(pending)return;
    if(terminal()){feedback('f-feedback','棋局已結束。可悔棋、跳轉棋步或重新開局。');return;}
    const s=state();
    if(side(s.b[i])===s.t){selected=selected===i?-1:i;render();return;}
    const moves=status().moves.filter(m=>m[0]===selected&&m[1]===i);
    if(moves.length>1){pending=moves;render();}
    else if(moves.length===1)play(moves[0]);
    else feedback('f-feedback','不合法的走法。請選擇目前走棋方的棋子及合法目的地。','bad');
  }
  function render(){
    const s=state(),st=status(),over=terminal(),last=notes[cursor-1],high={};
    if(last){high[index(last.uci.slice(0,2))]='last';high[index(last.uci.slice(2,4))]='last';}
    if(selected>=0)high[selected]='sel';
    if(st.check)high[s.b.indexOf(s.t===1?'K':'k')]='checked';
    const text=claimed===cursor?'已申請和棋':st.text;
    $('f-turn').textContent=text;
    $('f-current').textContent=(last?last.label:'標準起始局面')+'｜'+cursor+' / '+notes.length+' 半回合';
    $('f-status').textContent=text+'；'+(over?'棋局結束。':'合法走法 '+st.moves.length+'。');
    materialPanel('f-material',s);
    $('f-undo').disabled=cursor===0;$('f-redo').disabled=cursor===notes.length;
    $('f-claim').hidden=over||!st.text.includes('可申請和棋');
    renderBoard('f-board',{state:s,axes:true,flip:$('f-flip').checked,labels:$('f-labels').checked,highlight:high,targets:!over&&$('f-targets').checked?st.moves.filter(m=>m[0]===selected).map(m=>m[1]):[],click});
    const promo=$('f-promotion');promo.hidden=!pending;promo.replaceChildren();
    if(pending){
      for(const m of pending){const b=el('button','btn',names[m[2].toUpperCase()]);b.onclick=()=>play(m);promo.append(b);}
      const b=el('button','btn','取消');b.onclick=()=>{pending=null;render();};promo.append(b);
    }
    const log=$('f-moves');log.replaceChildren(...[null,...notes].map((n,i)=>{
      const b=el('button','move-pill'+(i===cursor?' active':''),n?n.label:'起始');b.onclick=()=>jump(i);return b;
    }));
    const active=log.children[cursor];if(active&&log.clientHeight)log.scrollTop=Math.max(0,active.offsetTop-log.clientHeight/2);
    $('f-pgn').value=pgn();
  }
  $('f-undo').onclick=()=>jump(cursor-1);
  $('f-redo').onclick=()=>jump(cursor+1);
  $('f-reset').onclick=()=>{
    if(notes.length&&!window.confirm('確定重新開局？目前自由對弈的棋步將被清除。'))return;
    states=[start()];notes=[];cursor=0;claimed=-1;selected=-1;pending=null;
    feedback('f-feedback','已重新開局，白方先走。');render();
  };
  $('f-claim').onclick=()=>{
    if(!terminal()&&status().text.includes('可申請和棋')){
      // A claim ends this line at the current position, not any later redo line.
      states=states.slice(0,cursor+1);notes=notes.slice(0,cursor);claimed=cursor;selected=-1;pending=null;
      feedback('f-feedback','已申請和棋。','good');render();
    }
  };
  ['f-targets','f-labels','f-flip'].forEach(id=>$(id).onchange=render);
  $('f-flip-button').onclick=()=>{$('f-flip').checked=!$('f-flip').checked;render();};
  $('f-copy').onclick=async()=>{
    try{await navigator.clipboard.writeText($('f-pgn').value);feedback('f-feedback','已複製目前棋譜。','good');}
    catch(e){$('f-pgn').focus();$('f-pgn').select();feedback('f-feedback','瀏覽器未允許自動複製，已選取棋譜，請手動複製。');}
  };
  $('r-freeplay').onclick=()=>document.querySelector('[data-tab="freeplay"]').click();
  render();
})();
