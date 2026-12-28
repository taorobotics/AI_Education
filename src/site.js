'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const marks={
 jet:'M3 3 22 12 3 21 6 12ZM6 12H22',
 library:'M3 4v16M7 4v16M11 6v14M15 4l5 15',
 orbit:'M19 12a7 7 0 1 1-7-7m6 1c-3-2-19 9-16 12S21 11 22 7q.6-2-2-2M19 5a2 2 0 1 0-4 0 2 2 0 0 0 4 0',
 mark:'M6 3h12q1 0 1 1v17l-7-4-7 4V4q0-1 1-1Z',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 play:'M7 4.7q0-1.2 1.2-.5l11.1 7q1 .8 0 1.6l-11.1 7q-1.2.7-1.2-.5Z',
 clock:'M3 11a9 9 0 1 1 2 7M3 5v6h5m4-5v6l3.5 2',
 cap:'m1 9 11-5 11 5-11 5L1 9Zm5 3v5q6 4 12 0v-5m4-2v6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',down:'m5 9 7 7 7-7',
 filter:'M3 6h8m4 0h6M3 17h4m4 0h10M15 6a2 2 0 1 0-4 0 2 2 0 0 0 4 0ZM11 17a2 2 0 1 0-4 0 2 2 0 0 0 4 0Z',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.7M3 12h.7M3 19h.7',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.5',
 close:'m6 6 12 12M6 18 18 6',check:'m4 13 5 5 11-12',back:'m10 5-7 7 7 7m-7-7h18',
 zoom:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5',
 link:'m10 14 4-4m-2-3 3-3a4 4 0 1 1 6 6l-4 4m-5 3-3 3a4 4 0 1 1-6-6l4-4',
 out:'M4 12H20M14 6L20 12 14 18', plus:'M4 12h16m-8-8v16',minus:'M4 12h16',
 upload:'M4 15v5h16v-5M12 16V3M6 9l6-6 6 6',pause:'M8 5v14m8-14v14'
};
const icon=name=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${marks[name]}" ${name==='play'?'fill="currentColor"':''}/></svg>`;
all('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
$('.glints').innerHTML=Array.from({length:11},(_,i)=>`<i style="--x:${(i-5)*6-20}px;--y:${44+12*Math.sin(i)}px;animation-delay:${i*.18}s"></i>`).join('');
const B=window.CATALOG, byID=new Map(B.map(b=>[b.id,b])), BRAND='九年义务教育·书架';
const grades=['全部','一年级','二年级','三年级','四年级','五年级','六年级','七年级','八年级','九年级'];
const sequence=['语文','数学','英语','物理','生物学','地理','化学','历史','道德与法治','科学','音乐','美术','体育与健康','地理图册','日语','俄语','法语','德语','西班牙语','舞蹈','戏剧','影视'];
const ordered=(a,b)=>sequence.indexOf(a.subject)-sequence.indexOf(b.subject)||a.grade-b.grade||Number(a.term==='下册')-Number(b.term==='下册')||Number(a.urlKind!=='official')-Number(b.urlKind!=='official')||Number(a.system!=='六三制')-Number(b.system!=='六三制')||Number(!a.revised)-Number(!b.revised);
const covers=['语文','数学','英语','物理','生物学','地理','历史','化学','道德与法治'];
const palette=['#ffb0a7 #85282b','#9ccef9 #124891','#ffe19a #754215','#5266b0 #fff','#cceac2 #235b32','#99e2ef #075570','#ffdeb0 #824921','#d5b6f6 #4f2978','#ffa5b3 #872742'];
const moreColors={'科学':'#aedfec','体育与健康':'#aad4f3','音乐':'#d9cefa','美术':'#ffd3aa','日语':'#ffbed1','舞蹈':'#ffc0dc','戏剧':'#fcbab0','影视':'#c3cafa'};
const bookTitle=b=>b.subject+' '+grades[b.grade]+b.term;
const shortEdition=b=>b.edition;
const version=b=>b.edition+' · '+b.system+(b.year?' · '+b.year:'')+(!b.revised?' · 未标修订':'');
// Each thumbnail can be a full-resolution scan. Only fetch visible books,
// including those inside search results, version pickers and the PDF panel.
const visibleCovers=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting,intersectionRatio} of entries){
   if(!target.isConnected)continue;
   clearTimeout(target.delay);
   if(isIntersecting&&intersectionRatio>=.08)target.delay=setTimeout(()=>target.loadCover(),70);
 }
},{threshold:.08});
customElements.define('book-jacket',class extends HTMLElement{
 connectedCallback(){
   this.url=window.coverFor?.(byID.get(this.dataset.bookId));
   if(!this.url||!navigator.onLine)return;
   this.classList.add('pending');
   visibleCovers.observe(this);
 }
 disconnectedCallback(){
   visibleCovers.unobserve(this);
   clearTimeout(this.delay);
   clearTimeout(this.deadline);
   this.image?.removeAttribute('src');
   this.image=null;
 }
 loadCover(){
   visibleCovers.unobserve(this);
   if(!this.isConnected||this.image)return;
   if(!navigator.onLine){this.classList.remove('pending');return}
   const preview=window.gradePreviewFor?.(byID.get(this.dataset.bookId));
   const img=this.image=new Image();
   img.alt='';
   img.className='original-cover';
   img.decoding='async';
   img.referrerPolicy='no-referrer';
   const finish=ok=>{
     if(this.image!==img)return;
     clearTimeout(this.deadline);
     this.classList.remove('pending');
     if(ok){
       this.append(img);
       this.classList.add('has-original');
     }else{
       this.image=null;
       img.removeAttribute('src');
     }
   };
   let strip=!!preview;
   img.onerror=()=>{
     if(this.image!==img)return;
     if(strip){
       strip=false;
       img.src=this.url;
     }else finish(false);
   };
   img.onload=async()=>{
     try{await img.decode()}catch{img.onerror();return}
     if(this.image!==img)return;
     const ratio=img.naturalWidth/img.naturalHeight;
     if(strip){
       if(ratio<4 || ratio>4.4){img.onerror();return}
       img.classList.add('grade-strip');
       img.style.left=(-100*preview.slot)+'%';
     }else if(ratio>=1.24 && ratio<=1.62){
       // Some publishers supply back, spine and front together, left to right.
       img.classList.add('jacket-spread');
     }else if(!(ratio>0 && ratio<1)){finish(false);return}
     finish(true);
   };
   this.deadline=setTimeout(()=>this.classList.remove('pending'),8000);
   img.src=preview?.src||this.url;
 }
});
addEventListener('online',()=>all('book-jacket:not(.has-original)').forEach(el=>{
 if(el.url&&!el.image)visibleCovers.observe(el);
}));
function cover(b){
 const k=covers.indexOf(b.subject==='地理图册'?'地理':b.subject), sub=esc(b.subject),[bg,fg]=(palette[k]||((moreColors[sub]||'#c9e3f6')+' #204164')).split(' ');
 const art=k>=0?'class="art atlas" style="--art:'+k%3*50+'% '+Math.floor(k/3)*50+'%"':'class="art"';
 return `<book-jacket class="cover ${sub.length>=4?'long':''}" data-book-id="${b.id}" aria-hidden="true" style="--tone:${bg};--fg:${fg}"><span ${art}>${k<0?window.extraCover(sub):''}</span><b>${sub}</b><em>${grades[b.grade]}　${esc(b.term)}</em><span class="cover-label">示意封面</span></book-jacket>`;
}
function remember(key,items){try{localStorage.setItem('shelf:'+key,JSON.stringify(items))}catch{notice('浏览器未允许保存，记录仅在本次打开时有效')}}
function recall(key,init){try{return JSON.parse(localStorage.getItem('shelf:'+key))??init}catch{return init}}
const favorites=new Set(recall('favorites',[])),recent=recall('recent',[]), readAt=recall('readAt',{});
function track(b,mode,n){
 const idx=recent.indexOf(b.id);if(idx>=0)recent.splice(idx,1);recent.unshift(b.id);recent.splice(45);
 readAt[b.id]={mode,n};remember('readAt',readAt);remember('recent',recent);
}
let noticeTimer;
function notice(t){const el=$('#notice');el.textContent=t;el.classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('visible'),2300)}
const sheet=$('#sheet'),menu=$('#menu');
function modal(title,html){
 menu.hidePopover();
 sheet.innerHTML=`<div class="topline"><h2 id="sheet-title">${esc(title)}</h2><button class="round" aria-label="关闭" data-action="dismiss">${icon('close')}</button></div>${html}`;
 if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0;
}
sheet.addEventListener('click',e=>{const r=sheet.getBoundingClientRect();if(e.target===sheet&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))sheet.close()});
function pop(btn,opts,active,fn){
 if(menu.matches(':popover-open'))menu.hidePopover();
 menu.innerHTML=opts.map((v,i)=>`<button data-opt="${i}" aria-pressed="${active===v}">${esc(v)}</button>`).join('');
 menu.showPopover();const r=btn.getBoundingClientRect();
 menu.style.left=Math.max(6,Math.min(innerWidth-menu.offsetWidth-12,r.right-menu.offsetWidth))+'px';
 menu.style.top=(r.bottom+menu.offsetHeight+12>innerHeight&&r.top>menu.offsetHeight+9?r.top-menu.offsetHeight-6:r.bottom+6)+'px';
 menu.onclick=e=>{const t=e.target.closest('button');if(t){menu.hidePopover();fn(opts[+t.dataset.opt])}};
}
addEventListener('scroll',()=>{if(menu.matches(':popover-open'))menu.hidePopover()},{passive:true});
const empty=(title,para)=>`<div class="empty">${icon('book')}<h3>${title}</h3><p>${para}</p><button class="primary" data-action="reset">浏览课本书架</button></div>`;
const saveBtn=b=>`<button class="save" data-save="${b.id}" aria-label="${favorites.has(b.id)?'取消收藏':'收藏'}${bookTitle(b)}" aria-pressed="${favorites.has(b.id)}">${icon('mark')}</button>`;
function toggleSave(b){
 const was=favorites.has(b.id);if(was)favorites.delete(b.id);else favorites.add(b.id);
 remember('favorites',[...favorites]);all(`[data-save="${b.id}"]`).forEach(t=>t.outerHTML=saveBtn(b));
 notice(was?'已取消收藏':'已添加到我的收藏');
 if(state.tab==='saved'&&$('#reader').hidden)draw();
}
const row=(b,subtitle)=>`<button class="xrow" data-open="${b.id}">${cover(b)}<span>${esc(bookTitle(b))}<small>${esc(subtitle||version(b))}</small></span>${icon('right')}</button>`;
function showSearch(){
 modal('搜索课本','<input class="search-input" aria-label="关键词" placeholder="试试「初二物理上」或「北师大版」" type="search"><div id="hits"></div>');
 const input=$('.search-input'),hits=$('#hits');
 input.oninput=()=>{
  const q=input.value.trim();
  let list=q?window.searchBooks(q):recent.map(id=>byID.get(id)).filter(Boolean);
  hits.innerHTML=!q&&!list.length?'<p class="subtle">按年级、学科或出版社搜索全部书目。</p>':`<p class="subtle">${q?'找到 '+list.length+' 条书目':'最近阅读'}</p>`;
  let shown=0;
  const appendHits=()=>{
    hits.querySelector('.more-hits')?.remove();
    hits.insertAdjacentHTML('beforeend',list.slice(shown,shown+36).map(b=>row(b)).join(''));
    shown+=36;
    if(shown<list.length){
      hits.insertAdjacentHTML('beforeend','<button class="plain more-hits">显示更多书目</button>');
      hits.querySelector('.more-hits').onclick=appendHits;
    }
  };
  appendHits();
  hits.scrollTop=0;
 };
 input.oninput();input.focus();input.onkeydown=e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();sheet.close()}
   if(e.key==='Enter'&&!e.isComposing)hits.querySelector('.xrow')?.click();
 };
}
const initial={tab:'books',grade:8,subject:'全部',version:'2022 课标修订版',term:'全部册次',layout:'grid'};
let state={...initial},limit=24,groups=[],stashY=0;
const terms=['全部册次','上册','下册','全一册','其他分册'],versions=['2022 课标修订版','全部版本','未标修订','修订版含全文','全部含全文'];
const tabs=['books','labs','saved'];
const currentHash=()=>`#${state.tab}?${new URLSearchParams({g:state.grade,s:state.subject,v:versions.indexOf(state.version),t:terms.indexOf(state.term),l:state.layout})}`;
function sync(change={}){
 Object.assign(state,change);limit=24;history.replaceState(null,'',currentHash());draw();
}
function changeTab(tab){sync({...initial,tab,layout:state.layout,grade:tab==='saved'?0:state.grade||8,term:'全部册次',version:tab==='saved'?'全部版本':versions[0]});window.scrollTo(0,0)}
function showBooks(key){
 const [tab,args]=key.split('?'),p=new URLSearchParams(args);
 state={...initial,tab:tabs.includes(tab)?tab:'books',grade:p.has('g')&&grades[+p.get('g')]?+p.get('g'):8,subject:sequence.includes(p.get('s'))?p.get('s'):'全部',term:terms[Number(p.get('t'))]||terms[0],version:versions[Number(p.get('v'))]||versions[0],layout:p.get('l')==='list'?'list':'grid'};
 $('#reader').hidden=true;$('#home').hidden=false;document.body.classList.remove('reading');document.title=BRAND;
 draw();scrollTo(0,stashY);
}
const filterBtn=(label,active,k,v)=>`<button aria-pressed="${active}" data-${k}="${v}">${esc(label)}</button>`;
function available(b){
 if(state.grade&&b.grade!==state.grade||state.tab==='saved'&&!favorites.has(b.id))return false;
 switch(state.version){
   case versions[0]:return b.revised;
   case versions[2]:return !b.revised;
   case versions[3]:return b.revised&&canFetch(b);
   case versions[4]:return canFetch(b);
   default:return true;
 }
}
function hasTerm(b){return state.term==='全部册次'||state.term===b.term||state.term==='其他分册'&&b.term.startsWith('C')}
function subjectList(){const choices=new Set(B.filter(b=>available(b)&&hasTerm(b)).map(b=>b.subject));return ['全部',...sequence.filter(s=>choices.has(s))]}
const narrow=matchMedia('(max-width:720px)'),medium=matchMedia('(max-width:1090px)');
for(const m of [narrow,medium])m.addEventListener('change',()=>{if($('#reader').hidden)draw()});
function draw(){
 const {tab,grade,subject,term,layout,version:rev}=state, isLab=tab==='labs', saved=tab==='saved';
 all('[data-tab]').forEach(btn=>{if(btn.dataset.tab===tab)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current')});
 $('#banner').hidden=tab!=='books';
 $('#grades').innerHTML=grades.map((x,i)=>filterBtn(x,grade===i,'grade',i)).join('');
 const choices=subjectList();if(!choices.includes(subject))choices.push(subject);
 const n=narrow.matches?4:medium.matches?7:10,show=choices.slice(0,n);
 if(!show.includes(subject)&&choices.includes(subject))show[show.length-1]=subject;
 $('#subjects').innerHTML=show.map(x=>filterBtn(x,subject===x,'subject',x)).join('')+(show.length<choices.length?`<button data-action="subjects">更多 ${icon('down')}</button>`:'');
 $('#volume span').textContent=term;$('#edition span').textContent=rev;
 all('[data-layout]').forEach(btn=>btn.setAttribute('aria-pressed',layout===btn.dataset.layout));
 const books=B.filter(b=>available(b)&&(subject==='全部'||b.subject===subject)&&hasTerm(b)).sort(ordered);
 const buckets=new Map();
 for(const b of books){
   const id=saved||subject!=='全部'&&!isLab?b.id:[b.grade,b.subject,b.term].join('/');
   if(!buckets.has(id))buckets.set(id,[]);buckets.get(id).push(b);
 }
 groups=[...buckets.values()];
 if(subject==='全部'&&!saved){
   // Show a variety of subjects first, keeping the other volumes within reach.
   const seen=new Map();
   const order=new Map(groups.map(g=>{
     const k=g[0].subject, index=seen.get(k)||0;seen.set(k,index+1);return [g,index];
   }));
   groups.sort((a,b)=>order.get(a)-order.get(b));
 }
 const label=saved?'我的收藏':isLab?'互动课堂':(grade?grades[grade]:'全部')+(subject==='全部'?'课本':subject);
 const info=isLab?groups.length+' 组书页':books.length+' 册';
 $('#listing').innerHTML=esc(label)+`<small>${info}</small>`;
 const results=$('#results');
 results.className=layout+(isLab?' labs':'');
 results.innerHTML=groups.slice(0,limit).map((g,i)=>{
   const b=g[0],style=`style="--i:${Math.min(i,6)}"`,open=`data-open="${b.id}"`;
   if(isLab){const l=lessonFor(b);return `<article class="tile" ${style}><button class="lab-preview" ${open} aria-label="${esc(l.title)}"></button><div class="meta"><button class="publisher" ${open}><small>${bookTitle(b)}</small>${esc(l.title)}</button>${saveBtn(b)}</div></article>`}
   return `<article class="tile" ${style}><button class="book" ${open} aria-label="打开${esc(bookTitle(b)+' '+version(b))}">${cover(b)}<span class="desc">${bookTitle(b)}<small>${esc(version(b))}</small></span></button>
   <div class="meta"><button class="publisher" data-editions="${i}" title="${esc(version(b))}" aria-label="${g.length>1?'选择版本':'查看书目信息'}"><span>${esc(g.length>1?b.publisher:shortEdition(b))}${g.length===1&&b.system==='五四制'?' · 五四':''}</span>${g.length>1?icon('down'):''}</button>${saveBtn(b)}</div></article>`;
 }).join('')||(saved&&!favorites.size?empty('还没有收藏课本','点击课本下方的书签，留到下次再读。'):empty('当前筛选下没有课本','可以换个册次，或选择“全部版本”查看其他书目。'));
 if(isLab)all('.lab-preview').forEach(el=>{
   const root=document.createElement('div'),lesson=lessonFor(byID.get(el.dataset.open));
   const clean=lesson.mount(root),svg=root.querySelector('svg')?.cloneNode(true);
   if(svg){svg.setAttribute('aria-hidden','true');svg.querySelectorAll('[tabindex]').forEach(x=>x.removeAttribute('tabindex'));el.append(svg)}
   clean?.();
 });
 $('#extra').innerHTML=groups.length>limit?`<button class="plain" data-action="more">显示更多 ${icon('down')}</button>`:'';
}
const {hasClassic,lessonFor,orderedLessons}=window.BookLessons;
const titlesFor=book=>orderedLessons(book).map(entry=>entry.title);
const sourceLabel=b=>b.urlKind==='official'?'国家中小学智慧教育平台':b.urlKind==='reference'?'第三方书目信息':'源目录';
const ext=(url,s)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(s)} →</a>`;
function details(b){
 const revision=b.revised?b.status:'未核实修订状态';
 modal('书目信息',`<div class="note"><p><strong>${esc(b.title)}</strong><br>${esc(version(b))}</p><p>${esc(revision)}<br>${esc(b.note)}</p><p>${ext(b.url,sourceLabel(b))}　${ext(b.source,'目录来源')}</p><p class="subtle">封面按国家平台的教材条目匹配，离线或缺图时会标注「示意封面」。互动图为本站原创。同年级、学科及册次的不同版本共用拓展内容。部分平台内容需登录。</p></div>`+($('#reader').hidden?row(b,'打开课本'):''));
}
function showSkill(){
 const url='https://github.com/taorobotics/AI_Education/tree/main/skills/textbook-shelf';
 const prompt='请用 $skill-installer 从以下地址安装 textbook-shelf。如果已有同名 Skill，请先告诉我，不要覆盖。\n'+url;
 modal('课程查询 Skill',`<div class="note skill-install">
   <p>把提示词发给 Codex，安装后就能离线查书目、互动课和英语示范词库。需要 Python 3.10+。</p>
   <textarea readonly rows="7" aria-label="安装提示词" spellcheck="false">${esc(prompt)}</textarea>
   <div><button class="primary" id="copy-skill" aria-live="polite">复制安装提示词</button><a href="${url}" target="_blank" rel="noopener noreferrer">查看源码 →</a></div>
   <p>安装后，在下一条消息里试试</p>
   <blockquote>请用 $textbook-shelf 查人教版八年级物理上册的光的折射，给我互动课链接和已核对的 PDF 文件页。</blockquote>
 </div>`);
 const copy=$('#copy-skill'), field=sheet.querySelector('textarea');
 copy.onclick=async()=>{
   try{
     await navigator.clipboard.writeText(prompt);
     copy.textContent='已复制，粘贴到 Codex';
   }catch{
     field.focus();field.select();
     copy.textContent='请手动复制选中的文字';
   }
 };
}
function about(){
 modal('书目与来源',`<div class="note"><p>书架按年级、学科和册次组织，共收录 ${B.length.toLocaleString()} 条书目。其中 ${B.filter(b=>b.revised).length.toLocaleString()} 条标为依据 2022 年版课标修订。课标年份与出版年份分开记录。</p><p>书目来自 ${ext('https://basic.smartedu.cn/tchMaterial','国家中小学智慧教育平台')} 和 ${ext('https://github.com/NBrangerF/China-Textbook-New','China-Textbook-New')}。收录范围受公开数据限制，选用版本请以学校为准。</p><p>封面按每册的资源编号匹配。各年级首排附有小图，其余封面、教材预览和在线 PDF 由浏览器按需向外部书源请求。缺图、离线或加载失败时显示「示意封面」。原书权利归各权利人所有。也可以选择本地 PDF 阅读。收藏、阅读记录和自建词库保存在本机浏览器。</p><p>${ext('https://github.com/taorobotics/AI_Education','GitHub 源码与使用说明')}　${ext('https://github.com/taorobotics/AI_Education/issues','反馈问题')}</p></div>`);
}
$('#search').onclick=showSearch;
$('#edition').onclick=e=>pop(e.currentTarget,versions,state.version,v=>sync({version:v}));
$('#volume').onclick=e=>pop(e.currentTarget,terms,state.term,term=>sync({term}));
$('#feature').onclick=()=>enterBook('g87a8088c1','lesson',1);
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');if(!el)return;const d=el.dataset;
 if('home' in d){e.preventDefault();sync(initial);scrollTo(0,0)}
 if(d.tab)changeTab(d.tab);
 if(d.grade||d.subject){
   if(sheet.open)sheet.close();
   sync(d.grade?{grade:+d.grade,subject:'全部'}:{subject:d.subject});
   // draw() replaces the filter buttons. Keep keyboard focus on the new selection.
   if(!e.detail)$(d.grade?'#grades [aria-pressed=true]':'#subjects [aria-pressed=true]').focus({preventScroll:true});
 }
 if(d.layout)sync({layout:d.layout});
 if(d.save)toggleSave(byID.get(d.save));
 if(d.open){
   const b=byID.get(d.open), q=el.closest('#hits')?$('.search-input').value.toLowerCase().trim():'';
   const idx=el.closest('.labs')?Number(hasClassic(b)):q?Math.max(0,titlesFor(b).findIndex(t=>t.toLowerCase().includes(q))):0;
   sheet.close();enterBook(d.open,'lesson',idx*2+1);
 }
 if(d.editions){
   const g=groups[+d.editions];if(g.length===1)details(g[0]);
   else modal('选择版本 · '+bookTitle(g[0]),g.map(b=>row(b)).join(''));
 }
 if(d.action==='reset')sync(initial);
 if(d.action==='subjects')modal('选择学科','<div class="popgrid">'+subjectList().map(s=>filterBtn(s,state.subject===s,'subject',s)).join('')+'</div>');
 if(d.action==='about')about();
 if(d.action==='skill')showSkill();
 if(d.action==='dismiss')sheet.close();
 if(d.action==='more'){limit+=24;draw()}
 if(d.action==='recent'){
   const rows=recent.map(id=>byID.get(id)).filter(Boolean);
   modal('阅读记录',rows.length?rows.map(b=>{const p=readAt[b.id];return row(b,b.publisher+' · '+({lesson:'互动书页',preview:'教材预览',pdf:'完整 PDF'}[p.mode])+' '+p.n).replace('data-open','data-resume')}).join('')+'<button class="inlink" data-action="clear">清空记录</button>':'<p class="subtle">读过的课本会自动出现在这里。</p>');
 }
 if(d.resume){sheet.close();const p=readAt[d.resume];enterBook(d.resume,p.mode,p.n)}
 if(d.action==='clear'){recent.splice(0);remember('recent',[]);for(const id in readAt)delete readAt[id];remember('readAt',{});sheet.close();notice('阅读记录已清空')}
});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!sheet.open&&$('#reader').hidden){e.preventDefault();showSearch()}});
