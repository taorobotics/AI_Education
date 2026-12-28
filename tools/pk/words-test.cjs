// node --test tools/pk/words-test.cjs
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window={};
require('../../src/pk-words.js');
const bank=window.WordBank;
const word=(en,zh,hint='')=>({en,zh,hint});

test('原创示范按年级分组，所有例句和互译选项完整',()=>{
  assert.deepEqual(bank.samples.map(s=>s.grade),[1,2,3,4,5,6,7,8,9]);
  assert.equal(new Set(bank.samples.map(s=>s.id)).size,bank.samples.length);
  for(const {words} of bank.samples){
    assert.ok(words.length>=12&&words.length<=16);
    assert.ok(words.every(w=>w.hint.toLowerCase().includes(w.en)));
    assert.deepEqual(bank.validate(words),{words,errors:[],warnings:[]});
    assert.deepEqual(bank.parse(bank.csv(words)),words);
    for(let i=0;i<words.length;i++){
      for(let j=0;j<i;j++)assert.equal(bank.conflict(words[i],words[j]),false);
    }
  }
});

test('解析 CSV 的 BOM、转义引号、逗号、跨行例句和空白记录',()=>{
  assert.deepEqual(bank.parse('\uFEFF英文,中文,可选提示\r\n"ice cream","冰淇淋","I said, ""yes""!\r\nIt is cold."\r\n\r\napple,苹果,Try it, Lily.'),
    [word('ice cream','冰淇淋','I said, "yes"!\nIt is cold.'),word('apple','苹果','Try it, Lily.')]);
  assert.throws(()=>bank.parse('a,甲\nb,乙,"no end'),/第 2 行.*未闭合/);
  assert.deepEqual(bank.parse('  中文, 英文, 例句, 教师提示, 单元名\r苹果,apple,An apple.,跟读,第2课'),
    [word('apple','苹果','An apple. 跟读')]);
});

test('支持电子表格粘贴、中文逗号、短语及空白分列',()=>{
  assert.deepEqual(bank.parse('English\tChinese\tHint\nturn left\t左转\tTurn left, please.\n\t桥\nbook\t\tRead.'),
    [word('turn left','左转','Turn left, please.'),word('','桥'),word('book','','Read.')]);
  assert.deepEqual(bank.parse('“go home”，“回家”，“快，回家吧。”\napple，苹果'),
    [word('go home','回家','快，回家吧。'),word('apple','苹果')]);
  assert.deepEqual(bank.parse('英文 中文 例句\nget up  起床   Get up, Tom!\n"look up" 查阅 "Please look it up."\ngood morning\n桥'),
    [word('get up','起床','Get up, Tom!'),word('look up','查阅','Please look it up.'),word('good morning',''),word('','桥')]);
});

test('TSV 保留例句内部的引号，只在列首解析整列引用',()=>{
  const input='bridge\t桥梁\tShe said, "Cross the bridge."\n'+
    'sea\t大海\t读一读：“海”，再说 “sea”。\n'+
    'river\t河流\t"She said, ""Look at the river.""\tRead it."\n'+
    'forest,森林,"A green, quiet forest."';
  assert.deepEqual(bank.parse(input),[
    word('bridge','桥梁','She said, "Cross the bridge."'),
    word('sea','大海','读一读：“海”，再说 “sea”。'),
    word('river','河流','She said, "Look at the river."\tRead it.'),
    word('forest','森林','A green, quiet forest.')
  ]);
});

test('按原数组索引报告错误，不用空行或重复项凑足四组',()=>{
  const result=bank.validate([word('  APPLE  ',' 苹果 '),{},word('ａｐｐｌｅ','果子'),word('pear','苹果'),
    word('','梨'),word('orange',''),word('a'.repeat(49),'过长'),word('egg','鸡蛋')]);
  assert.deepEqual(result.words,[word('APPLE','苹果'),word('egg','鸡蛋')]);
  assert.deepEqual(result.errors.map(e=>e.index),[2,3,4,5,6,-1]);
  assert.match(result.errors.at(-1).message,/至少需要 4/);
  assert.equal(bank.validate([]).errors[0].index,-1);
  assert.equal(bank.validate([word('a','甲'.repeat(33),'b'.repeat(201))]).errors.length,3);
});

test('同义、多义与交叠释义发出核对提示',()=>{
  const v=bank.validate([word('big','巨大的'),word('large','大的'),word('bank','银行'),word('shore','岸边、岸')]);
  assert.equal(v.errors.length,0);
  assert.deepEqual(v.warnings.map(w=>w.index),[1,2,3]);
  assert.ok(bank.conflict(word('bike','自行车'),word('bicycle','脚踏车')));
  assert.ok(bank.conflict(word('bank','岸边；银行'),word('shore','岸边')));
  assert.equal(bank.conflict(word('red','红色'),word('blue','蓝色')),false);
});

test('CSV 使用 UTF-8 BOM 和 CRLF，并保护公式起始字符',()=>{
  for(const formula of ['=1+2','-1','+1','@test','\t=10','\r=10','\n=10','\u200B ＝3']){
    const csv=bank.csv([word(formula,formula,formula)]);
    assert.ok(csv.startsWith('\uFEFFen,zh,hint\r\n'));
    assert.equal((csv.match(/"'/g)||[]).length,3);
  }
  const raw=word('x','甲','She said, "Let’s go!"');
  assert.deepEqual(bank.parse(bank.csv([raw])),[raw]);
});

test('新建、覆盖、删除和示范隔离，存储错误不冒充保存成功',()=>{
  const demo=bank.samples[0];
  const memory=new Map();
  window.localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
  assert.deepEqual(bank.all(),[]);
  const saved=bank.save({...demo,privateField:'do not retain'});
  assert.notEqual(saved.id,demo.id);
  assert.ok(!('privateField' in saved));
  assert.deepEqual(bank.all(),[saved]);
  const changed=bank.save({...saved,name:'自建词表'});
  assert.deepEqual(bank.all(),[changed]);
  assert.equal(bank.remove(demo.id),false);
  assert.equal(bank.remove(saved.id),true);
  assert.deepEqual(bank.all(),[]);
  assert.throws(()=>bank.save({...demo,words:[]}),/至少需要/);
  window.localStorage={getItem:()=>'{broken',setItem:()=>assert.fail('不应覆盖损坏的存储')};
  assert.throws(()=>bank.save(demo),/数据异常/);
  window.localStorage={getItem:()=>null,setItem:()=>{throw {name:'QuotaExceededError'};}};
  assert.throws(()=>bank.save(demo),/存储空间不足/);
  Object.defineProperty(window,'localStorage',{get(){throw new Error('denied');}});
  assert.deepEqual(bank.all(),[]);
  assert.throws(()=>bank.save(demo),/未允许访问/);
});
