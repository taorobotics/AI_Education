'use strict';
const reader=$('#reader'), motionOff=matchMedia('(prefers-reduced-motion:reduce)');
const isSingle=matchMedia('(max-width:840px)');
const modes={lesson:'互动书页',preview:'教材预览',pdf:'完整 PDF'};
let book,mode,pageNo=1,docPDF,pending,dispose,preview=[],lessons=[],double=true,scale=1,stamp=0,localFile=false,renderAbort,returnTo;
let positions={};
const spots=()=>window.SPOTS[book.id]||[];
const canFetch=b=>!!b.path&&b.subject!=='音乐';
const num=n=>('0'+n).slice(-2);
const sizeText=n=>(n/1048576).toFixed(1)+' MB';
const reduced=()=>motionOff.matches;
const delayCancel=()=>{dispose?.();dispose=null;renderAbort?.abort();stamp++};
function resetReader(){
 delayCancel();pending?.abort();pending=null;docPDF?.destroy();docPDF=null;localFile=false;
 reader.innerHTML='';book=null;mode='';returnTo=null;positions={};
}
function enterBook(id,target='lesson',n=1){
 if(!byID.has(id))return;
 stashY=window.scrollY;
 const origin=document.querySelector(`.book[data-open="${id}"] .cover`);
 const rect=origin?.getBoundingClientRect();
 if(!location.hash)history.replaceState(null,'',currentHash());
 history.pushState({shelf:true},'',`#read/${id}/${target}/${n}`);
 route();
 if(reduced())return;
 const surface=$('#folio');
 surface.animate([{opacity:.25,transform:'translateY(12px) scale(.978)'},{opacity:1,transform:'none'}],{duration:345,easing:'cubic-bezier(.18,.82,.23,1)'});
 if(!rect||rect.width<85||rect.top>innerHeight||rect.bottom<0||isSingle.matches||target!=='lesson')return;
 const bookFace=origin.cloneNode(true),dst=$('.copy').getBoundingClientRect();
 const dx=dst.right-rect.right,dy=dst.top+(dst.height-rect.height)/2-rect.top;
 Object.assign(bookFace.style,{position:'fixed',pointerEvents:'none',left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',zIndex:10,transformOrigin:'right center'});
 surface.parentNode.append(bookFace);
 bookFace.animate([{opacity:1,transform:'perspective(980px) rotateY(0deg)'},
  {opacity:.9,offset:.4,transform:`translate(${dx*.8}px,${dy*.8}px) perspective(980px) rotateY(34deg) scale(1.4)`},
  {opacity:0,transform:`translate(${dx}px,${dy}px) perspective(980px) rotateY(89deg) scale(1.7)`}
 ],{duration:395,easing:'cubic-bezier(.24,.62,.28,1)'}).onfinish=()=>bookFace.remove();
}
function route(){
 if(sheet.open)sheet.close();
 menu.hidePopover();
 const hash=location.hash.slice(1),[kind,id,target,n]=hash.split('/');
 resetReader();
 if(kind!=='read'||!byID.has(id)){showBooks(hash);return}
 book=byID.get(id);preview=previewFor(book);double=true;scale=1;
 const main=lessonFor(book);lessons=[{...main,key:'main'}];
 if(hasClassic(book))lessons.unshift(classic(book.subject==='物理'));
 if(book.term==='全一册'){
  const other=lessonFor({...book,term:'下册'});
  if(other.title!==main.title)lessons.push({...other,key:'other'});
 }
 $('#home').hidden=true;reader.hidden=false;document.body.classList.add('reading');window.scrollTo(0,0);
 document.title=bookTitle(book)+' · '+book.publisher+'｜'+BRAND;
 reader.innerHTML=`<header class="reading-top"><div class="reader-wrapper">
   <button class="exit" data-r="back">${icon('back')}<span>返回书架</span></button>
   <button class="book-name" data-r="details">${esc(bookTitle(book))}<small>${esc(book.publisher)}</small>${icon('info')}</button>
   <div class="r-actions">${book.subject==='英语'?'<button class="open-pk" data-pk>'+icon('jet')+'课堂 PK</button>':''}${saveBtn(book)}<button class="round" data-r="share" title="分享书页" aria-label="分享书页">${icon('link')}</button></div>
 </div></header>
 <main class="reader-wrapper">
   <div class="r-tabs">${Object.entries(modes).map(([k,v])=>`<button data-mode="${k}">${v}</button>`).join('')}</div>
   <div id="folio"></div>
   <div id="dock"></div>
 </main>
 <input type="file" accept="application/pdf,.pdf" id="local-pdf" hidden>
 <div class="reader-wrapper reference"><button data-r="details">${icon('info')}书目信息</button>${ext(book.url,sourceLabel(book))}</div>`;
 $('#local-pdf').onchange=e=>{const file=e.target.files[0];if(file)loadPDF(file,1);e.target.value=''};
 changeMode(Object.hasOwn(modes,target)?target:'lesson',Number(n)||1);
}
function backToShelf(){
 if(history.state?.shelf)history.back();
 else {history.replaceState(null,'',currentHash());route()}
}
function changeMode(to,n,dir){
 if(mode==='pdf'&&pending&&to!=='pdf'){pending.abort();pending=null}
 mode=to;scale=1;
 all('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.mode===to));
 display(n||positions[to]||1,dir);
}
function count(){return mode==='lesson'?lessons.length*2:mode==='preview'?preview.length:docPDF?.pages||0}
function canSpread(){return mode!=='lesson'&&double&&!isSingle.matches&&scale===1}
function step(){return canSpread()?2:1}
function display(n=1,dir=0,stay=false){
 delayCancel();const generation=stamp;
 const total=count(),folio=$('#folio'),dock=$('#dock');
 pageNo=Math.min(Math.max(1,Math.trunc(n)||1),Math.max(1,total||book.pages||1));
 positions[mode]=pageNo;
 const addr=`#read/${book.id}/${mode}/${pageNo}`;
 history.replaceState(history.state,'',addr);
 if(total&&!localOnly())track(book,mode,pageNo);
 if(!stay)window.scrollTo(0,0);
 folio.className=mode==='lesson'?'lesson-view':'facsimile';
 if(mode==='lesson')mountLesson(folio);
 else if(mode==='pdf'&&!docPDF)pdfStart(folio);
 else if(mode==='preview'&&!preview.length)noPreview(folio);
 else pages(folio,generation);
 if(!total){dock.innerHTML='';dock.hidden=true;return}
 dock.hidden=false;
 const last=pageNo+step()>total;
 let left=mode==='lesson'?'<button class="text-tool" data-r="contents">'+icon('list')+'<span>互动目录</span></button>':
  `<div class="page-tools"><button class="text-tool" data-r="spread">${icon('book')}<span>${double?'单页':'双页'}</span></button><button class="text-tool" aria-label="缩小" data-r="smaller" ${scale<=1?'disabled':''}>${icon('minus')}</button><button class="text-tool" aria-label="放大" data-r="bigger" ${scale>=2.5?'disabled':''}>${icon('plus')}</button></div>`;
 let right=mode==='lesson'?`<button class="text-tool" data-r="${returnTo?'original':'preview'}">${icon('book')}<span>${returnTo?'回到原页':'看教材'}</span></button>`:
   `<button data-r="lessons" class="text-tool">${icon('orbit')}<span>互动插图</span></button>`;
 dock.innerHTML=`${left}<div class="turns"><button class="turn" data-r="prev" aria-label="上一页" ${pageNo===1?'disabled':''}>${icon('left')}<span>上一页</span></button>
 <label><input inputmode="numeric" aria-label="跳到指定页" id="goto-page" value="${pageNo}" maxlength="5"> / ${total}</label>
 <button class="turn" data-r="next" aria-label="下一页" ${last?'disabled':''}><span>下一页</span>${icon('right')}</button></div>${right}`;
 const jump=$('#goto-page');jump.onfocus=()=>jump.select();
 jump.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();jump.blur()}};
 jump.onchange=()=>{const i=Number(jump.value);if(i>0&&i<=total&&Number.isInteger(i)&&i!==pageNo)display(i,i-pageNo);else jump.value=pageNo};
 if(dir&&!reduced()){
   const ghost=document.createElement('div');ghost.className='turn-shadow';folio.append(ghost);
   const papers=folio.querySelector('.sheets');
   if(papers){
     const pos=papers.getBoundingClientRect(),box=folio.getBoundingClientRect();
     Object.assign(ghost.style,{width:(pos.width/step())+'px',top:(pos.top-box.top)+'px',height:pos.height+'px',bottom:'auto'});
   }
   const forward=dir>0;
   ghost.style[forward?'right':'left']=papers?Math.max(0,(folio.clientWidth-papers.clientWidth)/2)+'px':'0';ghost.style.transformOrigin=forward?'left':'right';
   ghost.animate([{transform:'rotateY(0deg)',opacity:.15},{opacity:.85,offset:.32},{transform:`rotateY(${forward?-168:168}deg)`,opacity:0}],{duration:435,easing:'cubic-bezier(.28,.1,.22,1)'}).onfinish=()=>ghost.remove();
 }
}
function turn(dir){if(!count())return;const next=pageNo+dir*step();if(next>count()||next<1&&pageNo===1)return;display(Math.max(next,1),dir)}
function classic(light){
 return light?{
  key:'light',title:'光的折射',question:'一束光从空气斜射入水中，为什么会拐弯？',intro:'光在不同介质中传播的速度不同。图中的竖直虚线是法线，入射角和折射角都要从法线量起。',prompt:'拖动光源，依次把下方介质换成水、玻璃，比较两次的折射角。',explanation:'光从空气斜射进水或普通玻璃时，折射光线向法线偏折。垂直入射时方向不变。这里忽略了界面反射。',quiz:{question:'入射角不变且大于 0°，把水换成玻璃时，图中的折射角会怎样？',answers:['增大','减小','保持不变'],correct:1,why:'这里玻璃的折射率比水大，折射光线会更靠近法线。'},mount:el=>mountClassic(el,true)
 }:{
  key:'math',title:'三角形的内角和',question:'把三角形拉高，再压扁。三个角的和会跟着改变吗？',intro:'沿着两条边，分别把底角转动半圈。观察两个底角移到顶点 A 之后，三个角拼成了什么形状。',prompt:'拖动橙色顶点 A，再点「拼一拼」。试试三种不同的三角形。',explanation:'过 A 作平行于 BC 的直线。由两组内错角分别相等，三角形的三个内角恰好拼成一个平角。',quiz:{question:'两个内角分别是 45° 和 80°，第三个角多大？',answers:['45°','55°','65°'],correct:1,why:'从 180° 中依次减去 45° 和 80°，就得到第三个角 55°。'},mount:el=>mountClassic(el,false)
 };
}
function mountClassic(el,light){
 const names=light?['空气','水','玻璃']:['锐角','直角','钝角'];
 el.innerHTML=`<div class="variants">${names.map((n,i)=>`<button data-preset="${i}">${n}</button>`).join('')}</div><svg viewBox="0 0 560 410" class="scene" id="${light?'light':'math'}" role="group" aria-label="${light?'拖动光源':'拖动顶点 A'}"></svg>
 <div class="playback"><button class="primary">${icon('play')}${light?'发射光束':'拼一拼'}</button><input type="range" min="0" max="1000" aria-label="演示进度"></div>`;
 const range=el.querySelector('input'),play=el.querySelector('.primary');
 const presets=light?[{medium:'air'},{medium:'water'},{medium:'glass'}]:[{x:243,y:92},{x:140,y:120},{x:314,y:237}];
 let frame,playing=false;
 const stop=()=>{cancelAnimationFrame(frame);playing=false;play.innerHTML=icon('play')+(light?'发射光束':'拼一拼')};
 const graph=(light?createLight:createTriangle)(el.querySelector('svg'),()=>{stop();update()});
 function update(){
   range.value=graph.getProgress()*1000;
   const v=graph.getState();
   el.querySelectorAll('[data-preset]').forEach((b,i)=>b.setAttribute('aria-pressed',light?v.medium===presets[i].medium:(Math.max(...v.angles)<89.999?0:Math.max(...v.angles)>90.001?2:1)===i));
 }
 el.querySelectorAll('[data-preset]').forEach((b,i)=>b.onclick=()=>{stop();graph.setState(presets[i]);graph.setProgress(light?1:0);update()});
 range.oninput=()=>{stop();graph.setProgress(range.value/1000)};
 play.onclick=()=>{
   if(playing){stop();return}
   if(reduced()){graph.setProgress(graph.getProgress()>=1?0:1);update();return}
   playing=true;const duration=light?1600:2350, start=performance.now()-duration*(graph.getProgress()>=1?0:graph.getProgress());
   play.innerHTML=icon('pause')+'暂停';
   const tick=now=>{const p=Math.max(0,Math.min(1,(now-start)/duration));graph.setProgress(p);range.value=p*1000;if(p<1)frame=requestAnimationFrame(tick);else stop()};
   frame=requestAnimationFrame(tick);
 };
 update();return stop;
}
function mountLesson(folio){
 const entry=lessons[Math.floor((pageNo-1)/2)], quiz=pageNo%2===0, q=entry.quiz;
 const spot=spots().find(s=>s.lesson===entry.key);
 const action=spot?`<button class="to-page" data-at="${spot.page}">${icon('book')}对照 PDF 第 ${spot.page} 页 ${icon('right')}</button>`:'';
 const summary=quiz?`<div class="quiz"><h3>${esc(q.question)}</h3><div class="answers">${q.answers.map((ans,i)=>`<button data-answer="${i}">${esc(ans)}</button>`).join('')}</div><div role="status" id="feedback"></div></div>`:
 `<div class="instruction"><h3>动手试一试</h3>${esc(entry.prompt)}</div><button data-r="next" class="attempt">想一想，答一题 ${icon('right')}</button>`;
 folio.innerHTML=`<article class="spread">
  <div class="leaf copy">
   <div class="chapter">${esc(book.subject)}<i></i>${quiz?'自测与回顾':'原创互动'} </div>
   <h1>${esc(entry.title)}</h1><p class="lead">${esc(quiz?entry.explanation:entry.question)}</p>
   ${quiz?'':`<p class="explain">${esc(entry.intro)}</p>`}
   ${summary}
   <div class="page-foot"><span>${num(pageNo*2-1)}</span>${action||'<span>九年义务教育·书架</span>'}</div>
  </div>
  <div class="leaf figure">
   <div class="chapter">${quiz?'回到插图，验证想法':'探索插图'} <button class="round" aria-label="放大插图" title="放大插图" data-r="expand">${icon('zoom')}</button></div>
   <div id="graphic"></div>
   <div class="page-foot"><span>原创插图 · 各版本共用</span><span>${num(pageNo*2)}</span></div>
  </div>
 </article>`;
 dispose=entry.mount($('#graphic'));
 if(quiz)all('[data-answer]').forEach((btn,i)=>btn.onclick=()=>{
   all('[data-answer]').forEach(x=>x.className='');
   const ok=i===q.correct;
   btn.className=ok?'right':'wrong';
   $('#feedback').textContent=ok?'答对了！'+q.why:'再看看插图，试试另一个答案。';
 });
}
function contents(){
 modal('互动目录',lessons.map((l,i)=>`<button class="xrow" data-lesson="${2*i+1}"><span>${esc(l.title)}<small>第 ${2*i+1} 组书页 · 探索插图</small></span>${icon('right')}</button><button class="xrow" data-lesson="${2*i+2}"><span>自测与回顾<small>${esc(l.quiz.question)}</small></span>${icon('right')}</button>`).join(''));
}
function localOnly(){return mode==='pdf'&&localFile}
function noPreview(el){
 el.innerHTML=`<div class="pdf-state">${icon('book')}<h2>这册暂无公开预览图</h2><p>可前往${sourceLabel(book)}查看，或用本机 PDF 翻页。</p><div class="buttons"><a class="primary" href="${esc(book.url)}" target="_blank" rel="noopener noreferrer">查看书目 ${icon('out')}</a><button class="plain" data-r="pdf">打开 PDF</button></div></div>`;
}
function pdfStart(el,msg=''){
 const source=canFetch(book);
 const list=spots().map(s=>`<button class="xrow" data-at="${s.page}"><span>${s.label}<small>PDF 文件第 ${s.page} 页 · 打开后可进入互动插图</small></span>${icon('right')}</button>`).join('');
 el.innerHTML=`<div class="pdf-state">${cover(book)}
  <h2>${esc(bookTitle(book))}</h2><p>${esc(version(book))}</p>
  <div class="buttons">${source?`<button class="primary" data-r="fetch">${icon('book')}在线阅读 ${sizeText(book.bytes)}</button>`:''}
  <button class="plain" data-r="choose">${icon('upload')}打开本机 PDF</button></div>
  <p class="subtle">${source?'在线阅读会从 GitHub 加载完整文件并校验。':'本册可前往'+sourceLabel(book)+'查看。'}本机文件仅在浏览器中读取。</p>
  ${msg?`<p class="problem" role="alert">${esc(msg)}</p>`:''}
  <div class="spot-list">${list}</div></div>`;
}
async function loadPDF(source,n){
 mode='pdf';scale=1;
 docPDF?.destroy();docPDF=null;pending?.abort();
 pending=new AbortController();const signal=pending.signal;
 delayCancel();
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode==='pdf'));
 const f=$('#folio');f.className='facsimile';$('#dock').hidden=true;
 f.innerHTML=`<div class="pdf-state">${cover(book)}<h2>正在打开课本</h2><progress></progress><p id="amount" role="status">准备阅读器…</p><button class="plain" data-r="cancel">取消</button></div>`;
 try{
   const pdf=await window.openPDF(source,(done,total)=>{
     if(signal.aborted)return;
     const bar=f.querySelector('progress');if(!bar)return;
     if(total>0){bar.max=total;bar.value=done}
     $('#amount').textContent=done===total?'正在解析 PDF…':sizeText(done)+(total?' / '+sizeText(total):'');
   },signal);
   if(signal.aborted){pdf.destroy();return}
   docPDF=pdf;localFile=source instanceof File;pending=null;
   display(n);
 }catch(e){
   if(signal.aborted)return;
   pending=null;
   pdfStart(f,'打开失败。'+(e.message==='Failed to fetch'?'书源暂时无法连接，可以改用教材预览或本机文件。':e.message));
 }
}
function pages(el,generation){
 const pdf=mode==='pdf',spread=canSpread(),end=Math.min(count(),pageNo+step()-1);
 renderAbort=new AbortController();
 el.innerHTML=`<div class="paper-bar"><span>${pdf?(localFile?'本机 PDF':'PDF 文件'):'平台预览'} · ${pageNo}${end>pageNo?' – '+end:''} / ${count()} ${pdf?'页':'张'}</span>${pdf?'<button class="inlink" data-r="replace">更换文件</button>':'<button class="inlink" data-r="pdf">打开完整 PDF</button>'}</div>
 <div class="pan"><div class="sheets ${spread?'both':''}" style="--scale:${scale}"></div></div>
 <div class="caption">${pdf?'按 PDF 文件页码排列。':'仅显示平台目录列出的预览图，序号与印刷页码可能不同。'}</div>`;
 const sheets=el.querySelector('.sheets');
 for(let i=pageNo;i<=end;i++){
   const paper=document.createElement('div');paper.className='paper';
   paper.innerHTML='<div class="waiting">正在打开…</div>';sheets.append(paper);
   const surface=document.createElement(pdf?'canvas':'img');
   surface.setAttribute('aria-label',(pdf?'PDF 第 ':'教材预览第 ')+i+(pdf?' 页':' 张'));
   const error=()=>{
     if(generation!==stamp)return;
     paper.innerHTML='<div class="waiting"><p>暂时无法显示这一页</p><button class="inlink" data-r="retry">重新加载</button><p>'+ext(book.url,'查看来源')+'</p></div>';
   };
   const ready=()=>{
     if(generation!==stamp)return;
     paper.replaceChildren(surface);
     const spot=pdf&&!localFile&&spots().find(s=>s.page===i);
     if(spot)paper.insertAdjacentHTML('beforeend',`<button class="spot primary" data-hot="${spot.lesson}">${icon('orbit')}${spot.label} ${icon('right')}</button>`);
   };
   if(pdf){
     const target=Math.min(2300,Math.max(950,paper.clientWidth*Math.max(1.7,devicePixelRatio)));
     docPDF.render(i,surface,target).then(ready).catch(error);
   }else{
     surface.alt='平台教材预览图 '+i;surface.referrerPolicy='no-referrer';
     surface.onload=ready;surface.onerror=error;
     renderAbort.signal.addEventListener('abort',()=>{surface.onload=surface.onerror=null;surface.removeAttribute('src')},{once:true});
     surface.src=preview[i-1];
   }
 }
}
function readSpot(page){
 if(docPDF&&!localFile)changeMode('pdf',page);
 else loadPDF(book,page);
}
async function share(){
 if(location.protocol==='file:'){modal('分享书页',`<p class="note">请在另一份相同的书架中打开下方地址片段。部署后可直接复制在线链接。</p><input class="search-input" value="${esc(location.hash)}" readonly>`);sheet.querySelector('input').select();return}
 try{await navigator.clipboard.writeText(location.href);notice('书页链接已复制')}catch{modal('分享书页',`<input class="search-input" value="${esc(location.href)}" readonly>`);sheet.querySelector('input').select()}
}
reader.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const d=el.dataset;
 if(d.mode){
   if(d.mode===mode)return;
   returnTo=null;
   changeMode(d.mode);
 }
 if(d.at)readSpot(+d.at);
 if(d.hot){returnTo=pageNo;changeMode('lesson',Math.max(0,lessons.findIndex(l=>l.key===d.hot))*2+1)}
 switch(d.r){
  case 'details':details(book);break;
  case 'share':share();break;
  case 'back':backToShelf();break;
  case 'next':turn(1);break;
  case 'prev':turn(-1);break;
  case 'contents':case 'lessons':if(mode==='pdf')returnTo=pageNo;contents();break;
  case 'original':changeMode('pdf',returnTo);break;
  case 'preview':case 'pdf':changeMode(d.r);break;
  case 'choose':$('#local-pdf').click();break;
  case 'replace':docPDF?.destroy();docPDF=null;localFile=false;display(1);break;
  case 'fetch':loadPDF(book,pageNo);break;
  case 'cancel':pending?.abort();pending=null;display(pageNo);break;
  case 'bigger':case 'smaller':scale+=d.r==='bigger'?.5:-.5;display(pageNo);break;
  case 'spread':double=!double;scale=1;display(pageNo);break;
  case 'retry':display(pageNo);break;
  case 'expand':$('.figure').classList.toggle('expanded');break;
 }
});
sheet.addEventListener('click',e=>{const t=e.target.closest('[data-lesson]');if(t){sheet.close();changeMode('lesson',+t.dataset.lesson)}});
document.addEventListener('keydown',e=>{
 if(reader.hidden||sheet.open||e.defaultPrevented||e.target.matches('input,select,textarea,[role=slider]'))return;
 if(e.key==='Escape'){if($('.expanded'))$('.expanded').classList.remove('expanded');else backToShelf();return}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
});
let touch;
reader.addEventListener('touchstart',e=>{touch=scale===1&&e.touches.length===1&&!e.target.closest('button,input,#graphic,.expanded')?e.touches[0]:null},{passive:true});
reader.addEventListener('touchend',e=>{
 if(!touch)return;const t=e.changedTouches[0],x=t.clientX-touch.clientX;
 if(Math.abs(x)>65&&Math.abs(x)>Math.abs(t.clientY-touch.clientY)*1.7)turn(x<0?1:-1);
 touch=null;
},{passive:true});
isSingle.addEventListener('change',()=>{if(book&&mode!=='lesson'&&!pending&&count())display(pageNo,0,true)});
if('scrollRestoration' in history)history.scrollRestoration='manual';
addEventListener('hashchange',route);route();
