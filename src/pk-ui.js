'use strict';
const PK=(()=>{
 const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
 const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const glyphs={
   back:'M20 12H4m7-7-7 7 7 7', down:'m6 9 6 6 6-6',right:'m9 5 7 7-7 7',
   book:'M12 5Q7 2 2 5v14q5-3 10 0 5-3 10 0V5q-5-3-10 0v14',
   bank:'M4 4v16M8 4v16M12 5v15m3-15 5 15',
   edit:'M4 20l1-5L17 3l4 4L9 19ZM15 5l4 4M13 20h8',
   download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
   upload:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
   expand:'M3 9V4h6m6 0h6v5M3 15v5h6m6 0h6v-5',
   shrink:'M9 4v5H3m18 0h-6V4M3 15h6v5m6 0v-5h6',
   list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
   time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
   shuffle:'M4 7h16l-4-4m4 14H4l4 4',
   close:'M6 6l12 12M6 18 18 6',ok:'M4 12l5 5L20 6',plus:'M4 12h16M12 4v16',
   trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
   paste:'M8 6H5v15h14V6h-3M8 3h8v5H8zm1 10h6m-6 4h4',
   check:'M17 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM8 12l3 3 5-6',
   jet:'M2 10 22 2l-8 20-4-8-8-4Zm8 4L22 2',
   help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9a3 3 0 1 1 3 3v1m0 3v.5',
   pause:'M8 5v14m8-14v14',play:'m6 4 14 8-14 8Z',
   skip:'M5 5l10 7-10 7ZM19 5v14',reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7',
   flag:'M5 21V4q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
   bolt:'M13 2 4 14h7l-1 8L20 9h-7Z',
   keys:'M2 5h20v14H2zM6 9h1m3 0h1m3 0h1m3 0h.5M6 12h1m3 0h1m3 0h1m3 0h.5M8 15h8',
   medal:'M7 3h10v7a5 5 0 0 1-10 0zM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 3v5m-4 1h8',
   copy:'M8 8h12v13H8zM4 16H3V3h12v1'
 };
 const icon=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${glyphs[k]}" ${['play','bolt'].includes(k)?'fill="currentColor"':''}/></svg>`;
 const btn=(act,ico,label,cl='ghost')=>`<button class="${cl}" data-do="${act}">${ico?icon(ico):''}${label?'<span>'+label+'</span>':''}</button>`;
 const iconBtn=(act,ico,label)=>`<button class="icon-btn" data-do="${act}" title="${e(label)}" aria-label="${e(label)}">${icon(ico)}</button>`;
 const keys=['ASZX','KLNM'],gradeName=n=>'一二三四五六七八九'[n-1]+'年级';
 const embedded=window.self!==window.top;
 const preset=JSON.parse($('#lesson-data').textContent);
 const offline=preset!==null;
 const query=new URLSearchParams(location.hash.slice(1)||location.search);
 const source=offline?'':(query.get('book')||'').slice(0,60);
 const getStore=key=>{try{return JSON.parse(localStorage.getItem('pk-v1:'+key)||'null')}catch{return null}};
 const setStore=(key,val)=>{try{localStorage.setItem('pk-v1:'+key,JSON.stringify(val))}catch{}};
 const banks=()=>[...(preset?[preset.bank]:[]),...WordBank.all(),...WordBank.samples];
 const saved=offline?{}:getStore('setup')||{},grade=Number(query.get('grade'));
 const bank=banks().find(b=>b.id===saved.bank&&(!grade||b.grade===grade))||preset?.bank||WordBank.samples.find(b=>b.grade===(grade||5))||WordBank.samples[0];
 const settings=Object.assign({count:8,seconds:12,direction:'en',names:['蓝队','橙队']},preset?.settings||saved.settings);
 const directions={en:'英译中',zh:'中译英',mixed:'中英交替'};
 const stage=$('#stage'),panel=$('#panel'),top=$('#top');
 const actions={},out=name=>actions[name]?.(),seed=()=>Math.floor(Math.random()*4294967295);
 const s={bank,settings,seed:preset?.seed??seed(),edits:preset?.edits||[],screen:'home',grade,layout:'base'};
 const teamColor=i=>(s.reversed?1-i:i)===0?'blue':'orange';
 const saveSetup=()=>{if(!offline)setStore('setup',{bank:s.bank.id,settings:s.settings})};
 const label=b=>b.id===preset?.bank.id?'课件词库':b.id.startsWith('sample-')?'原创示范':'我的词库';
 const clone=obj=>JSON.parse(JSON.stringify(obj));
 let cleanHTML='',toastTimer;
 function toast(t){
   let el=$('#notice');
   if(panel.open)panel.append(el);else document.body.append(el);
   el.textContent=t;el.classList.add('show');
   clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600);
 }
 function modal(name,title,body,kind='',footer=''){
   const wasOpen=panel.open;
   if(panel.contains($('#notice')))document.body.append($('#notice'));
   panel.dataset.view=name;panel.className=kind;
   panel.innerHTML=`<div class="panel-top"><h2 id="modal-title">${e(title)}</h2>${iconBtn('dismiss','close','关闭')}</div><div class="panel-body">${body}</div>${footer?'<div class="panel-foot">'+footer+'</div>':''}`;
   if(!wasOpen)panel.showModal();
   panel.scrollTop=0;$('.panel-body').scrollTop=0;
 }
 function close(){
   if(panel.contains($('#notice')))document.body.append($('#notice'));
   panel.close();panel.innerHTML='';panel.dataset.view='';
 }
 function dismiss(){
    const b=actions['close-'+panel.dataset.view];
    if(b)b();else close();
 }
 function fullscreen(){
   if(!document.fullscreenEnabled){toast('当前浏览器不支持全屏，可使用投影或横屏模式');return}
   (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('可使用浏览器的全屏模式'));
 }
 function download(name,blob){
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name.replace(/[\\/:*?"<>|]+/g,'-');
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
 }
 function exportHTML(){
   const data={bank:{name:s.bank.name,id:'embedded',grade:s.bank.grade,words:s.bank.words.map(({en,zh,hint})=>({en,zh,hint}))},settings:s.settings,seed:s.seed,edits:s.edits};
   const serialized=JSON.stringify(data).replace(/[<>&\u2028\u2029]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
   const html=cleanHTML.replace(/(<script id="lesson-data" type="application\/json">)[^<]*/,(_,a)=>a+serialized)
     .replace(/<title>[^<]*<\/title>/,()=>'<title>'+e(s.bank.name)+' · 单词飞行赛</title>');
   download('单词飞行赛 - '+s.bank.name+'.html',new Blob([html],{type:'text/html;charset=utf-8'}));
   toast('课件已导出，可直接在另一台电脑上打开');
 }
 function prepare(opts={}){
   const cfg={words:s.bank.words,...s.settings,seed:s.seed,...opts};
   const game=new PKGame(cfg);
   if(!opts.targets)for(const [r,i,w] of s.edits)game.setDistractor(r,0,i,w);
   return game;
 }
 function changed(reset=true){
    if(reset){s.seed=seed();s.edits=[]}
    saveSetup();home();
 }
 function exit(){
   if(embedded)parent.postMessage('flight:exit','*');
   else if(!offline)location.href='index.html';
 }
 function nav(tools){
   top.innerHTML=`<div class="origin">${offline?'<div class="pk-mark">'+icon('jet')+'课堂 PK</div>':btn('exit','back',source?'返回课本':'返回书架','return')+'<i></i><b>课堂 PK</b>'}${source?'<span class="from-book">'+e(source)+'</span>':''}</div><div class="top-tools">${tools}${iconBtn('fullscreen',document.fullscreenElement?'shrink':'expand','切换全屏')}</div>`;
 }
 // Folded wings use independent gradient facets, with a continuous leading edge.
 function plane(team,id){
    if(s.reversed)team=1-team;
    const colors=team?['fff8d6','ffd068','ff942b','ec5519','b22c19','ffedc3']:['f4fdff','8ddfff','2c96ff','1554d7','0b2c8e','bdf4ff'];
    const grad=(n,a,b,axis)=>`<linearGradient id="${id}${n}" ${axis||'x1="0" y1="0" x2="1" y2="1"'}><stop stop-color="#${colors[a]}"/><stop offset="1" stop-color="#${colors[b]}"/></linearGradient>`;
    return `<svg class="plane" viewBox="0 0 344 184" aria-hidden="true"><defs>${grad('a',0,1)}${grad('b',2,4)}${grad('c',0,2,'x2="0.2" y2="1"')}${grad('d',1,3)}${grad('e',3,4)}</defs>
    <path d="M5 44 338 13 98 89Z" fill="url(#${id}a)"/>
    <path d="m5 44 333-31L66 69Z" fill="#fff" opacity=".54"/>
    <path d="m98 89 240-76-207 153Z" fill="url(#${id}b)"/>
    <path d="m131 166 20-56L338 13Z" fill="url(#${id}e)"/>
    <path d="m131 166 20-56 28 18Z" fill="#${colors[4]}"/>
    <path d="m114 83 224-70-187 97-20 56Z" fill="url(#${id}d)"/>
    <path d="m125 96 213-83-187 97-20 56Z" fill="#${colors[3]}" opacity=".9"/>
    <path d="M151 110 338 13 208 165Z" fill="url(#${id}c)"/>
    <path d="M151 110 338 13 190 127Z" fill="#fff" opacity=".37"/>
    <path d="M151 110 338 13 208 165Z" stroke="#${colors[5]}" stroke-width="1.7" stroke-linejoin="round" fill="none"/>
    <path d="m98 89 240-76L5 44" fill="none" stroke="white" stroke-width="2"/>
    <path d="m195 153 13 12 130-152Z" fill="#${colors[2]}" opacity=".6"/></svg>`;
 }
 function trail(){
   return `<svg class="trail" viewBox="0 0 600 240" fill="none" aria-hidden="true"><path d="M2 237Q228 237 586 42" stroke="currentColor" opacity=".37" stroke-width="9"/><path d="M1 215Q333 182 591 29" stroke="white" stroke-width="3" stroke-dasharray="9 13" opacity=".84"/><path d="M7 208Q236 199 539 37M98 231Q321 228 587 67" stroke="currentColor" stroke-width="2"/><path d="m346 142 22-10m-99 52 37-11m122-93 49-18" stroke="white" stroke-width="4" stroke-linecap="round"/></svg>`;
 }
 function pilot(i){
    return `<section class="pilot ${teamColor(i)}"><div class="flightpath">${trail()}${plane(i,'hero'+i)}</div>
     <button class="team-name" data-do="names" aria-label="修改${e(s.settings.names[i])}队名"><i>P${i+1}</i><b>${e(s.settings.names[i])}</b>${icon('edit')}</button>
     <div class="keycaps">${[...keys[i]].map(letter=>'<kbd data-key="'+letter+'">'+letter+'</kbd>').join('')}</div></section>`;
 }
 const setting=(act,ico,title,val)=>`<button class="setting" data-do="${act}">${icon(ico)}<span><small>${title}</small><strong>${e(val)}</strong></span>${icon('down')}</button>`;
 function home(){
   s.screen='home';document.body.dataset.scene='home';
   document.title='单词飞行赛 · '+s.bank.name;
   nav(btn('library','book','我的词库','bare')+btn('export','download','导出课件','bare')+iconBtn('help','help','游戏说明'));
   const {count,seconds,direction}=s.settings;
   stage.innerHTML=`<div class="landing">
    <div class="title-block"><h1><i></i>单词飞行赛<i></i></h1><p>双人同屏 · 单词对决</p></div>
    <div class="pilots">${pilot(0)}<div class="vs" aria-label="对阵"><svg viewBox="0 0 90 156" aria-hidden="true"><path fill="#ffdb7d" d="m82 0-72 87h32L9 156l71-89H50z"/></svg><b>VS</b></div>${pilot(1)}</div>
    <div class="launchpad">
      <div class="ribbon">
       ${setting('library','book',gradeName(s.bank.grade)+' · '+(label(s.bank)==='原创示范'?'示范词库':'对战词库'),s.bank.name)}
       ${setting('direction','shuffle','出题方式',directions[direction])}
       ${setting('count','list','每局题量',Math.min(count,s.bank.words.length)+' 题')}
       ${setting('seconds','time','每题限时',seconds?seconds+' 秒':'不限时')}
       ${btn('start','play','开始对战','sun')}
      </div>
      <div class="quick">${btn('edit','edit','编辑词库','link')}<i></i>${btn('preview','check','预览题目','link')}<i></i>${btn('test','keys','试按键位','link')}</div>
    </div>
   </div>`;
 }
 function modes(type){
   const map={count:['每局题量',[4,6,8,10,12,16,20,30,50,s.bank.words.length].filter((n,i,list)=>n<=s.bank.words.length&&list.indexOf(n)===i),n=>n+' 题'],
    seconds:['每题限时',[0,5,8,10,12,15,20,30,60],n=>n?n+' 秒':'不限时'],direction:['出题方式',Object.keys(directions),n=>directions[n]]};
   const [title,choices,show]=map[type];
   const selected=type==='count'?Math.min(s.settings.count,s.bank.words.length):s.settings[type];
   modal('modes',title,`<div class="picker">${choices.map(x=>`<button data-do="pick" data-keyname="${type}" data-val="${x}" aria-pressed="${selected===x}">${show(x)}${selected===x?icon('ok'):''}</button>`).join('')}</div>`+(type==='count'?`<p class="hint">本组有 ${s.bank.words.length} 个词。每题抽取 3 个其他词作干扰项。</p>`:'')+(type==='direction'?'<p class="hint">两队同时作答，选项分别打乱。中英交替从英译中开始。</p>':''),'small');
 }
 function names(){
   modal('names','设置队名',`<div class="fields">${s.settings.names.map((n,i)=>`<label>${i?'右侧 · 橙队':'左侧 · 蓝队'}<input id="team${i}" maxlength="8" value="${e(n)}" autocomplete="off"></label>`).join('')}</div><p class="hint">每队最多 8 个字符，投影时建议使用简短队名。</p>`,'small',btn('saveNames','ok','保存队名','accent'));
   $('#team0').select();
 }
 function test(){
   modal('test','试按键位',`<p class="hint">两队可以同时点按或按键。每边四个键都亮起后就准备好了。</p><div class="key-test">${keys.map((group,t)=>`<div><h3>${e(s.settings.names[t])}</h3><div>${[...group].map(k=>'<button data-try="'+k+'">'+k+'</button>').join('')}</div></div>`).join('')}</div><p class="hint" id="tried" role="status">已测试 0 / 8</p>`,'small',btn('dismiss','','完成','accent'));
 }
 function testKey(key){
    const b=panel.querySelector('[data-try="'+key+'"]');if(!b)return;
    b.classList.add('checked');
    const n=all('[data-try].checked').length;$('#tried').textContent=n===8?'全部正常，可以开始对战':'已测试 '+n+' / 8';
 }
 function help(){
   modal('help','怎么玩',`<ol class="guide"><li><b>备课</b>　可用原创示范词表，也可打开「我的词库」新建或粘贴表格。预览时可更换干扰项。</li><li><b>两人同屏</b>　各选一项，答对加 1 分。蓝队用 A、S、Z、X，橙队用 K、L、N、M。触控屏可以两人同时点，只有鼠标时可轮流点。</li><li><b>统一揭晓</b>　双方作答或倒计时结束后显示答案。按空格继续，按 P 暂停。跳题会撤销本题得分，优先抽取备用题。</li><li><b>复习</b>　结束后可以只练错词、交换左右或平局加赛。老师导出的 HTML 课件能在另一台电脑离线使用。</li></ol>`,'small',btn('dismiss','','知道了','accent'));
 }
 Object.assign(actions,{dismiss,home,exit,fullscreen,names,test,help,export:exportHTML,
  pick:b=>{const {keyname:k,val}=b.dataset,v=k==='direction'?val:Number(val);
    const diff=k!=='seconds'&&s.settings[k]!==v;s.settings[k]=v;close();changed(diff)},
  saveNames:()=>{let names=[0,1].map(i=>$('#team'+i).value.trim());if(names.some(n=>!n)||names[0]===names[1])return toast('请填写两个不同的队名');s.settings.names=names;close();changed(false)}
 });
 for(const key of ['seconds','count','direction'])actions[key]=()=>modes(key);
 function launch(){
    cleanHTML='<!doctype html>\n'+document.documentElement.outerHTML;
    document.addEventListener('click',evt=>{
       const b=evt.target.closest('[data-do]');if(!b||b.disabled)return;
       actions[b.dataset.do]?.(b,evt);
    });
    document.addEventListener('pointerdown',evt=>{const b=evt.target.closest('[data-try]');if(b)testKey(b.dataset.try)});
    panel.addEventListener('cancel',evt=>{evt.preventDefault();dismiss()});
    panel.addEventListener('click',evt=>{
      const rect=panel.getBoundingClientRect();
      if(evt.target===panel&&(evt.clientX<rect.left||evt.clientX>rect.right||evt.clientY<rect.top||evt.clientY>rect.bottom))dismiss();
    });
    document.addEventListener('fullscreenchange',()=>{const f=$('[data-do="fullscreen"]');if(f)f.innerHTML=icon(document.fullscreenElement?'shrink':'expand')});
    document.addEventListener('keydown',evt=>{
       if(evt.ctrlKey||evt.altKey||evt.metaKey||evt.isComposing)return;
       const key=evt.code.replace('Key','');
       if(panel.open){
          if(panel.dataset.view==='test'&&keys.join('').includes(key)&&key.length===1){evt.preventDefault();testKey(key)}
          if(panel.dataset.view==='names'&&evt.key==='Enter')out('saveNames');
          return;
       }
       if(s.screen==='home'&&keys.join('').includes(key)&&key.length===1) $('[data-key="'+key+'"]')?.classList.add('lit');
       if(evt.repeat)return;
       if(s.screen==='home'&&evt.code==='Space'&&!evt.target.matches('button')){evt.preventDefault();out('start')}
    });
    document.addEventListener('keyup',evt=>{if(/^Key[A-Z]$/.test(evt.code))$('[data-key="'+evt.code[3]+'"]')?.classList.remove('lit')});
    home();
 }
 return {$,all,e,icon,btn,iconBtn,keys,gradeName,embedded,offline,source,banks,s,directions,stage,panel,nav,actions,teamColor,label,clone,toast,modal,close,dismiss,download,prepare,changed,home,plane,launch,exit,seed,saveSetup};
})();
