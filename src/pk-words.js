/* 课堂自建词表。以下分级示范与例句独立编写，不标作出版社单元。 */
(() => {
  'use strict';
  const limits=Object.freeze({name:40,en:48,zh:32,hint:200});
  const key='shelf:pk:words:v1';
  const tidy=v=>String(v??'').normalize('NFC').trim().replace(/\s+/gu,' ');
  const fold=v=>tidy(v).normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑]/g,'-').replace(/[.!?。]+$/u,'').trim();
  const cleanWord=w=>({en:tidy(w?.en),zh:tidy(w?.zh),hint:tidy(w?.hint)});

  function sample(grade,name,data){
    const words=data.trim().split('\n').map(line=>{
      const [en,zh,hint]=line.trim().split('|');
      return Object.freeze({en,zh,hint});
    });
    return Object.freeze({id:'sample-'+grade,name,grade,words:Object.freeze(words)});
  }

  const samples=Object.freeze([
    sample(1,'我的教室',`
      book|书|Open your book.
      pencil|铅笔|My pencil is red.
      schoolbag|书包|My schoolbag is blue.
      desk|课桌|This is my desk.
      chair|椅子|Sit on the chair.
      ruler|直尺|I have a long ruler.
      eraser|橡皮|Here is your eraser.
      pen|钢笔|Is this your pen?
      crayon|蜡笔|Take a green crayon.
      door|门|Please open the door.
      window|窗户|Look out of the window.
      clock|时钟|Look at the clock.
    `),
    sample(2,'动物朋友',`
      rabbit|兔子|The rabbit can jump.
      turtle|龟|The turtle is in the pond.
      duck|鸭子|A duck swims by.
      cat|猫|The cat is asleep.
      dog|狗|My dog likes to run.
      panda|大熊猫|The panda eats bamboo.
      sheep|绵羊|I see three sheep.
      horse|马|The horse is brown.
      monkey|猴子|A monkey climbs the tree.
      tiger|老虎|The tiger has stripes.
      elephant|大象|The elephant has big ears.
      fish|鱼|The fish is small.
    `),
    sample(3,'周末野餐',`
      apple|苹果|I have a red apple.
      banana|香蕉|Can I have a banana?
      grape|葡萄|Try a purple grape.
      pear|梨|This pear is sweet.
      peach|桃子|The peach is soft.
      carrot|胡萝卜|I like carrot soup.
      potato|土豆|This potato is big.
      tomato|番茄|Please cut the tomato.
      bread|面包|We have bread for lunch.
      milk|牛奶|Do you like milk?
      egg|鸡蛋|Here is an egg for you.
      cheese|奶酪|Put some cheese on the bread.
      juice|果汁|May I have some juice?
      sandwich|三明治|We share a sandwich.
    `),
    sample(4,'忙碌的一天',`
      wake up|醒来|I wake up at seven.
      brush my teeth|刷牙|I brush my teeth every morning.
      wash my face|洗脸|I wash my face with warm water.
      have breakfast|吃早饭|We have breakfast together.
      go to school|去上学|I go to school by bus.
      read a book|读书|We read a book about birds.
      draw a picture|画一幅画|I draw a picture of my family.
      play football|踢足球|We play football after school.
      go home|回家|I go home at five.
      do my homework|做作业|I do my homework before dinner.
      take a shower|淋浴|I take a shower at night.
      go to bed|上床睡觉|I go to bed at nine.
    `),
    sample(5,'在路上',`
      bridge|桥梁|A stone bridge connects the two villages.
      river|河流|The river runs under the bridge.
      forest|森林|A path leads into the forest.
      valley|山谷|We saw a village in the valley.
      lake|湖泊|Three small boats crossed the lake.
      hill|小山|We climbed a hill to see the sunset.
      road|道路|The road turns left here.
      village|村庄|Our village has a small school.
      island|岛屿|We took a boat to the island.
      beach|海滩|We found shells on the beach.
      waterfall|瀑布|We heard the waterfall before we saw it.
      field|田地|There is a field of corn nearby.
      tunnel|隧道|The train went through a tunnel.
      desert|沙漠|The desert gets cold at night.
    `),
    sample(6,'城市漫步',`
      museum|博物馆|We saw an old clock in the museum.
      library|图书馆|I borrowed this book from the library.
      hospital|医院|My aunt works at the hospital.
      cinema|电影院|We met outside the cinema.
      post office|邮局|The post office is next to the bank.
      restaurant|餐馆|This restaurant serves fresh noodles.
      supermarket|超市|Dad bought fruit at the supermarket.
      airport|机场|The bus goes to the airport.
      railway station|火车站|We arrived at the railway station early.
      hotel|旅馆|Our hotel is near the lake.
      theatre|剧院|We watched a play at the theatre.
      bus stop|公共汽车站|There is a bus stop across the street.
      bookstore|书店|She bought a map at the bookstore.
      park|公园|We had a picnic in the park.
    `),
    sample(7,'一起办社团',`
      club|社团|I joined the school art club.
      member|成员|Every member has a job to do.
      activity|活动|Our first activity is a river walk.
      volunteer|志愿者|A volunteer showed us around.
      invitation|邀请函|I sent an invitation to each class.
      poster|海报|We put our poster by the school gate.
      schedule|日程表|The schedule shows when each group meets.
      practice|练习|Our team has practice on Friday.
      camera|照相机|I packed my camera for the trip.
      competition|比赛|We held a photo competition in May.
      prize|奖品|The first prize was a new camera.
      stage|舞台|The actors stepped onto the stage.
      audience|观众|The audience clapped at the end.
      teamwork|团队合作|Good teamwork made the show possible.
    `),
    sample(8,'像科学家一样观察',`
      observe|观察|We observe the moon from the same spot.
      predict|预测|Can you predict where the ball will land?
      measure|测量|We measure the length of the shadow.
      record|记录|Please record the time in your notebook.
      compare|比较|Compare the leaves of these two trees.
      calculate|计算|We can calculate the average speed.
      collect|收集|We collect rainwater in an open jar.
      design|设计|The students design a paper bridge.
      repeat|重复|Repeat the test with a longer string.
      explain|解释|Can you explain why the ice melted?
      divide|划分|Divide the circle into four equal parts.
      discover|发现|We may discover a new pattern.
      describe|描述|Describe the shape of the shadow.
      classify|分类|We classify rocks by their properties.
    `),
    sample(9,'观点与证据',`
      evidence|证据|The new evidence supports our idea.
      conclusion|结论|We reached a different conclusion.
      opinion|看法|In my opinion, the plan needs more detail.
      source|来源|Always check the source of a story.
      purpose|目的|The purpose of the survey was clear.
      method|方法|We used a new method to sort the data.
      example|例子|Can you give an example from your life?
      advantage|优势|One advantage of the design is its low cost.
      risk|风险|The team discussed the risk of delay.
      solution|解决办法|The students suggested a simple solution.
      influence|影响|Friends can have a strong influence on us.
      detail|细节|One small detail changed the whole story.
      background|背景|The article gives some background on the project.
      debate|辩论|The debate lasted nearly an hour.
    `)
  ]);

  const headings={
    en:['en','english','word','words','englishword','term','单词','英文','英语','英语单词','英文单词','英文词组','词条','单词/短语','英文/短语'],
    zh:['zh','cn','chinese','meaning','translation','中文','汉语','翻译','词义','释义','中文意思','中文释义','中文含义','中文翻译'],
    hint:['hint','example','examplesentence','sentence','note','例句','示例','示例句','提示','提示语','教师提示','备注','例句/提示','提示/例句','英文例句']
  };
  function heading(value) {
    const normalized=fold(value).replace(/[()（）\s*]/g,'').replace(/可选|必填|optional/g,'');
    return Object.keys(headings).find(k=>headings[k].includes(normalized));
  }

  // 先识别引号中的内容，避免例句里的标点、制表符或换行被错当作分隔符。
  function readRows(input){
    const source=String(input??'').replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    const records=[];
    let tokens=[],value='',close='',start=1,line=1,tabbed=false;
    const push=sep=>{tokens.push({value,sep});value='';};
    const finish=()=>{
      push('');
      if(tokens.some(t=>t.value.trim()))records.push(tokens);
      tokens=[];tabbed=false;
    };
    for(let i=0;i<source.length;i++){
      const ch=source[i];
      if(close){
        if(ch===close){
          if(source[i+1]===close){value+=close;i++;}
          else close='';
        }else{value+=ch;if(ch==='\n')line++;}
      }else if((ch==='"'||ch==='“'||ch==='＂')&&(!value||(tabbed&&!value.trim()))){
        close=ch==='“'?'”':ch;start=line;
      }else if(ch==='\n'){finish();line++;}
      // 识别到制表符后，本行仅以制表符分列，保留例句里的空格、逗号和引号。
      else if(ch==='\t'){tabbed=true;push(ch);}
      else if(!tabbed&&(ch===','||ch==='，'||/\s/.test(ch)))push(ch);
      else value+=ch;
    }
    if(close)throw new Error('第 '+start+' 行有未闭合的引号，请补全后再导入。');
    finish();
    return records;
  }

  function fieldsOf(tokens){
    const tabbed=tokens.some(t=>t.sep==='\t');
    const comma=tokens.findIndex(t=>t.sep===','||t.sep==='，');
    // “take care 小心 Take care, Tom.” 中的逗号属于例句。
    const first=tokens.findIndex(t=>t.value.trim());
    const isSpaced=comma>first&&first>=0&&tokens.slice(first+1,comma+1).some(t=>/\p{Script=Han}/u.test(t.value));
    const separator=tabbed?'\t':comma>=0&&!isSpaced?tokens[comma].sep:'';
    let field='';
    const fields=[];
    for(const {value,sep} of tokens){
      field+=value;
      if(!sep||(separator?sep===separator:/\s/.test(sep))){
        if(separator||field.trim())fields.push(separator?field:field.trim());
        field='';
      }else field+=sep;
    }
    if(!separator){
      // 空格文本用首次出现的中文列切分，因而英文短语无需另加引号。
      const at=fields.findIndex(s=>/\p{Script=Han}/u.test(s));
      if(at<0&&!(fields.some(t=>heading(t)==='en')&&fields.some(t=>heading(t)==='zh'))){
        return {fields:[fields.join(' ')],separator};
      }
      if(at>0)return {fields:[fields.slice(0,at).join(' '),fields[at],...fields.slice(at+1)],separator};
    }
    return {fields,separator};
  }

  function parse(text){
    const rows=readRows(text).map(fieldsOf);
    if(!rows.length)return [];
    const names=rows[0].fields.map(heading);
    const header=names.includes('en')&&names.includes('zh');
    const en=header?names.indexOf('en'):0;
    const zh=header?names.indexOf('zh'):1;
    const hints=header?names.flatMap((k,i)=>k==='hint'?[i]:[]):[];
    return rows.slice(header?1:0).map(({fields,separator})=>{
      if(!separator&&fields.length===1&&/\p{Script=Han}/u.test(fields[0]))return {en:'',zh:fields[0],hint:''};
      // 两列标题之后也允许增加例句。未加引号的例句尽量保留原有标点。
      const hint=header&&names.length>2&&!(hints.length===1&&hints[0]===names.length-1)
        ?hints.map(i=>fields[i]).filter(Boolean).join(' ')
        :fields.slice(hints[0]??2).join(separator||' ');
      return {en:(fields[en]||'').trim(),zh:(fields[zh]||'').trim(),hint:hint.trim()};
    });
  }

  function csv(words){
    function field(value){
      let s=String(value??'');
      // 表格程序会执行双引号中的公式。探测时还要跳过隐藏字符、空白及全角符号。
      const first=s.normalize('NFKC').replace(/^[\s\p{Cc}\p{Cf}]+/u,'');
      if(/^[=+@\-]/.test(first)||/^[\t\r\n]/.test(s))s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    }
    return '\uFEFFen,zh,hint\r\n'+words.map(w=>[w.en,w.zh,w.hint].map(field).join(',')+'\r\n').join('');
  }

  // 小型易混词提示表只给出线索，具体词义仍由老师结合语境判断。
  const similar=new Map();
  for(const list of [
    'bike bicycle', 'big large', 'small little tiny', 'quick fast rapid', 'start begin',
    'end finish', 'glad happy pleased', 'beautiful pretty', 'clever smart', 'child kid',
    'photo photograph', 'store shop', 'sick ill', 'autumn fall', 'soccer football',
    'movie film', 'color colour', 'favorite favourite', 'center centre', 'theater theatre',
    'plane airplane aeroplane', 'dad father', 'mom mum mother', 'pupil student',
    'rabbit bunny', 'sofa couch', 'gift present', 'quiet silent', 'near close',
    '自行车 单车 脚踏车', '开始 开端 起始', '结束 完成', '高兴 开心 快乐 愉快',
    '快 迅速 快速', '聪明 机灵', '漂亮 美丽 好看', '礼物 礼品', '照片 相片',
    '大的 巨大 大', '商店 店铺', '小孩 儿童 孩子', '学生 学童', '秋天 秋季',
    '妈妈 母亲', '爸爸 父亲', '图书 书 书本', '西红柿 番茄', '土豆 马铃薯',
    '奶酪 芝士 干酪', '橡皮 橡皮擦', '电影 影片', '桥梁 桥', '河流 河',
    '出租车 的士', '公共汽车 公交车 巴士', '饭店 餐厅 餐馆'
  ])for(const s of list.split(' '))similar.set(s,list);
  const ambiguous=new Set('bank bat light right left kind spring watch bear date fly train ring minute match orange glass point letter change mean park field record'.split(' '));
  const distinct=s=>Array.from(new Set(fold(s).split(/[,、;／/|]+/u).map(t=>t.trim()).filter(Boolean)));
  function senseKeys(w) {
    return ['en','zh'].flatMap(lang=>distinct(w?.[lang]).map(t=>{
      const stem=lang==='zh'?t.replace(/\s+/g,'').replace(/的$/,'')||t:t;
      return lang+':'+(similar.get(stem)||stem);
    }));
  }
  function conflict(a,b){
    const keys=new Set(senseKeys(a));
    return senseKeys(b).some(k=>keys.has(k));
  }

  function validate(input){
    const words=[],errors=[],warnings=[];
    const seen={en:new Map(),zh:new Map()}, senses=new Map();
    const error=(index,message)=>errors.push({index,message});
    const warn=(index,message)=>warnings.push({index,message});
    const names={en:'英文',zh:'中文',hint:'例句或提示'};
    if(!Array.isArray(input))return {words,errors:[{index:-1,message:'请先导入或填写词表。'}],warnings};
    input.forEach((raw,index)=>{
      const word=cleanWord(raw);
      if(!word.en&&!word.zh&&!word.hint)return;
      const start=errors.length;
      for(const field of ['en','zh','hint']){
        const text=word[field],label=names[field];
        if(field!=='hint'&&!text)error(index,'请填写'+label+'。');
        if([...text].length>limits[field])error(index,label+'最多 '+limits[field]+' 个字符。');
        if(field==='hint'||!text)continue;
        const id=field==='en'?fold(text):fold(text).replace(/\s+/g,'');
        if(seen[field].has(id))error(index,label+'与第 '+(seen[field].get(id)+1)+' 行重复，请保留一处或改成含义明确的不同词条。');
      }
      if(errors.length!==start)return;
      const keys=senseKeys(word);
      const match=keys.find(k=>senses.has(k));
      if(match)warn(index,'与第 '+(senses.get(match)+1)+' 行可能同义或释义重叠，请核对选项。');
      if(distinct(word.zh).length>1||distinct(word.en).length>1){
        warn(index,'含有多个词或释义，建议一行只保留本次考查的意思。');
      }else if(ambiguous.has(fold(word.en))&&!word.hint){
        warn(index,'这个英文词有多种常见含义，可补充例句帮助区分。');
      }
      if(!/[a-z]/i.test(word.en.normalize('NFKC'))||!/\p{Script=Han}/u.test(word.zh)){
        warn(index,'请核对英文和中文是否分列正确。');
      }
      for(const k of keys)if(!senses.has(k))senses.set(k,index);
      seen.en.set(fold(word.en),index);
      seen.zh.set(fold(word.zh).replace(/\s+/g,''),index);
      words.push(word);
    });
    if(words.length<4)error(-1,'四选一至少需要 4 组不同的词，当前有效 '+words.length+' 组。');
    return {words,errors,warnings};
  }

  const safeId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id)&&
    !id.startsWith('sample-')&&id!=='embedded';
  function read(strict){
    let raw;
    try{raw=window.localStorage.getItem(key);}
    catch{
      if(strict)throw new Error('浏览器未允许访问本机词表，请允许本地存储，或先导出 CSV 备份。');
      return [];
    }
    if(raw==null)return [];
    try{
      const books=JSON.parse(raw);
      if(!Array.isArray(books)||books.some(b=>!safeId(b?.id)||typeof b.name!=='string'||
        !Number.isInteger(b.grade)||b.grade<1||b.grade>9||!Array.isArray(b.words)||
        b.words.some(w=>typeof w?.en!=='string'||typeof w.zh!=='string'||typeof w.hint!=='string')))throw new Error();
      return books;
    }catch{
      if(strict)throw new Error('本机词表数据异常，已停止覆盖。请先导出当前编辑的 CSV 备份。');
      return [];
    }
  }
  function write(books){
    try{window.localStorage.setItem(key,JSON.stringify(books));}
    catch(e){
      if(e?.name==='QuotaExceededError')throw new Error('本机存储空间不足，词表未更新。请先导出 CSV 备份。');
      throw new Error('无法更新本机词表，请检查浏览器存储权限，或先导出 CSV 备份。');
    }
  }
  function save(entry){
    const name=tidy(entry?.name),grade=Number(entry?.grade);
    if(!name||[...name].length>limits.name)throw new Error('请填写 1 至 '+limits.name+' 个字符的词表名。');
    if(!Number.isInteger(grade)||grade<1||grade>9)throw new Error('请选择一至九年级。');
    const {words,errors}=validate(entry.words);
    if(errors.length){
      const {index,message}=errors[0];
      throw new Error((index<0?'':'第 '+(index+1)+' 行，')+message);
    }
    const books=read(true);
    const id=safeId(entry.id)?entry.id:'local-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    const book={id,name,grade,words};
    write([book,...books.filter(b=>b.id!==id)]);
    return book;
  }
  function remove(id){
    if(!safeId(id))return false;
    const books=read(true);
    const keep=books.filter(b=>b.id!==id);
    if(keep.length===books.length)return false;
    write(keep);
    return true;
  }
  window.WordBank=Object.freeze({samples,parse,validate,csv,all:()=>read(false),save,remove,conflict,limits});
})();
