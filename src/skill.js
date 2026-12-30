'use strict';

const skillLabels = {
 zh: {
  language:'简体中文', title:'课程查询 Skill', close:'关闭', copy:'复制', copied:'已复制', manual:'请手动复制',
  source:'查看源码'
 },
 'zh-Hant': {
  language:'繁體中文', title:'課程查詢 Skill', close:'關閉', copy:'複製', copied:'已複製', manual:'請手動複製',
  source:'查看原始碼'
 },
 en: {
  language:'English', title:'Textbook search', close:'Close', copy:'Copy', copied:'Copied', manual:'Copy manually',
  source:'Source code'
 },
 ja: {
  language:'日本語', title:'教材検索スキル', close:'閉じる', copy:'コピー', copied:'コピー済み', manual:'手動でコピー',
  source:'ソースを見る'
 }
};

function showSkill(lang=new URLSearchParams(location.search).get('lang')){
 if(!Object.hasOwn(skillLabels,lang))lang='zh';
 const labels=skillLabels[lang],{intro,prompts}=shelfSkillGuides[lang];
 const url='https://github.com/taorobotics/AI_Education/tree/main/skills/textbook-shelf';
 const options=Object.entries(skillLabels).map(([code,l])=>
   `<option value="${code}" lang="${code}"${code===lang?' selected':''}>${l.language}</option>`).join('');
 const ids=['copy-skill','copy-books','copy-query','copy-words'];
 const cards=prompts.map(({number,title,text},i)=>`<section class="skill-prompt">
   <header><h3><span>${number}</span>${esc(title)}</h3>
     <button type="button" aria-live="polite" id="${ids[i]}" aria-label="${labels.copy} · ${esc(title)}">${labels.copy}</button></header>
   <p>${esc(text)}</p></section>`).join('');
 modal(labels.title,`<div class="skill-install" lang="${lang}">
   <p>${esc(intro)}</p>
   <div class="skill-prompts">${cards}</div>
   ${ext(url,labels.source)}
 </div>`);
 const close=sheet.querySelector('.round');
 close.setAttribute('aria-label',labels.close);
 close.insertAdjacentHTML('beforebegin',`<select class="skill-lang" aria-label="Language / 语言">${options}</select>`);
 sheet.querySelector('.skill-lang').onchange=e=>{
   showSkill(e.target.value);
   sheet.querySelector('.skill-lang').focus();
 };
 sheet.querySelectorAll('.skill-prompt button').forEach((button,i)=>{
   const content=button.closest('section').querySelector('p');
   let reset;
   button.onclick=async()=>{
     clearTimeout(reset);
     try{
       await navigator.clipboard.writeText(prompts[i].text);
       button.textContent=labels.copied;
     }catch{
       window.getSelection()?.selectAllChildren(content);
       button.textContent=labels.manual;
     }
     reset=setTimeout(()=>button.textContent=labels.copy,2400);
   };
 });
}

sheet.addEventListener('close',()=>{
 if(location.hash==='#skill'&&!sheet.open)history.replaceState(null,'',currentHash());
});
