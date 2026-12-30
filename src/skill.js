'use strict';

const skillLabels = {
 zh: {
  language:'简体中文', title:'课程查询 Skill', close:'关闭', copy:'复制', copied:'已复制', manual:'请手动复制',
  note:'离线查教材、互动课和英语示范词库。请将提示词发给能访问 GitHub、安装技能并运行 Python 3.10+ 的 AI 助手。',
  platforms:'按平台手动安装', zip:'下载 Skill ZIP', source:'查看源码'
 },
 'zh-Hant': {
  language:'繁體中文', title:'課程查詢 Skill', close:'關閉', copy:'複製', copied:'已複製', manual:'請手動複製',
  note:'離線查詢教材、互動課程與英語示範詞庫。請將提示詞傳給能存取 GitHub、安裝技能並執行 Python 3.10+ 的 AI 助理。',
  platforms:'依平台手動安裝', zip:'下載 Skill ZIP', source:'查看原始碼'
 },
 en: {
  language:'English', title:'Textbook search', close:'Close', copy:'Copy', copied:'Copied', manual:'Copy manually',
  note:'Search textbooks, interactive lessons and sample word lists offline. Send these prompts to an AI assistant that can access GitHub, install skills and run Python 3.10+.',
  platforms:'Install manually by platform', zip:'Download Skill ZIP', source:'Source code'
 },
 ja: {
  language:'日本語', title:'教材検索スキル', close:'閉じる', copy:'コピー', copied:'コピー済み', manual:'手動でコピー',
  note:'教材や図解、英単語リストをオフラインで検索できます。GitHub にアクセスし、スキルをインストールして Python 3.10 以上を実行できる AI アシスタントに送ってください。',
  platforms:'環境別の手動インストール', zip:'スキルの ZIP をダウンロード', source:'ソースを見る'
 }
};

// Render only inline code and HTTPS links from the checked README snippets.
function skillInstructions(text) {
 let html='', at=0;
 for(const token of text.matchAll(/`([^`]+)`|\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g)){
   html+=esc(text.slice(at,token.index));
   html+=token[1]?`<code>${esc(token[1])}</code>`:ext(token[3],token[2]);
   at=token.index+token[0].length;
 }
 return html+esc(text.slice(at));
}

function showSkill(lang=new URLSearchParams(location.search).get('lang')){
 if(!Object.hasOwn(skillLabels,lang))lang='zh';
 const labels=skillLabels[lang],{prompts,steps,platforms}=shelfSkillGuides[lang];
 const url='https://github.com/taorobotics/AI_Education/tree/main/skills/textbook-shelf';
 const options=Object.entries(skillLabels).map(([code,l])=>
   `<option value="${code}" lang="${code}"${code===lang?' selected':''}>${l.language}</option>`).join('');
 const cards=prompts.map((prompt,i)=>`<section class="skill-prompt">
   <header><h3><span>0${i+1}</span>${esc(steps[i])}</h3>
     <button type="button" aria-live="polite" id="${i?'copy-query':'copy-skill'}">${labels.copy}</button></header>
   <p>${esc(prompt)}</p></section>`).join('');
 const guides=platforms.map(p=>`<details><summary>${esc(p.name)}${icon('plus')}${icon('minus')}</summary>
   <p>${skillInstructions(p.text)}</p></details>`).join('');
 modal(labels.title,`<div class="skill-install" lang="${lang}">
   <p>${labels.note}</p>
   <div class="skill-prompts">${cards}</div>
   <h3>${labels.platforms}</h3>
   <div class="skill-resources"><a href="./downloads/textbook-shelf-skill.zip" download>${labels.zip}</a>${ext(url,labels.source)}</div>
   ${guides}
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
   button.setAttribute('aria-label',labels.copy+' · '+steps[i]);
   button.onclick=async()=>{
     clearTimeout(reset);
     try{
       await navigator.clipboard.writeText(prompts[i]);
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
