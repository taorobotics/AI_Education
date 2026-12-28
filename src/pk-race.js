/* Both players share a clock. Committing a choice never paints it before reveal. */
(()=>{
 const {$,all,e,icon,iconBtn,btn,teamColor,keys,stage,s,actions,panel,nav,modal,close,toast,plane,home,prepare}=PK;
 let game,raf,launchTimer,rematch=[],counting=false,roundID=0;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const team=i=>e(s.settings.names[s.reversed?1-i:i]);
 const controlTitle=(text,v)=>`<span class="key-tip"><kbd>${v}</kbd> ${text}</span>`;
 function stop(){cancelAnimationFrame(raf);clearTimeout(launchTimer);counting=false}
 function toLobby(){stop();game=null;s.reversed=false;close();home()}
 function raceNav(){
   nav(btn('pause','pause','暂停','bare')+btn('skip','skip','跳题','bare')+btn('end','flag','结束','bare'));
 }
 function start(targets){
   stop();close();
   game=prepare(targets?{count:targets.length,targets}:{});rematch=targets?[...targets]:[];
   s.screen='countdown';document.body.dataset.scene='countdown';
   nav(btn('lobby','close','取消开赛','bare'));
   stage.innerHTML=`<div class="countdown"><p>${e(s.bank.name)}　·　${game.state().total} 题</p>
   <div class="prestart"><div class="blue">${plane(0,'preA')}<b>${team(0)}</b></div><b id="count-num" aria-live="polite"></b><div class="orange">${plane(1,'preB')}<b>${team(1)}</b></div></div>${btn('begin','play','现在开始','ghost')}</div>`;
   let n=3;
   const next=()=>{
     if(n===0){begin();return}
     $('#count-num').innerHTML='<span>'+n--+'</span>';
     launchTimer=setTimeout(next,750);
   };
   counting=true;next();
 }
 function begin(){
   if(!counting)return;
   stop();game.start();showRace();
 }
 function track(st){
   return `<div class="race-head"><div class="counter"><span>第 <b>${st.round}</b> / ${st.total} 题</span><small>${PK.directions[st.question.direction]}</small></div>
   <div class="paths">${[0,1].map(t=>{
      const percent=100*st.scores[t]/st.total;
      const stops=Math.min(st.total,20);
      return `<div class="track ${teamColor(t)}" style="--progress:${percent}%"><div class="route"></div>
        ${Array.from({length:stops+1},(_,i)=>`<i style="left:${100*i/stops}%"></i>`).join('')}
        <div class="flier">${plane(t,'track'+t)}</div></div>`;
   }).join('')}<div class="finish-line"></div></div>
   <div class="clock"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/><circle id="ring" cx="40" cy="40" r="35" pathLength="100" stroke-dasharray="100"/></svg><strong id="seconds"></strong></div></div>`;
 }
 function player(st,t){
   const q=st.question;
   return `<section aria-label="${team(t)}答题区" class="player ${teamColor(t)}">
     <div class="player-head"><div><i>P${t+1}</i><b>${team(t)}</b></div><div class="score"><small>得分</small><strong>${st.scores[t]}</strong></div></div>
     <div class="prompt"><h2>${e(q.prompt)}</h2></div>
     <div class="pad"><div class="picks">${q.options[t].map((v,k)=>`<button class="answer" data-side="${t}" data-choice="${k}" aria-keyshortcuts="${keys[t][k]}"><kbd>${keys[t][k]}</kbd><span>${e(v)}</span><em></em></button>`).join('')}</div>
     <div class="locked" hidden>${icon('ok')}<b>已作答</b><span>等待对方提交</span></div></div>
   </section>`;
 }
 function fitWords(){
   if(!$('.player'))return;
   // Measure only at question entry or a viewport change. Long answers shrink together.
   for(const query of ['.prompt h2','.answer span']){
     const els=all(query);els.forEach(b=>b.style.removeProperty('font-size'));
     const height=query.includes('prompt')?'.prompt':'.answer';
     let size=parseFloat(getComputedStyle(els[0]).fontSize);
     while(size>12&&els.some(el=>el.scrollHeight>el.closest(height).clientHeight-10||el.scrollWidth>el.clientWidth+1)){
       size=Math.max(12,size-2);els.forEach(el=>el.style.fontSize=size+'px');
     }
   }
 }
 addEventListener('resize',()=>{if(s.screen==='race')requestAnimationFrame(fitWords)});
 function clock(ms){
   const el=$('#seconds');if(!el)return;
   const time=ms===null?'∞':Math.ceil(ms/1000).toString();
   if(el.textContent!==time)el.textContent=time;
   $('.clock').classList.toggle('urgent',ms!==null&&ms<=3000);
   $('#ring').style.strokeDashoffset=ms===null?'0':(100-100*ms/(s.settings.seconds*1000)).toFixed(2);
 }
 function timer(){
   cancelAnimationFrame(raf);
   if(game?.state().remaining==null)return;
   let prev=0;
   const frame=now=>{
     if(s.screen!=='race'||!game||game.state().phase!=='asking')return;
     if(now-prev>45){
       prev=now;
       if(game.tick()){reveal();return}
       clock(game.state().remaining);
     }
     raf=requestAnimationFrame(frame);
   };
   raf=requestAnimationFrame(frame);
 }
 function showRace(){
   const st=game.state();roundID++;
   if(st.phase==='finished'){results();return}
   s.screen='race';document.body.dataset.scene='race';raceNav();
   stage.innerHTML=`<div class="race">${track(st)}<div class="players">${player(st,0)}${player(st,1)}</div>
     <div class="race-bottom" aria-live="polite"><span class="rule">两队各选一项　·　答对得 1 分</span>${controlTitle('暂停','P')}</div></div>`;
   clock(st.remaining);fitWords();
   const id=roundID;document.fonts.ready.then(()=>{if(id===roundID)fitWords()});
   if(st.phase==='asking')timer();
   if(st.phase==='paused')pausePanel();
 }
 function lock(t){
   const box=all('.player')[t];if(!box)return;
   box.querySelector('.picks').hidden=true;
   box.querySelector('.locked').hidden=false;
 }
 function choose(t,k){
   if(!game||s.screen!=='race'||panel.open||game.state().phase!=='asking')return;
   const chosen=game.choose(t,k);
   if(game.state().phase==='reveal')reveal();else if(chosen)lock(t);
 }
 function spark(box){
   if(reduce.matches)return;
   const bits=document.createElement('div');bits.className='bits';bits.setAttribute('aria-hidden','true');box.append(bits);
   for(let i=0;i<14;i++){
     const bit=document.createElement('i');bits.append(bit);
     const angle=i*2.4,d=28+(i*17)%60;
     bit.animate([{opacity:1,transform:'translate(0,0)'},{opacity:0,transform:`translate(${Math.cos(angle)*d}px,${Math.sin(angle)*d+22}px) rotate(${i*75}deg)`}],{duration:520+(i%4)*65,easing:'cubic-bezier(.23,1,.32,1)'});
   }
   setTimeout(()=>bits.remove(),800);
 }
 function reveal(){
   cancelAnimationFrame(raf);
   const st=game.state(),q=st.question,last=st.history.at(-1);
   if(!last||st.phase!=='reveal')return;
   clock(st.remaining);
   document.body.dataset.scene='reveal';$('[data-do="pause"]').disabled=true;
   all('.player').forEach((box,t)=>{
      box.querySelector('.picks').hidden=false;
      box.querySelector('.locked').hidden=true;
      const score=box.querySelector('.score');
      score.querySelector('strong').textContent=st.scores[t];
      const picked=st.picks[t];
      const result=picked===null?'未作答':last.ok[t]?'+1':'未答对';
      score.querySelector('small').textContent=result;
      if(last.ok[t]){
         score.classList.add('plus');spark(score);
         all('.track')[t].style.setProperty('--progress',100*st.scores[t]/st.total+'%');
      }
      box.querySelectorAll('.answer').forEach((b,k)=>{
        b.disabled=true;
        if(k===q.correct[t]){b.classList.add('good');b.querySelector('em').innerHTML=icon('ok')}
        else if(k===picked){b.classList.add('bad');b.querySelector('em').innerHTML=icon('close')}
      });
   });
   $('.race-bottom').innerHTML=`<div class="meaning"><b>${e(q.word.en)}　${e(q.word.zh)}</b>${q.word.hint?'<span>'+e(q.word.hint)+'</span>':''}</div><div class="advance">${controlTitle('继续','空格')}${btn('next','right',st.round===st.total?'查看结果':'下一题','sun compact')}</div>`;
   fitWords();
 }
 function pausePanel(){
   modal('pause','比赛已暂停',`<p>第 ${game.state().round} 题　·　双方已提交的选择会保留。</p><p class="hint">按 P 或点击下方按钮继续。</p>`,'small',btn('end','','结束比赛','outline')+btn('resume','play','继续比赛','accent'));
 }
 function pause(){
   if(s.screen!=='race'||!game||panel.open||game.state().phase!=='asking')return;
   if(game.pause()){cancelAnimationFrame(raf);clock(game.state().remaining);pausePanel()}else if(game.state().phase==='reveal')reveal();
 }
 function resume(){
   close();if(game?.state().phase==='paused'){game.resume();timer()}
 }
 function confirmEnd(exit=false){
    if(s.screen==='home'){PK.exit();return}
    if(s.screen==='finished'||counting){toLobby();if(exit)PK.exit();return}
    if(game.state().phase==='asking'){
      if(!game.pause())reveal();
      cancelAnimationFrame(raf);
    }
    const again=game.state().phase==='paused';
    const msg=exit?'退出后本局成绩不保留。':game.state().history.length?'只统计已揭晓的题目。':'本局还没有已揭晓的题目，将返回准备页。';
    modal('confirmEnd',exit?'退出本局？':'提前结束？','<p>'+msg+'</p>','small',
      btn('keepPlaying','','继续本局','outline')+btn('finishNow','flag',exit?'退出':'结束比赛','accent'));
    actions.keepPlaying=()=>{if(again)resume();else close()};
    actions.finishNow=()=>{close();if(exit){toLobby();PK.exit();return}game.finish();results()};
 }
 function results(){
    stop();close();
    const st=game.state();
    if(!st.history.length){toLobby();toast('本局没有已揭晓的题目');return}
    const missed=game.review(),[left,right]=st.scores,tie=left===right,win=left>right?0:1;
    s.screen='finished';document.body.dataset.scene='finished';
    nav(btn('lobby','back','回到准备页','bare'));
    const score=i=>`<div class="final-team ${teamColor(i)}">${plane(i,'final'+i)}<div><b>${team(i)}</b><strong>${st.scores[i]}</strong></div></div>`;
    const errors=missed.map(({question:q,ok})=>`<div class="miss"><div><b>${e(q.word.en)}</b><span>${e(q.word.zh)}</span><small>${e(q.word.hint)}</small></div><em>${!ok.some(Boolean)?'两队':team(ok[0]?1:0)}需复习</em></div>`).join('');
    stage.innerHTML=`<div class="final">
     <div class="medallion">${icon('medal')}</div>
     <h1>${tie?'两队并列':team(win)+'获胜'}</h1>
     <p>${e(s.bank.name)}　·　共完成 ${st.history.length} 题</p>
     <div class="final-scores">${score(0)}<i>∶</i>${score(1)}</div>
     <div class="rematch">${tie?btn('overtime','bolt','加赛一题','ghost'):''}${btn('swap','shuffle','换边再赛','ghost')}${btn('again','reset','再来一局','sun compact')}</div>
     <div class="review"><div class="review-top"><h2>错词复习 <small>${missed.length} 个词</small></h2>${missed.length?btn('practice','play','只练错词','ghost'):''}</div>${errors||'<p class="perfect">两队全部答对了！</p>'}</div>
    </div>`;
    scrollTo(0,0);spark($('.medallion'));
 }
 Object.assign(actions,{
   start:()=>start(),begin,lobby:toLobby,
   pause,resume,'close-pause':resume,
   skip:()=>{if(game?.skip()){close();showRace()}},
   next:()=>{if(game?.next())showRace()},
   end:()=>confirmEnd(false),
   'close-confirmEnd':()=>actions.keepPlaying(),
   exit:()=>confirmEnd(true),
   again:()=>start(rematch.length?rematch:undefined),
   swap:()=>{s.reversed=!s.reversed;start(rematch.length?rematch:undefined)},
   overtime:()=>{if(game?.tiebreak())showRace()},
   practice:()=>{const targets=game.missed();if(targets.length)start(targets)}
 });
 // Touch generates a compatibility click on some displays. Only use it for keyboard activation.
 const answer=evt=>{
   const btn=evt.target.closest('.answer');
   if(!btn||btn.disabled)return;
   if(evt.type==='pointerdown'&&evt.button!==0)return;
   if(evt.type==='click'&&evt.detail!==0)return;
   evt.preventDefault();choose(+btn.dataset.side,+btn.dataset.choice);
 };
 stage.addEventListener('pointerdown',answer);
 stage.addEventListener('click',answer);
 document.addEventListener('keydown',evt=>{
   if(evt.ctrlKey||evt.metaKey||evt.altKey||evt.isComposing||evt.defaultPrevented)return;
   const code=evt.code;
   if(panel.open){
     if(panel.dataset.view==='pause'&&code==='KeyP'&&!evt.repeat){evt.preventDefault();resume()}
     return;
   }
   if(counting&&code==='Escape'){evt.preventDefault();toLobby();return}
   if(s.screen!=='race')return;
   if(code==='Space'||code==='KeyP'||code==='Escape'||/^Key[ASZXKLNM]$/.test(code))evt.preventDefault();
   if(evt.repeat)return;
   if(code==='Escape'||code==='KeyP'){pause();return}
   if(code==='Space'){actions.next();return}
   if(/^Key[ASZXKLNM]$/.test(code)){
     const letter=code.slice(3);
     const t=keys[0].includes(letter)?0:1;choose(t,keys[t].indexOf(letter));
   }
 });
 function suspend(){
   if(counting){toLobby();return}
   pause();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
 window.addEventListener('blur',suspend);
})();
