/* All teacher controls work on a copy until the teacher saves or starts using it. */
(()=>{
 const {$,all,e,icon,btn,iconBtn,actions,panel,stage,banks,gradeName,s,clone,toast,modal,close,label,changed,download,prepare,seed}=PK;
 const blank=()=>({en:'',zh:'',hint:''});
 const own=b=>b?.id?.startsWith('local-');
 let draft,editSnapshot,returnView='',question=0,planned,backup;
 function entry(id){return banks().find(b=>b.id===id)}
 function apply(bank){
   s.bank=bank;
   if(s.settings.count>bank.words.length)s.settings.count=bank.words.length;
   close();changed();
 }
 function library(){
   const list=banks();
   if(!list.some(b=>b.id===s.bank.id))list.unshift(s.bank);
   const rows=list.map((b,i)=>`<div class="lib-row ${b.id===s.bank.id?'chosen':''}" data-bank="${e(b.id)}">
    <button class="use" data-do="use"><span class="badge">${gradeName(b.grade)}</span><span><b>${e(b.name)}</b><small>${b.words.length} 个词　·　${label(b)}${b.id===s.bank.id?'　·　正在使用':''}</small></span></button>
    <div class="row-tools">${iconBtn('modify','edit','编辑词库')}${iconBtn('duplicate','copy','复制并编辑')}${own(b)?iconBtn('delete','trash','删除词库'):iconBtn('toCSV','download','下载词表')}</div>
    </div>`).join('');
   modal('library','我的词库',`<div class="toolbar"><p>点选词库用于下一局</p>${btn('create','plus','新建词库','accent')}</div><div class="bank-list">${rows}</div>`,'medium',
      '<p class="hint">自建词库保存在本机浏览器。示范词表为原创练习。</p>'+btn('dismiss','','完成','outline'));
 }
 const selected=b=>entry(b.closest('[data-bank]').dataset.bank)||s.bank;
 function startEditor(bank,origin='library',copy=false){
   returnView=origin;
   draft=bank?clone(bank):{name:'',grade:s.bank.grade,words:Array.from({length:4},blank)};
   if(copy||!own(bank)){
     if(copy)draft.name=Array.from(draft.name).slice(0,36).join('')+' 副本';
     delete draft.id;
   }
   editSnapshot=JSON.stringify(draft);
   editor();
 }
 function goBack(){if(returnView==='library')library();else close()}
 function leaveEditor(){
   if(editSnapshot===JSON.stringify(draft)){goBack();return}
   modal('discard','放弃这次编辑？','<p>还未保存的改动会丢失。</p>','small',btn('continueEdit','','继续编辑','outline')+btn('discard','','放弃改动','danger'));
 }
 const wordRow=(w,i)=>`<div class="word-row" data-row="${i}"><small>${i+1}</small>
 ${['en','zh','hint'].map((k,j)=>`<input value="${e(w[k])}" data-field="${k}" aria-label="第 ${i+1} 行，${['英文','中文','例句'][j]}" placeholder="${['英文或短语','中文释义','例句或提示，可选'][j]}" spellcheck="false" autocomplete="off">`).join('')}
 ${iconBtn('drop','close','移除第 '+(i+1)+' 行')}</div>`;
 function editor(){
   modal('editor',draft.id?'编辑词库':draft.name?'编辑词库副本':'新建词库',`
   <div class="edit-meta"><label>词库名称<input id="bank-name" maxlength="40" value="${e(draft.name)}" placeholder="例如　第三单元 · 校园生活"></label>
    <label>年级<select id="bank-grade">${Array.from({length:9},(_,i)=>`<option value="${i+1}" ${i+1===draft.grade?'selected':''}>${gradeName(i+1)}</option>`).join('')}</select></label></div>
   <div class="editor-tools">${btn('paste','paste','粘贴表格','outline')}${btn('import','upload','导入 CSV','outline')}${btn('csv','download','导出 CSV','outline')}
   <input id="csv-file" type="file" accept=".csv,.tsv,.txt,text/csv" hidden><small id="word-count"></small></div>
   <div class="column-head"><span></span><span>英文</span><span>中文</span><span>例句或提示</span></div>
   <div id="word-rows">${draft.words.map(wordRow).join('')}</div>${btn('append','plus','添加一行','add-row')}`,'wide edit-pane',
   '<div id="checks" role="status"></div><div class="foot-actions">'+btn('dismiss','','取消','outline')+btn('save','ok','保存并使用','accent')+'</div>');
   $('#bank-name').oninput=evt=>{draft.name=evt.target.value};
   $('#bank-grade').onchange=evt=>{draft.grade=Number(evt.target.value)};
   $('#word-rows').oninput=evt=>{
      const el=evt.target;
      if(!el.dataset.field)return;
      draft.words[+el.closest('[data-row]').dataset.row][el.dataset.field]=el.value;
      validate();
   };
   $('#word-rows').onpaste=evt=>{
      const t=evt.clipboardData?.getData('text/plain')||'';
      if(!t.includes('\t')&&!t.trim().includes('\n'))return;
      evt.preventDefault();bulk(t);
   };
   $('#csv-file').onchange=async evt=>{
     const file=evt.target.files[0];evt.target.value='';
     if(!file)return;
     if(file.size>1024*1024)return toast('请分批导入，每份词表不超过 1 MB');
     try{
       const text=await file.text();if(panel.dataset.view!=='editor')return;
       if(text.includes('\uFFFD'))return toast('请将表格另存为 UTF-8 编码的 CSV 文件');
       bulk(text,file.name.replace(/\.[^.]+$/,''));
     }catch{toast('无法读取文件，可尝试直接粘贴表格')}
   };
   validate();
   if(!draft.name)$('#bank-name').focus();
 }
 function validate(){
   const result=WordBank.validate(draft.words), {words,errors,warnings}=result;
   const rows=all('.word-row');rows.forEach(r=>r.removeAttribute('data-issue'));
   for(const {index} of warnings)if(rows[index])rows[index].dataset.issue='warning';
   for(const {index} of errors)if(rows[index])rows[index].dataset.issue='error';
   $('#word-count').textContent=words.length+' 个有效词';
   const issue=errors[0]||warnings[0];
   const checks=$('#checks');checks.className=errors.length?'error':warnings.length?'warning':'';
   checks.innerHTML=issue?`<button data-do="locate" data-row="${issue.index}">${issue.index>=0?'第 '+(issue.index+1)+' 行 · ':''}${e(issue.message)}</button>`:'<span>词表检查通过</span>';
   return result;
 }
 function locate(index){
   const input=$('.word-row[data-row="'+Math.max(0,Number(index))+'"] input');
   input?.focus();input?.scrollIntoView({block:'center'});
 }
 function append(){
   draft.words.push(blank());$('#word-rows').insertAdjacentHTML('beforeend',wordRow(blank(),draft.words.length-1));
   validate();locate(draft.words.length-1);
 }
 function save(ignoreWarning=false){
   const report=validate();
   if(!draft.name.trim()){$('#bank-name').focus();toast('请填写词库名称');return}
   if(report.errors.length){locate(report.errors[0].index);toast('请修正标出的词条');return}
   if(!ignoreWarning&&report.warnings.length){
    modal('warn','确认这些词义',`<p class="hint">有些词可能存在多种含义。请在预览中核对题目。</p>${report.warnings.map(w=>`<p class="warning">第 ${w.index+1} 行 · ${e(w.message)}</p>`).join('')}`,'small',
      btn('continueEdit','','返回修改','outline')+btn('saveReviewed','','确认并保存','accent'));return
   }
   try{
     const b=WordBank.save(draft);apply(b);toast('已保存「'+b.name+'」');
   }catch(err){
     modal('unsaved','本机词库未更新','<p>'+e(err.message)+'</p><p class="hint">可以先用这份词表对战，并从首页导出独立课件。</p>','small',btn('continueEdit','','继续编辑','outline')+btn('useNow','','临时使用','accent'));
   }
 }
 function exportCSV(bank){
   download((bank.name||'英语词表')+'.csv',new Blob([WordBank.csv(bank.words)],{type:'text/csv;charset=utf-8'}));
 }
 function bulk(text='',fileName=''){
   modal('bulk',fileName?'导入词表':'粘贴表格',`<p class="hint">按英文、中文、例句的顺序从 Excel 复制。每行一个词，例句可省略。</p>
    <textarea id="paste-area" aria-label="粘贴词表" spellcheck="false" placeholder="bridge&#9;桥梁&#9;We cross the bridge.&#10;river&#9;河流&#10;valley&#9;山谷&#10;forest&#9;森林">${e(text)}</textarea>
    <p id="paste-status" role="status"></p><div class="radios"><label><input type="radio" name="way" value="add" checked> 追加到末尾</label><label><input type="radio" name="way" value="replace"> 替换当前草稿</label></div>`,'medium',
    btn('continueEdit','','返回编辑','outline')+btn('insert','','导入草稿','accent'));
   const field=$('#paste-area'),status=$('#paste-status');
   let parsed=[];
   field.oninput=()=>{
     try{
       parsed=WordBank.parse(field.value);
       status.textContent=parsed.length?'识别到 '+parsed.length+' 行，第一行是 '+[parsed[0].en,parsed[0].zh].join(' · '):'粘贴后会在这里显示识别结果';
     }catch(err){status.textContent=err.message;parsed=[]}
     $('[data-do=insert]').disabled=!parsed.length;
   };
   field.oninput();field.focus();
   actions.insert=()=>{
      if(!parsed.length)return;
      const base=$('[name=way]:checked').value==='add'?draft.words.filter(w=>Object.values(w).some(v=>v?.trim())):[];
      if(base.length+parsed.length>1000)return toast('请按单元拆分，每份词库最多 1000 行');
      draft.words=base.concat(parsed);
      if(!draft.name&&fileName)draft.name=Array.from(fileName).slice(0,40).join('');
      editor();toast('已放入草稿，请检查后保存');
   };
 }
 function preview(reset=true){
   if(reset){question=0;planned=prepare();backup={seed:s.seed,edits:clone(s.edits)}}
   const qs=planned.plan(),q=qs[question],key=q.direction==='en'?'zh':'en';
   const row=q.options[0],right=q.correct[0];
   const options=row.map((v,i)=>{
     if(i===right)return `<div class="correct-field">${icon('ok')}<strong>${e(v)}</strong><small>正确答案</small></div>`;
     return `<label><select data-option="${i}" aria-label="更换干扰项 ${i+1}">${s.bank.words.map((w,k)=>`<option value="${k}" ${w[key]===v?'selected':row.includes(w[key])?'disabled':''}>${e(w[key])}</option>`).join('')}</select></label>`;
   }).join('');
   const conflict=s.bank.words.some(w=>w[key]!==row[right]&&row.includes(w[key])&&WordBank.conflict(q.word,w));
   modal('preview','预览题目',`<div class="toolbar"><b>第 ${question+1} / ${qs.length} 题　·　${PK.directions[q.direction]}</b>${btn('shuffle','shuffle','重新抽题','outline')}</div>
    <div class="preview-q"><h3>${e(q.prompt)}</h3><div class="replace-grid">${options}</div><p>${e(q.word.hint)}</p></div>
    <p class="hint ${conflict?'warning':''}">${conflict?'有选项可能与答案同义，请核对。':s.bank.words.length===4?'当前只有四个词，增加词条后可替换干扰项。':'选择下拉框可换干扰项。两队选项内容同步，排列不同。'}</p>`,'medium',
    '<div class="arrows">'+btn('prevQ','back','上一题','outline')+btn('nextQ','right','下一题','outline')+'</div>'+btn('keepPlan','ok','使用这组题','accent'));
   $('[data-do=prevQ]').disabled=question===0;$('[data-do=nextQ]').disabled=question===qs.length-1;
   all('[data-option]').forEach(el=>el.onchange=()=>{
      const i=Number(el.dataset.option),word=Number(el.value);
      if(planned.setDistractor(question+1,0,i,word))s.edits.push([question+1,i,word]);
      preview(false);
   });
 }
 Object.assign(actions,{
    library,edit:()=>startEditor(s.bank,'home'),modify:b=>startEditor(selected(b)),create:()=>startEditor(null),duplicate:b=>startEditor(selected(b),'library',true),
    use:b=>{const item=selected(b);if(item.id===s.bank.id)close();else apply(item)},
    delete:b=>{
      const item=selected(b);if(!own(item))return;
      modal('delete','删除词库？','<p>确认从这台设备移除「'+e(item.name)+'」的 '+item.words.length+' 个词？</p>','small',
        btn('library','','取消','outline')+btn('erase','trash','删除词库','danger'));
      actions.erase=()=>{
        try{WordBank.remove(item.id);if(item.id===s.bank.id){s.bank=WordBank.samples[item.grade-1]||WordBank.samples[0];changed()}library()}catch(err){toast(err.message)}
      };
    },
    toCSV:b=>exportCSV(selected(b)),csv:()=>exportCSV(draft),paste:()=>bulk(),import:()=>$('#csv-file').click(),
    append,save:()=>save(),saveReviewed:()=>{editor();save(true)},
    useNow:()=>apply({...draft,words:WordBank.validate(draft.words).words,id:'session'}),
    drop:b=>{
     draft.words.splice(Number(b.closest('[data-row]').dataset.row),1);
     if(!draft.words.length)draft.words.push(blank());
     $('#word-rows').innerHTML=draft.words.map(wordRow).join('');validate();
    },
    locate:b=>locate(b.dataset.row),discard:goBack,continueEdit:editor,
    'close-editor':leaveEditor,'close-bulk':editor,'close-delete':library,'close-discard':editor,'close-warn':editor,'close-unsaved':editor,
    preview:()=>preview(),prevQ:()=>{question--;preview(false)},nextQ:()=>{question++;preview(false)},
    shuffle:()=>{s.seed=seed();s.edits=[];question=0;planned=prepare();preview(false)},
    'close-preview':()=>{s.seed=backup.seed;s.edits=backup.edits;close()},
    keepPlan:()=>{close();toast('已选好题目，开赛和导出的课件都会使用这组题')}
 });
})();
