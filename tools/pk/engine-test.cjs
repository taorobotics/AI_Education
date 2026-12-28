'use strict';
// Run with node --test tools/pk/engine-test.cjs. The clock never sleeps.
const test=require('node:test');
const assert=require('node:assert/strict');
const original=Object.getOwnPropertyDescriptor(globalThis,'performance');
let now=0;
Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>now}});
globalThis.window={};
require('../../src/pk-engine.js');
const {PKGame}=window;
test.after(()=>{Object.defineProperty(globalThis,'performance',original);delete globalThis.window});
test.beforeEach(()=>{now=0});
const words=[
  ['fox','狐狸'],['pig','猪'],['cat','猫'],['dog','狗'],['sheep','羊'],
  ['ant','蚂蚁'],['panda','熊猫'],['snake','蛇'],['duck','鸭'],['fish','鱼']
].map(([en,zh],i)=>({en,zh,hint:'提示 '+i}));
const game=props=>new PKGame({words,seed:412,...props});
function answer(g,a=true,b=true){
  const {correct}=g.state().question;
  assert(g.choose(0,(correct[0]+Number(!a))%4));
  assert(g.choose(1,(correct[1]+Number(!b))%4));
  assert.equal(g.state().phase,'reveal');
}
function questionOK(q){
  assert.deepEqual(q.word,words[q.index]);
  assert.equal(q.prompt,q.word[q.direction]);
  const right=q.word[q.direction==='en'?'zh':'en'];
  for(let i=0;i<2;i++){
    const row=q.options[i];
    assert.equal(row.length,4);
    assert.equal(new Set(row).size,4);
    assert.equal(row[q.correct[i]],right);
    assert(row.every(s=>words.some(w=>[w.en,w.zh].includes(s))));
  }
  assert.deepEqual(q.options[0].slice().sort(),q.options[1].slice().sort());
  assert(q.options[0].every((text,i)=>q.options[1][i]!==text));
}

