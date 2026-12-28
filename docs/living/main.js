(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const each=(s,fn)=>document.querySelectorAll(s).forEach(fn);
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  const put=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value};
  const papers={
    math:{
      unit:'初中数学',theme:'图形与几何',title:'三角形的内角和',
      lead:'把三角形拉高，再压扁。三个内角的大小都可能改变，它们的和也会变吗？',
      variantTitle:'换一个三角形',figureTitle:'三个角能拼成平角吗？',figureNo:'图 1　内角的拼合（角度为近似值）',
      leftNo:'01',rightNo:'02',from:'原图',to:'拼合',other:'下一页　光的折射 →',
      options:['锐角','直角','钝角'],answers:['变大','不变','变小'],correct:1,
      question:'换成钝角三角形，内角和会怎样？',
      hint:'再想想，把两个底角移到顶点 A 试试。',proof:'过 A 作 DE ∥ BC。两组内错角分别相等，∠DAB = ∠B，∠CAE = ∠C。三个角正好组成一个平角。',
      draw:[{x:243,y:92},{x:140,y:120},{x:314,y:237}],
      play:'拼一拼',duration:2500
    },
    light:{
      unit:'初中物理',theme:'光现象',title:'光的折射',
      lead:'一束光从空气斜射入水中，方向会发生改变。转动光源，看看水中的光线往哪边偏。',
      variantTitle:'让光从空气射入',figureTitle:'转动光源，观察光路',figureNo:'图 2　光的折射（略去反射光）',
      leftNo:'03',rightNo:'04',from:'入射',to:'透射',other:'← 上一页　三角形的内角和',
      options:['空气','水','玻璃'],answers:['偏向法线','远离法线','方向不变'],correct:0,
      question:'光从空气斜射入玻璃时，会怎样偏折？',
      hint:'换成玻璃，比较入射角和折射角。两个角都从法线量起。',proof:'斜射入水或普通玻璃时，折射光线偏向法线。垂直入射时方向不变。这里忽略了界面上的反射光。',
      draw:[{medium:'air'},{medium:'water'},{medium:'glass'}],
      play:'发射光束',duration:1700
    }
  };
  let key='math',playing=false,raf=0,morph=0,lastSave='',flip=null,noticeTimer=0;
  const solved={math:null,light:null};
  const media=matchMedia('(prefers-reduced-motion:reduce)');
  let calm=media.matches;
  const scene={
    math:window.createTriangle($('math'),changed),
    light:window.createLight($('light'),changed)
  };
  // Some mobile browsers only honor touch-action on the outer SVG.
  // Leave scrolling enabled everywhere except the actual drag handles.
  each('#math .node, #light [data-k=lamp]', node=>{
    node.addEventListener('touchstart',e=>{
      if(e.touches.length===1 && e.cancelable)e.preventDefault();
    },{passive:false});
  });
  const traces={math:null,light:null};
  const svgNS='http://www.w3.org/2000/svg';
  function traceLayer() {
    const saved=traces[key], svg=$(key);
    svg.querySelector('.memory')?.remove();
    $('pin').setAttribute('aria-pressed',String(!!saved));
    put('pinLabel',saved?'取消':'留影');
    $('pin').title=saved?'移除留影':'保留此时的图，与下一次比较';
    if(!saved)return;
    const group=document.createElementNS(svgNS,'g');
    group.setAttribute('class','memory');
    group.setAttribute('pointer-events','none');
    group.setAttribute('aria-hidden','true');
    const draw=(d,color)=>{
      const line=document.createElementNS(svgNS,'path');
      for(const [k,v] of Object.entries({d,fill:'none',stroke:color,'stroke-width':3.3,'stroke-linecap':'round','stroke-dasharray':'4 7'}))line.setAttribute(k,v);
      group.append(line);
    };
    if(key==='math'){
      draw('M140 321 L'+saved.x+' '+saved.y+' L420 321','#7662b0');
      svg.insertBefore(group,svg.querySelector('[data-part="handle"]'));
    }else{
      const a=saved.angle*Math.PI/180,r=saved.refracted*Math.PI/180;
      draw('M280 192l'+(-130*Math.sin(a))+' '+(-130*Math.cos(a)),'#984269');
      draw('M280 192l'+(178*Math.sin(r))+' '+(178*Math.cos(r)),scene.light.getState().medium==='water'?'#ffcaec':'#a03267');
      svg.append(group);
    }
  }
  function pin(){
    stop();
    if(!traces[key]&&key==='light')scene.light.setProgress(1);
    traces[key]=traces[key]?null:scene[key].getState();
    traceLayer();sync();remember();
  }
  const presetArt=(index)=>{
    const above=['M12 39 34 6 67 39Z','M14 39 14 7 65 39Z','M3 39 31 19 74 39Z'];
    const shape=key==='math'?
      '<path d="'+above[index]+'" fill="#ccdefd" stroke="#345fa8" stroke-width="1.8" stroke-linejoin="round"/>'+
      ['<path d="M18 30L26 39H12Z" fill="#709df3"/>','<path d="M14 31h8v8" fill="none" stroke="#3769c3"/>','<path d="M23 25Q31 36 41 24L31 19Z" fill="#f69d73"/>'][index]:
      ['<path d="M8 32q7-10 15-6c-1-16 23-20 27-5q13-3 17 11Z" fill="#deefff" stroke="#6194c0" stroke-width="2"/><path d="M17 37h39" stroke="#92b5d2" stroke-width="2"/>',
       '<path d="M37 4C34 13 22 21 22 29a15 14 0 1 0 30 0C52 21 41 13 37 4Z" stroke="#187d9c" fill="#74d5e7" stroke-width="1.7"/><path d="M27 27q-2 6 4 9" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/>',
       '<path d="M12 12 28 5H63L50 12Z" fill="#d4f3f4"/><path d="M12 12V41H50V12Z" fill="#abe2f5"/><path d="M50 41l13-7V5l-13 7Z" fill="#82bad9"/><path d="M12 12l16-7h35v29l-13 7H12V12h38l13-7M50 12v29" fill="none" stroke="#307b9b" stroke-width="1.5"/><path d="M17 34l14-17m-8 19 16-19" stroke="white" stroke-width="2"/>'][index];
    return '<svg viewBox="0 0 76 48" aria-hidden="true">'+shape+'</svg>';
  };
  const stateUrl=()=>{
    const data=scene[key].getState(),params=new URLSearchParams({lesson:key});
    if(key==='math'){
      params.set('x',Math.round(data.x));params.set('y',Math.round(data.y));
    }else{
      params.set('angle',data.angle);params.set('medium',data.medium);
    }
    params.set('step',Math.round(scene[key].getProgress()*1000));
    const old=traces[key];
    if(old)params.set('trace',key==='math'?[Math.round(old.x),Math.round(old.y)].join(','):[old.angle,old.medium].join(','));
    return location.href.split('#')[0]+'#'+params;
  };
  function remember(){
    const url=stateUrl();
    if(url!==lastSave){
      try{history.replaceState(null,'',url);lastSave=url}catch{}
    }
  }
  function readHash(){
    const params=new URLSearchParams(location.hash.slice(1));
    const n=(k,v)=>params.has(k)&&/^-?\d{1,6}$/.test(params.get(k))?Number(params.get(k)):v;
    key=params.get('lesson')==='light'?'light':'math';
    const geo=scene[key];
    geo.reset();
    if(key==='math')geo.setState({x:n('x',243),y:n('y',92)});
    else geo.setState({angle:n('angle',45),medium:params.get('medium')||'water'});
    geo.setProgress(clamp(n('step',key==='math'?0:1000),0,1000)/1000);
    const trace=params.get('trace')||'';
    traces[key]=null;
    if((key==='math'&&/^\d{1,3},\d{1,3}$/.test(trace))||
       (key==='light'&&/^\d{1,2},(air|water|glass)$/.test(trace))){
      const [x,y]=trace.split(','),data=geo.getState();
      geo.setState(key==='math'?{x:+x,y:+y}:{angle:+x,medium:y});
      traces[key]=geo.getState();
      geo.setState(data);
    }
    solved[key]=null;
    lastSave='';
    paint();
  }
  function quiz(){
    const cfg=papers[key],n=solved[key],ok=n===cfg.correct;
    put('questionTitle',ok?'为什么？':n===null?'先猜一猜':'再试试看');
    $('again').hidden=n===null;
    put('questionText',ok?cfg.proof:n===null?cfg.question:cfg.hint);
    $('choices').replaceChildren();
    if(!ok)cfg.answers.forEach((answer,i)=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=answer;
      if(i===n)button.classList.add('wrong');
      button.onclick=()=>{
        solved[key]=i;
        quiz();sync();
        if(i!==cfg.correct)$('choices').children[i].focus({preventScroll:true});
        else if(key==='math'&&scene.math.getProgress()!==1&&!playing)play();
      };
      $('choices').append(button);
    });
  }
  function badge(color,name,text){
    return '<div style="color:'+color+'"><small>'+name+'</small><strong>'+text+'</strong></div>';
  }
  const decimal=v=>Number(v.toFixed(1))+'°';
  // 整数角为分摊舍入误差后的近似值，证明不依赖读数。
  function roundedAngles(angles){
    const nearRight=angles.some(a=>Math.abs(a-90)>.000001&&Math.abs(a-90)<1);
    const scale=nearRight?10:1;
    const out=angles.map(x=>Math.floor(x*scale)),rank=[0,1,2].sort((a,b)=>(angles[b]*scale-out[b])-(angles[a]*scale-out[a]));
    let left=180*scale-out.reduce((a,b)=>a+b);
    for(let i=0;i<left;i++)out[rank[i]]++;
    return out.map((n,i)=>n===90*scale&&Math.abs(angles[i]-90)>.000001?'≈90':String(n/scale));
  }
  let lastLedger='';
  function sync(){
    const drawing=scene[key],p=drawing.getProgress(),data=drawing.getState(),cfg=papers[key];
    const done=p>=1;
    $('timeline').value=Math.round(p*1000);
    $('timeline').style.setProperty('--progress',p*100+'%');
    $('timeline').setAttribute('aria-valuetext',Math.round(p*100)+'%');
    $('playGlyph').setAttribute('href',playing?'#pause':done?'#refresh':'#play');
    put('verb',calm?(done?'回原图':'看结果'):playing?'暂停':done?'再演示':p>0?'继续':cfg.play);
    let current,ledger,statement;
    if(key==='math'){
      const a=data.angles,max=Math.max(...a);
      current=Math.abs(max-90)<1e-6?1:max<90?0:2;
      const [b,a1,c]=roundedAngles(a);
      put('status',cfg.options[current]+'三角形'+(Math.abs(max-90)<.1&&current!==1?'（接近直角）':''));
      ledger=badge('#2359b4','∠B',b+'°')+'+'+badge('#b24c24','∠A',a1+'°')+'+'+badge('#007b6d','∠C',c+'°')+'='+badge('#152c4c','内角和',done||solved.math===1?'180°':'?');
      statement=done?'∠B 和 ∠C 转到顶点 A，三个角刚好拼成平角。现在拖动 A，看看拼合处会不会出现缺口。':
        p>.32?'两份角标分别绕 AB、AC 的中点旋转半圈。转动只改变位置和方向，角的大小不变。':
        p>0?'先过顶点 A 画一条与 BC 平行的直线 DE。':'拖动 A 点改变形状，再点“拼一拼”。也可以拖动进度条，慢慢看两个角怎样转过去。';
    }else{
      current=['air','water','glass'].indexOf(data.medium);
      put('status','入射角 '+data.angle+'°');
      const visible=done;
      ledger=badge('#a35016','入射角',data.angle+'°')+'→'+badge('#087884','折射角',visible?decimal(data.refracted):'…')+badge('#2e568a','偏折量',visible?decimal(data.angle-data.refracted):'…');
      statement=!visible?'拖动进度条看光的路径。这里将光路分段画出，播放速度不代表真实光速。':
        data.angle===0?'沿法线垂直入射，光的传播方向不变。再把光源移到左边试试。':
        current===0?'上下都是空气，光沿原来的方向传播。保持入射角不变，换成水或玻璃。':
        '从空气斜射入'+cfg.options[current]+'，折射角比入射角小。保持光源不动，换一种介质再比较。';
    }
    if(lastLedger!==ledger){$('readout').innerHTML=ledger;lastLedger=ledger}
    const old=traces[key];
    if(old&&key==='math')statement='紫色虚线是留影。原来的 ∠A 约为 '+decimal(old.angles[1])+'，现在约为 '+decimal(data.angles[1])+'。拖动 A 比较两次结果。';
    if(old&&key==='light'){
      const material={water:'水',glass:'玻璃',air:'空气'}[old.medium];
      statement='虚线保留了上一次的光路（'+material+'，入射角 '+old.angle+'°，折射角 '+decimal(old.refracted)+'）。换介质，比较折射光线。';
    }
    put('explanation',statement);
    each('.sets button',(btn,i)=>btn.setAttribute('aria-pressed',String(i===current)));
  }
  function paint(){
    const cfg=papers[key];
    for(const id of ['unit','theme','title','lead','variantTitle','figureTitle','figureNo','leftNo','rightNo','from','to','other'])put(id,cfg[id]);
    for(const k of Object.keys(scene))$(k).toggleAttribute('hidden',key!==k);
    document.title=cfg.title+'｜九年义务教育·书架';
    document.body.dataset.book=key;
    each('nav button',btn=>btn.setAttribute('aria-pressed',String(btn.dataset.topic===key)));
    $('presets').replaceChildren();
    cfg.options.forEach((name,i)=>{
      const button=document.createElement('button');
      button.innerHTML=presetArt(i)+name;
      button.onclick=e=>choose(i,e.detail>0);
      $('presets').append(button);
    });
    traceLayer();quiz();sync();
  }
  function stop(){
    playing=false;
    cancelAnimationFrame(raf);cancelAnimationFrame(morph);
  }
  function changed(){
    stop();sync();
  }
  function choose(i,animate){
    stop();
    const next=papers[key].draw[i],drawing=scene[key];
    if(key==='light'||calm||!animate){
      drawing.setState(next);
      if(key==='light')drawing.setProgress(1);
      traceLayer();sync();remember();return;
    }
    const from=drawing.getState(),start=performance.now();
    function move(now){
      const t=clamp((now-start)/320,0,1),f=1-(1-t)**3;
      drawing.setState({x:from.x+(next.x-from.x)*f,y:from.y+(next.y-from.y)*f});
      sync();
      if(t<1)morph=requestAnimationFrame(move);else remember();
    }
    morph=requestAnimationFrame(move);
  }
  function play(){
    if(playing){stop();sync();remember();return}
    stop();
    const drawing=scene[key],p=drawing.getProgress();
    if(calm){drawing.setProgress(p===1?0:1);sync();remember();return}
    const phase=p===1?0:p,started=performance.now(),duration=papers[key].duration;
    playing=true;
    function tick(now){
      if(!playing)return;
      const amount=clamp(phase+(now-started)/duration,0,1);
      drawing.setProgress(amount);
      if(amount<1)raf=requestAnimationFrame(tick);
      else {playing=false;remember()}
      sync();
    }
    tick(started);
  }
  function turn(next,animate){
    if(next===key)return;
    stop();flip?.remove();
    if(animate&&!calm&&window.innerWidth>920&&document.body.animate&&!document.body.classList.contains('focus')){
      const cover=document.createElement('div'),forward=key==='math';
      flip=cover;
      cover.className='flip';
      cover.innerHTML=document.querySelector('.signature svg').outerHTML;
      if(!forward){cover.style.left='0';cover.style.transformOrigin='100% 50%'}
      $('desk').append(cover);
      const a=cover.animate([{transform:'rotateY(0deg)',opacity:1},{transform:'rotateY('+(forward?-145:145)+'deg)',opacity:1,offset:.84},{transform:'rotateY('+(forward?-179:179)+'deg)',opacity:0}],{duration:530,easing:'cubic-bezier(.77,0,.175,1)'});
      a.onfinish=()=>cover.remove();
    }
    key=next;paint();remember();
  }
  function focus(){
    const el=document.querySelector('.figure');
    const before=el.getBoundingClientRect();
    const on=document.body.classList.toggle('focus');
    $('focusGlyph').setAttribute('href',on?'#shrink':'#zoom');
    const title=on?'返回书页':'放大插图';
    $('focus').title=title;$('focus').setAttribute('aria-label',title);
    if(window.scrollY>30)window.scrollTo({top:0,behavior:'instant'});
    const after=el.getBoundingClientRect();
    if(el.animate&&!calm&&innerWidth>920)el.animate([{transformOrigin:'0 0',transform:'translate('+(before.left-after.left)+'px,'+(before.top-after.top)+'px) scale('+before.width/after.width+')'},{transformOrigin:'0 0',transform:'none'}],{duration:360,easing:'cubic-bezier(.23,1,.32,1)'});
  }
  function motion(value){
    calm=value||media.matches;
    document.body.classList.toggle('still',calm);
    $('reduce').setAttribute('aria-pressed',String(calm));
    $('reduce').disabled=media.matches;
    put('motionText',media.matches?'已跟随系统减弱动效':'减少动态效果');
    if(calm){stop();flip?.remove();sync()}
  }
  function notify(message){
    put('notice',message);$('notice').hidden=false;clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>$('notice').hidden=true,2400);
  }
  async function share(){
    stop();sync();remember();
    const address=stateUrl(),local=location.protocol==='file:';
    const value=local?address.slice(address.indexOf('#')):address;
    if(!local&&navigator.clipboard){
      try{await navigator.clipboard.writeText(value);notify('已复制链接，打开后可还原当前实验。');return}catch{}
    }
    put('shareText',local?'当前是离线版。将下方参数接在同一份读本的网址末尾，就能打开当前画面。':'复制下方地址，打开后可还原当前实验。');
    $('shareUrl').value=value;
    $('copyDialog').showModal();$('shareUrl').select();
  }
  $('timeline').oninput=e=>{stop();scene[key].setProgress(e.target.value/1000);sync()};
  $('timeline').onchange=remember;
  $('timeline').onpointerdown=()=>{stop();sync()};
  $('playBtn').onclick=play;
  $('pin').onclick=pin;
  $('reset').onclick=()=>{stop();scene[key].reset();solved[key]=null;traces[key]=null;traceLayer();quiz();sync();remember()};
  $('focus').onclick=focus;
  $('again').onclick=()=>{solved[key]=null;quiz();sync()};
  $('other').onclick=e=>{turn(key==='math'?'light':'math',e.detail>0);window.scrollTo(0,0)};
  each('nav button',button=>button.onclick=e=>turn(button.dataset.topic,e.detail>0));
  $('reduce').onclick=()=>motion(!calm);
  media.onchange=()=>motion(media.matches);
  $('share').onclick=share;
  document.addEventListener('keyup',e=>{if(e.key==='Escape'&&document.body.classList.contains('focus')&&!$('copyDialog').open)focus();if(e.key.startsWith('Arrow')||['Home','End'].includes(e.key))remember()});
  document.addEventListener('pointerup',e=>{if(e.target.closest('.scene'))remember()});
  window.addEventListener('hashchange',()=>{stop();readHash()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();sync();remember()}});
  readHash();motion(media.matches);
})();
