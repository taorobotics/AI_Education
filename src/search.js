/* 书目字段按完整词匹配，剩下的文字才用于书名、主编与互动课题检索。 */
(() => {
  'use strict';
  const numerals='一二三四五六七八九';
  const normalize=s=>String(s??'').normalize('NFKC').toLowerCase()
    .replace(/[·•・﹒，,、_（）()。:：/／\-]/g,'').replace(/\s+/g,' ').trim();
  const compact=s=>normalize(s).replaceAll(' ','');
  let catalog, lessons, lexicon, tokens, records, byId;
  function build(books,lesson) {
    catalog=books;
    lessons=lesson;
    byId=new Map(books.filter(b=>b.id).map(b=>[compact(b.id),b]));
    lexicon=new Map();
    const define=(field,value,...aliases)=>{
      for(const name of aliases)lexicon.set(compact(name),[field,value]);
    };
    for(const b of books){
      define('subject',b.subject,b.subject);
      define('publisher',b.publisher,b.publisher);
      define('term',b.term,b.term);
    }
    define('subject','生物学','生物');
    define('subject','体育与健康','体育');
    define('subject','道德与法治','道法','道德与法制','政治');
    define('subject','地理图册','图册');
    define('publisher','人教版','人民教育出版社','人教社','人教');
    define('publisher','北师大版','北京师范大学出版社','北师大出版社','北师大');
    define('publisher','外研社版','外语教学与研究出版社','外研版','外研社');
    define('publisher','苏教版','江苏凤凰教育出版社','苏教');
    define('publisher','统编版','统编','部编版','部编');
    define('system','五四制','五四学制','五四制','五四','54学制','54制');
    define('system','六三制','六三学制','六三制','六三','63学制','63制');
    define('stage','初中','初中');
    define('stage','小学','小学');
    define('term','全一册','全一','全册');
    define('urlKind','official','官方','国家平台');
    define('revised',false,'未标修订','未修订','现行版');
    define('revised',true,'2022','2022年','2022版','2022年版','修订版','新课标','课标修订版','2022课标','2022年版课标','课标');
    for(let n=1;n<=9;n++){
      const cn=numerals[n-1];
      define('grade',n,n+'年级',cn+'年级');
      if(n<=6)define('grade',n,'小'+cn,'小'+n);
      if(n<=3)define('grade',n+6,'初'+cn,'初'+n);
      // 「三年级起点」是课程属性，不等同于读者目前所在年级。
      define('keyword',cn+'年级起点',cn+'年级起点',n+'年级起点');
    }
    const keys=[...lexicon.keys()].sort((a,b)=>b.length-a.length);
    tokens=new RegExp(keys.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
    records=books.map(b=>({
      book:b, topics:(typeof titlesFor==='function'?titlesFor(b):[lesson?.(b)?.title]).map(compact),
      fields:[b.subject,b.term,b.edition,b.publisher,b.title,b.year,b.stage,b.system,b.status].map(compact)
    })).sort(({book:a},{book:b})=>
      Number(b.urlKind==='official')-Number(a.urlKind==='official')||
      Number(b.revised)-Number(a.revised)||a.grade-b.grade);
  }
  window.searchBooks=query=>{
    const raw=normalize(query);
    if(!raw)return [];
    const getLesson=typeof lessonFor==='function'?lessonFor:null;
    if(catalog!==window.CATALOG||getLesson!==lessons)build(window.CATALOG,getLesson);
    // 短 ID 可能含有 C1 到 C5，不能拆成德语分册号。
    if(byId.has(raw))return [byId.get(raw)];
    const conditions=[], words=[];
    const rest=raw.replace(tokens,token=>{
      const [field,value]=lexicon.get(token);
      if(field==='keyword')words.push(value);
      else conditions.push([field,value]);
      return ' ';
    });
    for(const part of rest.split(/\s+/).filter(Boolean)){
      // 只处理独立的简写「八上」「8」「下」，保留「三角形」「五线谱」中的数字。
      const shorthand=part.match(/^([一二三四五六七八九1-9])?([上下])?$/);
      if(!shorthand){words.push(part);continue;}
      const [,n,t]=shorthand;
      if(n)conditions.push(['grade',Number(n)||numerals.indexOf(n)+1]);
      if(t)conditions.push(['term',t+'册']);
    }
    const full=compact(raw);
    return records.filter(({book,fields,topics})=>
      topics.includes(full) || (
        conditions.every(([name,value])=>book[name]===value) &&
        words.every(w=>topics.some(t=>t.includes(w))||fields.some(f=>f.includes(w)))
      )).map(r=>r.book);
  };
})();