test('默认配置、双方独立锁定，只有揭晓才得分',()=>{
  const g=game();
  assert.deepEqual(g.state(),{phase:'ready',round:1,total:8,scores:[0,0],remaining:12000,
    question:null,picks:[null,null],history:[]});
  assert(!g.next()&&!g.pause()&&!g.resume()&&!g.skip()&&!g.finish()&&!g.tiebreak()&&!g.choose(0,0));
  now=60000;
  assert(g.start()&&!g.start());
  const q=g.state().question;
  assert.equal(g.state().remaining,12000);
  assert(g.choose(1,q.correct[1]));
  assert(!g.choose(1,(q.correct[1]+1)%4));
  assert(!g.choose(0,-1)&&!g.choose(0,4)&&!g.choose(0,1.1)&&!g.choose('0',0)&&!g.choose(2,2));
  assert.deepEqual(g.state().scores,[0,0]);
  assert.deepEqual(g.state().picks,[null,q.correct[1]]);
  assert.equal(g.state().history.length,0);
  assert(!g.next());
  assert(g.choose(0,q.correct[0]));
  assert(!g.choose(1,q.correct[1]));
  assert.deepEqual(g.state().scores,[1,1]);
  assert.deepEqual(g.state().history,[{question:q,picks:q.correct,ok:[true,true]}]);
  assert(g.next()&&!g.next());
  assert.equal(g.state().round,2);
  assert.deepEqual(g.state().picks,[null,null]);
});
test('交替顺序、固定种子、确定性重放、无放回与两队同题异序',()=>{
  for(const seed of [0,'第一课',...Array.from({length:60},(_,i)=>i+1)]){
    const g=game({seed,count:30,direction:'mixed'}),plan=g.plan();
    assert.equal(plan.length,words.length);
    assert.equal(new Set(plan.map(q=>q.index)).size,plan.length);
    assert.deepEqual(plan,game({seed,count:30,direction:'mixed'}).plan());
    g.start();
    for(const [i,q] of plan.entries()){
      questionOK(q);
      assert.equal(q.direction,i%2?'zh':'en');
      assert.deepEqual(g.state().question,q);
      answer(g,true,i%2===0);
      assert(g.next());
    }
    assert.equal(g.state().phase,'finished');
    assert.deepEqual(g.state().scores,[10,5]);
    assert(!g.tiebreak());
  }
});
test('随机函数优先于种子，即使常量随机数也能完成出题',()=>{
  for(const r of [0,.5,.999999]){
    const a=game({random:()=>r,seed:1,direction:'zh'}).plan();
    const b=game({random:()=>r,seed:2,direction:'zh'}).plan();
    assert.deepEqual(a,b);
    a.forEach(questionOK);
  }
});
test('可选的同义检测优先用无冲突词，只有四组词时仍能准备一份供老师检查的题单',()=>{
  window.WordBank={conflict:(a,b)=>['fox','pig'].includes(a.en)&&['fox','pig'].includes(b.en)};
  try{
    const config={targets:[0],direction:'zh',random:()=>0};
    assert(!game(config).plan()[0].options[0].includes('pig'));
    const q=game({...config,words:words.slice(0,4)}).plan()[0];
    assert(q.options[0].includes('pig'));
    questionOK(q);
  } finally {delete window.WordBank}
});
test('教师替换干扰项，两侧同步，题序和答案位置不变',()=>{
  for(const direction of ['en','zh']){
    const g=game({direction});
    const q=g.plan()[1],key=direction==='en'?'zh':'en',slot=(q.correct[1]+1)%4;
    const id=words.findIndex(w=>!q.options[1].includes(w[key]));
    const old=q.options[1][slot];
    assert(!g.setDistractor(0,1,slot,id)&&!g.setDistractor(20,1,slot,id));
    assert(!g.setDistractor(2,1,slot,q.index)&&!g.setDistractor(2,1,q.correct[1],id));
    assert(!g.setDistractor(2,5,slot,id)&&!g.setDistractor(2,1,4,id)&&!g.setDistractor(2,1,slot,-1));
    assert(g.setDistractor(2,1,slot,id));
    assert(!g.setDistractor(2,1,slot,id));
    const after=g.plan()[1];
    assert.equal(after.options[1][slot],words[id][key]);
    assert.equal(after.options[0][q.options[0].indexOf(old)],words[id][key]);
    assert.deepEqual(after.correct,q.correct);
    assert.equal(q.options[1][slot],old);
    questionOK(after);
    g.start();answer(g);g.next();
    assert.deepEqual(g.state().question,after);
    assert(!g.setDistractor(2,1,slot,words.findIndex(w=>w[key]===old)));
  }
});
test('暂停保留剩余时间与选择，恢复后精确截止，重复 tick 不会重复计分',()=>{
  const g=game({seconds:2,count:2});
  g.start();now=399.75;
  g.choose(0,g.state().question.correct[0]);
  assert(g.pause()&&!g.pause());
  now+=59000;
  assert(!g.tick()&&!g.choose(1,1));
  assert.equal(g.state().remaining,1601);
  assert(g.resume()&&!g.resume());
  now+=1600;
  assert.equal(g.state().remaining,1);
  assert(!g.tick());
  now+=.25;
  assert(g.tick()&&!g.tick());
  assert.equal(g.state().remaining,0);
  assert.deepEqual(g.state().scores,[1,0]);
  assert.equal(g.state().history[0].picks[1],null);
  g.next();now+=2001;
  assert(!g.choose(1,g.state().question.correct[1]));
  assert.deepEqual(g.state().history[1].ok,[false,false]);
  assert(g.next());
  assert.equal(g.state().phase,'finished');
});
test('最后一刻暂停不会冻结已经过期的题',()=>{
  const g=game();g.start();now=12000;
  assert(!g.pause());
  assert.equal(g.state().phase,'reveal');
  assert.deepEqual(g.state().history[0].picks,[null,null]);
});
test('无限计时、单词重赛与干扰项从完整词表补足',()=>{
  const g=game({targets:[7,7],seconds:0});
  assert.equal(g.state().total,1);
  g.start();now=1e8;
  assert.equal(g.state().remaining,null);
  assert(!g.tick()&&g.pause()&&g.resume());
  assert.equal(g.state().remaining,null);
  assert.equal(g.state().question.index,7);
  questionOK(g.state().question);answer(g,false,true);g.next();
  assert.deepEqual(g.missed(),[7]);assert(!g.tiebreak());
  assert.equal(g.state().remaining,null);
});
test('跳过整题撤销已得分，优先补题，无备用时缩短并保留交替顺序',()=>{
  const g=game({targets:[2,4,6,8],count:3,direction:'mixed'});
  const planned=g.plan();
  g.start();answer(g);assert(g.skip());
  assert.equal(g.state().history.length,0);
  assert.deepEqual(g.state().scores,[0,0]);
  assert.equal(g.state().total,3);
  assert(!planned.some(q=>q.index===g.state().question.index));
  assert.equal(g.state().round,1);
  g.choose(0,1);g.pause();assert(g.skip());
  assert.equal(g.state().phase,'paused');
  assert.equal(g.state().total,2);
  assert.deepEqual(g.state().picks,[null,null]);
  assert.equal(g.state().question.index,planned[1].index);
  assert.equal(g.state().question.direction,'en');
  questionOK(g.state().question);
  g.resume();answer(g,true,false);g.next();
  assert.equal(g.state().question.direction,'zh');
  questionOK(g.state().question);
  assert(g.skip());
  assert.equal(g.state().phase,'finished');
  assert.equal(g.state().total,1);
  assert.deepEqual(g.state().scores,[1,0]);
});
test('全部跳过和空错词列表都能结束',()=>{
  for(const targets of [[],[1,2,3]]){
    const g=game({targets,count:1});
    g.start();
    for(const i of targets)assert(g.skip(),String(i));
    assert.equal(g.state().phase,'finished');
    assert.equal(g.state().total,0);
    assert.equal(g.state().round,0);
    assert.deepEqual(g.review(),[]);
    assert(!g.tiebreak()&&!g.skip());
  }
});
test('提前结算只保留已揭晓题，平分加赛可重复，获胜后锁定',()=>{
  const g=game({count:3});
  g.start();answer(g);g.next();
  g.choose(0,g.state().question.correct[0]);g.pause();
  assert(g.finish()&&!g.finish());
  assert.deepEqual(g.state().scores,[1,1]);
  assert.equal(g.state().total,1);
  assert(g.tiebreak()&&!g.tiebreak());
  assert.equal(g.state().round,2);
  answer(g,false,false);g.next();assert(g.tiebreak());
  answer(g,false,true);g.next();
  assert.deepEqual(g.state().scores,[1,2]);assert(!g.tiebreak());
});
test('无备用词的加赛保持重赛范围，回顾按词去重，双方错词优先',()=>{
  const g=game({targets:[1,3,5]});
  const [a,b,c]=g.plan();
  g.start();answer(g,false,true);g.next();answer(g,true,false);g.next();answer(g,false,false);g.next();
  assert.deepEqual(g.missed(),[c.index,a.index,b.index]);
  assert(g.tiebreak());
  assert([a.index,b.index].includes(g.state().question.index));
  answer(g,false,false);g.next();
  assert.equal(g.missed().length,3);
  const single=game({targets:[4]});
  single.start();answer(single);single.next();assert(single.tiebreak());
  assert.equal(single.state().question.index,4);
});
test('输入异常会给出提示，外部修改快照不影响赛事',()=>{
  for(const props of [{words:words.slice(0,3)},{count:0},{seconds:-1},{direction:'xx'},{targets:[-1]},
    {words:[...words,{en:'ＦＯＸ',zh:'新词'}]},{words:[...words,{en:'kitty',zh:'猫'}]},
    {words:[...words,{en:'',zh:'空'}]}])assert.throws(()=>game(props));
  const g=game();g.start();answer(g);
  const snap=g.state();
  snap.scores[0]=100;snap.history.length=0;snap.picks[0]=null;g.plan().pop();
  assert.throws(()=>{snap.question.options[0][0]='changed'});
  assert.equal(g.state().scores[0],1);
  assert.equal(g.state().history.length,1);
  assert.equal(g.plan().length,8);
});
