/* 单词飞行赛。宿主负责按键、失焦暂停和刷新，计时只读单调时钟。 */
(() => {
  'use strict';
  const {freeze}=Object;
  const validIndex=(n,size)=>Number.isInteger(n)&&n>=0&&n<size;
  const normalized=s=>s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
  const other=direction=>direction==='en'?'zh':'en';
  // 四个位置的全部错排，等概率选取，避免总能用同一个旋转规则推断另一侧答案。
  const layouts=[[1,0,3,2],[1,2,3,0],[1,3,0,2],[2,0,3,1],[2,3,0,1],[2,3,1,0],
    [3,0,1,2],[3,2,0,1],[3,2,1,0]];

  // 课件可携带种子，在不同设备上重放相同的洗牌结果。
  function seeded(seed){
    let state=2166136261;
    for(const c of String(seed))state=Math.imul(state^c.codePointAt(0),16777619);
    return ()=>{
      state=(state+0x6D2B79F5)>>>0;
      let x=Math.imul(state^(state>>>15),state|1);
      x^=x+Math.imul(x^(x>>>7),x|61);
      return ((x^(x>>>14))>>>0)/4294967296;
    };
  }
  function question(word,index,direction,options,correct){
    return freeze({word,index,direction,prompt:word[direction],
      options:freeze(options.map(row=>freeze(row))),correct:freeze(correct)});
  }

  class PKGame {
    #words;
    #direction;
    #random;
    #duration;
    #deadline=0;
    #left;
    #phase='ready';
    #plan;
    #queue=[];
    #reserve;
    #question=null;
    #scores=[0,0];
    #picks=[null,null];
    #history=[];
    #total;

    constructor({words,count=8,seconds=12,direction='en',targets,random,seed}={}){
      if(!Array.isArray(words)||words.length<4)throw new RangeError('至少需要 4 组不同的中英文词。');
      if(!Number.isSafeInteger(count)||count<1)throw new RangeError('题数应为正整数。');
      if(!Number.isFinite(seconds)||seconds<0||!Number.isFinite(seconds*1000))throw new RangeError('限时应为非负秒数。');
      if(!['en','zh','mixed'].includes(direction))throw new RangeError('请选择英译中、中译英或交替。');
      this.#random=random??(seed==null?Math.random:seeded(seed));
      this.#direction=direction;
      this.#duration=seconds===0?null:seconds*1000;
      this.#left=this.#duration;
      const seen={en:new Set(),zh:new Set()};
      this.#words=Array.from(words,(w,i)=>{
        for(const key of ['en','zh']){
          if(typeof w?.[key]!=='string'||!w[key].trim())throw new Error('第 '+(i+1)+' 组中英文不完整。');
          const value=normalized(w[key]);
          if(seen[key].has(value))throw new Error('第 '+(i+1)+' 组的'+(key==='en'?'英文':'中文')+'与前面的词重复。');
          seen[key].add(value);
        }
        return freeze({...w,en:w.en.trim(),zh:w.zh.trim()});
      });
      const indices=targets==null?this.#words.map((_,i)=>i):[...new Set(targets)];
      if(indices.some(i=>!validIndex(i,words.length)))throw new RangeError('重赛词的索引无效。');
      this.#reserve=this.#shuffle(indices);
      this.#total=Math.min(count,indices.length);
      this.#plan=this.#reserve.splice(0,this.#total).map((index,i)=>this.#make(index,i));
    }
    #roll(n){
      const r=this.#random();
      if(!(r>=0&&r<1))throw new RangeError('随机数应在 0 与 1 之间，不含 1。');
      return Math.floor(r*n);
    }
    #shuffle(items){
      for(let i=items.length-1;i>0;i--){
        const j=this.#roll(i+1);
        [items[i],items[j]]=[items[j],items[i]];
      }
      return items;
    }
    #forRound(i){
      return this.#direction==='mixed'?(i%2?'zh':'en'):this.#direction;
    }
    #make(index,round){
      // 从全词表无放回抽三项。即使重赛只有一道题，也保留四个选项。
      const ids=[index];
      for(let k=1;k<4;k++){
        let next=this.#roll(this.#words.length-k);
        for(const used of ids.slice().sort((a,b)=>a-b))if(next>=used)next++;
        // 若词表能识别同义词，优先用其他选项。词量不足时保留原抽取结果供老师检查。
        const conflicts=window.WordBank?.conflict;
        if(conflicts){
          for(let j=0;j<this.#words.length;j++){
            const candidate=(next+j)%this.#words.length;
            if(!ids.includes(candidate)&&!ids.some(i=>conflicts(this.#words[i],this.#words[candidate]))){
              next=candidate;
              break;
            }
          }
        }
        ids.push(next);
      }
      const direction=this.#forRound(round);
      const left=this.#shuffle(ids);
      const right=layouts[this.#roll(layouts.length)].map(i=>left[i]);
      const rows=[left,right];
      return question(this.#words[index],index,direction,
        rows.map(row=>row.map(id=>this.#words[id][other(direction)])),
        rows.map(row=>row.indexOf(index)));
    }
    plan(){return this.#plan.slice()}
    setDistractor(round,team,choice,wordIndex){
      if(this.#phase!=='ready'||!Number.isInteger(round)||round<1||round>this.#plan.length||
         !validIndex(team,2)||!validIndex(choice,4)||!validIndex(wordIndex,this.#words.length))return false;
      const q=this.#plan[round-1];
      const row=q.options[team],old=row[choice],replacement=this.#words[wordIndex][other(q.direction)];
      if(choice===q.correct[team]||row.includes(replacement))return false;
      const rows=q.options.map(values=>values.map(v=>v===old?replacement:v));
      this.#plan[round-1]=question(q.word,q.index,q.direction,rows,q.correct);
      return true;
    }
    #ask(paused=false){
      const q=this.#queue.shift();
      if(!q)return this.#close();
      const direction=this.#forRound(this.#history.length);
      this.#question=q;
      if(q.direction!==direction){
        // 无备用题时题号前移。保留教师选好的词和排列，只调整交替方向。
        const translations=new Map(this.#words.map(w=>[w[direction],w[other(direction)]]));
        this.#question=question(q.word,q.index,direction,
          q.options.map(row=>row.map(v=>translations.get(v))),q.correct);
      }
      this.#picks=[null,null];
      this.#left=this.#duration;
      this.#phase=paused?'paused':'asking';
      if(this.#left!==null)this.#deadline=performance.now()+this.#left;
      return true;
    }
    start(){
      if(this.#phase!=='ready')return false;
      this.#queue=this.#plan.slice();
      return this.#ask();
    }
    #remaining(){
      if(this.#duration===null)return null;
      return this.#phase==='asking'?Math.max(0,this.#deadline-performance.now()):this.#left;
    }
    #reveal(left){
      this.#left=left;
      const ok=this.#picks.map((choice,i)=>choice===this.#question.correct[i]);
      this.#history.push(freeze({question:this.#question,picks:freeze(this.#picks.slice()),ok:freeze(ok)}));
      for(let i=0;i<2;i++)if(ok[i])this.#scores[i]++;
      this.#phase='reveal';
    }
    tick(){
      if(this.#phase!=='asking'||this.#remaining()!==0)return false;
      this.#reveal(0);
      return true;
    }
    choose(team,choice){
      if(this.#phase!=='asking')return false;
      const left=this.#remaining();
      if(left===0){this.#reveal(0);return false}
      if(!validIndex(team,2)||!validIndex(choice,4)||this.#picks[team]!==null)return false;
      this.#picks[team]=choice;
      if(this.#picks.every(p=>p!==null))this.#reveal(left);
      return true;
    }
    pause(){
      if(this.#phase!=='asking')return false;
      const left=this.#remaining();
      if(left===0){this.#reveal(0);return false}
      this.#left=left;
      this.#phase='paused';
      return true;
    }
    resume(){
      if(this.#phase!=='paused')return false;
      if(this.#left!==null)this.#deadline=performance.now()+this.#left;
      this.#phase='asking';
      return true;
    }
    skip(){
      if(!['asking','paused','reveal'].includes(this.#phase))return false;
      if(this.#phase==='reveal'){
        const {ok}=this.#history.pop();
        for(let i=0;i<2;i++)if(ok[i])this.#scores[i]--;
      }
      if(this.#reserve.length)this.#queue.unshift(this.#make(this.#reserve.pop(),this.#history.length));
      else this.#total--;
      return this.#ask(this.#phase==='paused');
    }
    next(){
      if(this.#phase!=='reveal')return false;
      return this.#ask();
    }
    #close(){
      this.#phase='finished';
      this.#total=this.#history.length;
      this.#left=this.#duration===null?null:0;
      this.#question=null;
      this.#picks=[null,null];
      return true;
    }
    finish(){
      if(this.#phase==='finished'||this.#phase==='ready')return false;
      this.tick();
      // 尚未揭晓的题不计入成绩，未用过的词可以留给加赛。
      this.#reserve.push(...this.#queue.map(q=>q.index));
      this.#queue=[];
      return this.#close();
    }
    tiebreak(){
      if(this.#phase!=='finished'||!this.#history.length||this.#scores[0]!==this.#scores[1])return false;
      const used=this.#history.map(h=>h.question.index);
      const candidates=[...new Set(used)].filter(i=>i!==used[used.length-1]);
      const index=this.#reserve.pop()??(candidates.length?candidates[this.#roll(candidates.length)]:used[0]);
      this.#queue.push(this.#make(index,this.#history.length));
      this.#total++;
      return this.#ask();
    }
    review(){
      const wrong=new Map();
      for(const row of this.#history){
        const index=row.question.index;
        if(!row.ok.every(Boolean)&&(!wrong.has(index)||!row.ok.some(Boolean)))wrong.set(index,row);
      }
      return [...wrong.values()].sort((a,b)=>Number(a.ok.some(Boolean))-Number(b.ok.some(Boolean)));
    }
    missed(){return this.review().map(h=>h.question.index)}
    state(){
      const remaining=this.#remaining();
      const round=this.#phase==='ready'?Math.min(1,this.#total):
        this.#history.length+Number(this.#phase==='asking'||this.#phase==='paused');
      return {phase:this.#phase,round,total:this.#total,scores:this.#scores.slice(),
        remaining:remaining===null?null:Math.ceil(remaining),question:this.#question,
        picks:this.#picks.slice(),history:this.#history.slice()};
    }
  }
  window.PKGame=PKGame;
})();
