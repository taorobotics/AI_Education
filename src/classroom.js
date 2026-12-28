/* Keep the exact book, zoom and unsaved illustration state underneath the match. */
(()=>{
 const win=document.getElementById('flight');
 let frame;
 function close(){
    if(!win.open)return;
    win.close();win.replaceChildren();frame=null;
 }
 function back(){
    if(history.state?.classroom)history.back();
    else close();
 }
 document.addEventListener('click',ev=>{
    if(!ev.target.closest('[data-pk]')||win.open)return;
    const q=new URLSearchParams();
    if(book?.subject==='英语'){
       q.set('grade',book.grade);
       q.set('book',bookTitle(book)+' · '+book.publisher);
    }else if(state.grade)q.set('grade',state.grade);
    frame=document.createElement('iframe');
    frame.title='双人同屏 · 单词飞行赛';
    frame.allowFullscreen=true;
    frame.src='pk.html#'+q;
    frame.onload=()=>frame?.focus();
    win.append(frame);win.showModal();
    history.pushState({...history.state,classroom:true},'',location.href);
 });
 addEventListener('message',ev=>{
    if(win.open&&ev.source===frame?.contentWindow&&ev.data==='flight:exit')back();
 });
 win.addEventListener('cancel',ev=>ev.preventDefault());
 addEventListener('popstate',ev=>{
    if(!ev.state?.classroom)close();
    else if(!win.open)history.replaceState({...ev.state,classroom:false},'',location.href);
 });
})();
