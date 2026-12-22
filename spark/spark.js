'use strict';
const q=s=>document.querySelector(s), el=id=>document.getElementById(id),root=el('main'),mode=new URLSearchParams(location.search).get('mode')||'meal';
const index={
 meal:['食物擂台','🥑','10 题 · 食品冷知识','带皮黄瓜和西瓜，每 100 克谁的水分更多？看准每轮问的指标，选出数值更高的一方。','以 USDA FoodData Central 的具体条目为准。生熟、品种和加工方式都会影响数值。','#d2f4e1','#12614c'],
 light:['反应有多快','⚡','5 轮 · 反应计时','等橙色区域变绿、出现“点我”后，立刻按下。抢跑会重来一轮。','手指、鼠标和屏幕都可能影响成绩。用同一设备比一比更有意思。','#ffedbd','#7e4414'],
 seconds:['藏起来的秒表','⏱️','3 轮 · 时间感','看不到秒表，你能凭感觉停在第 3 秒、第 5 秒和第 8 秒吗？','每轮自己按下开始和停止。试试不看别的钟表，也不数拍子。','#dceaff','#244c9f'],
 shade:['找出异色块','🎨','10 轮 · 色差挑战','一组色块里只有一块与其他不同。找到它，颜色会越来越接近。','屏幕亮度和环境光会影响观察。这是一项趣味挑战。','#ffe2dd','#97321f'],
 grid:['舒尔特方格','🔢','25 格 · 视觉搜索','数字 1 到 25 打乱了。尽快按从小到大的顺序点完，错点不会让数字消失。','点下开始后计时。结果会给出总时间、错点次数和每五个数字的耗时。','#d8f3fc','#155071'],
 ink:['别被字骗了','🖍️','12 题 · 色词干扰','如果“绿”这个字是红色的，请选红色。每轮只看墨色，别念出字义。','每题选一次，答完看正确率和用时。选项的位置始终固定。','#ffdfeb','#882455'],
 flash:['方块快照','📸','6 轮 · 空间记忆','一组方格会亮起两秒。等颜色消失，再点出所有亮过的位置，不需要按顺序。','从 3 个位置开始，最多 8 个。再次点击可以取消，选满后再确认。','#e8e1ff','#513bab'],
 backwards:['倒背如流','🧠','5 轮 · 数字记忆','记住一串数字。它消失后，按相反的顺序输入。比如看到 270，就要输入 072。','从 3 位逐步增加到 7 位。可以使用页面数字键或键盘。','#d3edff','#285d95'],
 scales:['水果天平','⚖️','6 题 · 逻辑推算','每个等式都代表天平两边一样重。根据已知条件，算出最后一组水果的总重量。','每轮重新设定重量。同一轮里，相同图案代表相同重量，单位为克。','#ffecba','#804206']
};
const [title,symbol,label,desc,note,bg,dark]=Object.prototype.hasOwnProperty.call(index,mode)?index[mode]:index.meal;
document.documentElement.style.setProperty('--bg',bg);document.documentElement.style.setProperty('--dark',dark);document.title=title;
const now=()=>performance.now(),rand=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1)),seq=(n,start=0)=>Array.from({length:n},(_,i)=>i+start);
function mix(arr){let a=[...arr];for(let i=a.length-1;i>0;i--){let j=rand(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
const pick=a=>a[rand(0,a.length-1)], total=a=>a.reduce((s,x)=>s+x,0);
function median(values){let a=values.slice().sort((x,y)=>x-y),n=a.length;return n?(a[Math.floor(n/2)]+a[Math.floor((n-1)/2)])/2:0}
const nsec=v=>(v/1000).toFixed(2)+' 秒',stat=(a,b)=>`<div class="row"><span>${a}</span><b>${b}</b></div>`,button=(id,t,c='primary')=>`<button class="${c}" id="${id}">${t}</button>`;
const on=(id,f)=>el(id).onclick=f;
function bind(selector,f){root.querySelectorAll(selector).forEach((b,i)=>b.onclick=()=>f(i,b))}
function lock(selector){root.querySelectorAll(selector).forEach(b=>b.disabled=true)}
let timer,abortTrial,keyHandler,attempts=[];
document.addEventListener('visibilitychange',()=>{if(document.hidden&&abortTrial)abortTrial()});
document.addEventListener('keydown',e=>{if(keyHandler&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)keyHandler(e)});
function view(markup){clearTimeout(timer);abortTrial=keyHandler=null;root.innerHTML=markup;window.scrollTo(0,0)}
function head(i,n,what=title){return `<div class="top"><span>${what}</span><b>${i} / ${n}</b></div><div class="track"><i style="width:${i/n*100}%"></i></div>`}
function intro(){
 attempts=[];
 view(`<div class="hero"><div class="emblem">${symbol}</div></div><div class="kicker">${label}</div><h1>${title}</h1><p>${desc}</p>${button('start','开始挑战')}<div class="note">${note}</div>`);
 on('start',()=>modes[mode]===undefined||!Object.prototype.hasOwnProperty.call(modes,mode)?food():modes[mode]())
}
function pause(f){
 abortTrial=()=>{view(`<div class="surface"><h2>本轮已暂停</h2><p>切换页面时不计成绩，之前的轮次已保留。</p></div>${button('resume','重来这一轮')}`);on('resume',f)}
}
function result(score,text,lines='',extra='',retry=null){
 view(`<div class="surface"><div class="kicker">${title} · 本次成绩</div><div class="result">${score}</div></div><h2 id="conclusion">${text}</h2>${lines?'<div class="list">'+lines+'</div>':''}${extra}${retry?button('practice','再练错题','soft'):''}${button('again','再来一次')}${button('copy','复制成绩','clear')}`);
 on('again',intro);if(retry)on('practice',retry);
 on('copy',async()=>{const t=title+' · '+score+'，'+text;try{await navigator.clipboard.writeText(t);if(el('copy'))el('copy').textContent='已复制成绩'}catch{prompt('长按或选中文字复制',t)}})
}
function next(done,f){root.insertAdjacentHTML('beforeend',button('next',done?'查看成绩':'下一轮'));on('next',f)}
function food(pairs=mix(menuPairs).map(([name,unit,pairs])=>[name,unit,mix(pick(pairs))])){
 let done=[],wrong=[];
 function draw(){
  let i=done.length;
  if(i===pairs.length){
   const count=i-wrong.length;
   result(count+' / '+i,count===i?'这轮的食物比较全答对了！':'答错的 '+wrong.length+' 组可以单独再练',done.map(x=>`<div class="record"><b class="${x.good?'good':'bad'}">${x.good?'✓':'×'} ${x.name}</b>　${x.a} ＞ ${x.b}<small>${x.info}</small></div>`).join(''),'<p class="sources">数据来自 USDA FoodData Central。按可食部每 100 克比较，编号可在 FoodData Central 查询。不同产品的实际数值可能不同。</p>',wrong.length?()=>food(mix(wrong).map(([n,u,p])=>[n,u,mix(p)])):null);return
  }
  const [name,unit,items]=pairs[i],right=Number(items[1][2]>items[0][2]);
  view(head(i+1,pairs.length)+'<div class="kicker">同样是 100 克</div><h2>哪种食物的'+name+(name==='能量'?'':'含量')+'更高？</h2><div class="actions">'+items.map(([emoji,food])=>`<button class="tileFood"><strong>${emoji}</strong>${food}<span class="value"></span></button>`).join('')+'</div><div id="fact" aria-live="polite"><p>请选择一种食物。</p></div>');
  bind('.tileFood',(chosen,b)=>{
   const good=chosen===right;lock('.tileFood');
   if(!good){b.classList.add('btnNo');wrong.push(pairs[i])}
   root.querySelectorAll('.tileFood')[right].classList.add('btnOk');
   root.querySelectorAll('.value').forEach((s,j)=>s.textContent=items[j][2]+' '+unit);
   const first=items[right],second=items[1-right],diff=Number((first[2]-second[2]).toFixed(3));
   const info=first[1]+' '+first[2]+' '+unit+'（FDC '+first[3]+'） · '+second[1]+' '+second[2]+' '+unit+'（FDC '+second[3]+'）';
   done.push({name,good,a:first[1],b:second[1],info});
   el('fact').innerHTML=`<div class="note"><b class="${good?'good':'bad'}">${good?'答对了':'这次猜反了'}</b>　${first[1]}比${second[1]}多 ${diff} ${unit}。<div class="sources">${info}</div></div>`;
   next(i===pairs.length-1,draw)
  })
 }draw()
}
function timed(kind){
 const reaction=kind==='light',targets=reaction?[0,0,0,0,0]:[3,5,8],scores=[];let falseStart=0;
 function draw(){
  let i=scores.length,target=targets[i],num=targets.length;
  if(i===num){
   if(reaction)result(Math.round(median(scores))+' 毫秒','五轮的中位数，最快 '+Math.round(Math.min(...scores))+' 毫秒',scores.map((x,j)=>stat('第 '+(j+1)+' 轮',Math.round(x)+' 毫秒')).join(''),'<p>抢跑 '+falseStart+' 次，抢跑轮次没有计入用时。</p>');
   else result(nsec(total(scores.map((v,k)=>Math.abs(v-1000*targets[k])))/num),'三轮平均绝对误差',scores.map((v,k)=>stat('目标 '+targets[k]+' 秒 · 实际 '+nsec(v),timing(v-targets[k]*1000))).join(''));return
  }
  view(head(i+1,num)+`<button id="pad" class="pad" aria-label="开始本轮"></button><p id="note"></p>`);
  const pad=el('pad');let step='ready',start;
  function state(c,icon,t,u){pad.className='pad '+c;pad.innerHTML=`<span>${icon}</span><strong>${t}</strong><small>${u}</small>`;pad.setAttribute('aria-label',t)}
  function ready(){state('',symbol,reaction?'准备好了':'目标 '+target+' 秒',reaction?'按一下，等变绿再按':'按一下开始计时，再按停止');el('note').textContent=reaction?'绿灯会在随机时间亮起。':'计时期间不会显示读数。'}
  function tap(){
   if(step==='ready'){
    pause(draw);
    if(reaction){
     step='hold';state('wait','⏳','先别点','等绿色信号出现');timer=setTimeout(()=>{step='go';state('go','⚡','点我！','现在按下');start=now()},rand(1200,3700))
    }else{step='go';state('wait','⏱️','按下停止','目标 '+target+' 秒');start=now()}
   }else if(step==='hold'){
    clearTimeout(timer);falseStart++;abortTrial=null;step='early';
    state('','🟠','抢跑了','这轮不计分，按一下重新准备');el('note').textContent='总抢跑 '+falseStart+' 次'
   }else if(step==='early'){step='ready';ready()}
   else if(step==='go'){
    const elapsed=now()-start;step='done';abortTrial=keyHandler=null;
    scores.push(elapsed);
    state('go','✓',reaction?Math.round(elapsed)+' 毫秒':nsec(elapsed),reaction?'本轮反应时间':timing(elapsed-target*1000));
    pad.disabled=true;el('note').textContent='';next(i===num-1,draw)
   }
  }
  ready();pad.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();tap()}};pad.onclick=e=>{if(e.detail===0)tap()};
  keyHandler=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();tap()}}
 }
 function timing(d){return Math.abs(d)<5?'刚刚好':(d<0?'提前 ':'晚了 ')+nsec(Math.abs(d))}
 draw()
}
function tiles(side,contents,css=''){return `<div class="tiles ${css}" style="--side:${side}">${contents.join('')}</div>`}
function grid(){
 const order=mix(seq(25,1)),splits=[];let count=0,miss=0;
 view(head(0,25)+'<h2>下一个数字是 <span id="target">1</span></h2>'+tiles(5,order.map(x=>`<button class="cell">${x}</button>`))+'<div id="hint" class="signal">按 1 至 25 的顺序点选</div>');
 pause(grid);let start=now(),last=start;
 bind('.cell',(i,b)=>{
  if(order[i]!==count+1){miss++;el('hint').textContent='再找找 '+(count+1)+'，已错点 '+miss+' 次';b.classList.add('miss');setTimeout(()=>b.classList.remove('miss'),400);return}
  b.disabled=true;b.className='cell done';count++;el('hint').textContent='错点 '+miss+' 次';
  q('.top b').textContent=count+' / 25';q('.track i').style.width=count*4+'%';el('target').textContent=count+1;
  const t=now();if(count%5===0){splits.push(t-last);last=t}
  if(count===25)result(nsec(t-start),'依次点完 25 格，错点 '+miss+' 次',splits.map((x,j)=>stat('数字 '+(j*5+1)+' 至 '+(j*5+5),nsec(x))).join(''))
 })
}
function shade(){
 const diffs=[26,21,17,14,12,10,8,7,5,4];let correct=0,answers=[];
 function draw(i=0){
  if(i===10){result(correct+' / 10','找对了 '+correct+' 组异色块',answers.map((a,j)=>stat('第 '+(j+1)+' 轮 · '+a.n+' × '+a.n,a.ok?'找到了':'没找到')).join(''),'<p>最后几轮只改变了少许亮度，换一块屏幕看起来也可能不同。</p>');return}
  const size=[2,3,3,3,4,4,4,5,5,5][i],unique=rand(0,size*size-1),h=rand(0,359),light=rand(42,64);
  const v=diffs[i]*(Math.random()>.5?1:-1);
  view(head(i+1,10)+'<h2>哪一格颜色不同？</h2>'+tiles(size,seq(size*size).map(j=>`<button class="cell hue" aria-label="第 ${j+1} 格" style="background-color:hsl(${h},65%,${light+(j===unique?v:0)}%)"></button>`))+'<div id="verdict" class="signal" aria-live="polite"></div>');
  bind('.cell',(k,b)=>{lock('.cell');const ok=k===unique;correct+=Number(ok);answers.push({ok,n:size});root.querySelectorAll('.cell')[unique].classList.add('hit');
   if(!ok)b.classList.add('fail');el('verdict').textContent=ok?'找对了':'打勾的是正确位置';next(i===9,()=>draw(i+1))})
 }draw()
}
function ink(){
 const names=['红','蓝','绿','紫'],colors=['#cd3223','#1264c8','#087749','#8529b4'];
 const trials=mix(seq(12).map(i=>[i%4,i<4?i%4:(i%4+rand(1,3))%4])),log=[];
 function draw(){
  let i=log.length;if(i===trials.length){
   const num=log.filter(x=>x.ok).length,group=b=>log.filter(t=>t.match===b);
   const rec=b=>{const data=group(b);return data.filter(t=>t.ok).length+'/'+data.length+' · '+Math.round(median(data.map(t=>t.time)))+' 毫秒'};
   result(num+' / 12','选对 '+num+' 题，用时 '+nsec(total(log.map(x=>x.time))),stat('同色同字',rec(true))+stat('字色冲突',rec(false)),'<p>分组用时取作答中位数，不含题间停顿。</p>');return
  }
  const [right,word]=trials[i];
  view(head(i+1,trials.length)+'<h2>只选字的颜色</h2><div class="ink" style="color:'+colors[right]+'">'+names[word]+'</div><div class="actions">'+names.map((v,k)=>`<button class="option-label"><i class="dot" style="background:${colors[k]}"></i>${v}色</button>`).join('')+'</div><div class="signal" id="feedback"></div>');
  pause(draw);let start=now();
  bind('.option-label',(k,b)=>{let time=now()-start;abortTrial=null;lock('.option-label');const ok=k===right;log.push({match:right===word,ok,time});b.classList.add(ok?'btnOk':'btnNo');el('feedback').textContent=ok?'✓ '+Math.round(time)+' 毫秒':'墨色是'+names[right]+'色';timer=setTimeout(draw,ok?340:740)})
 }draw()
}
function flash(){
 const log=[];
 function draw(){
  const i=log.length;
  if(i===6){result(log.filter(x=>x.n===x.hit).length+' / 6','六轮一共记对 '+total(log.map(x=>x.hit))+' 个位置',log.map((x,j)=>stat('第 '+(j+1)+' 轮',x.hit+' / '+x.n+' 个位置')).join(''));return}
  const side=3+Math.floor(i/2),n=3+i,goal=new Set(mix(seq(side*side)).slice(0,n)),picked=new Set();
  view(head(i+1,6)+'<h2 id="task">记住亮起的 '+n+' 个位置</h2>'+tiles(side,seq(side*side).map(j=>`<button aria-label="第 ${j+1} 格" class="cell ${goal.has(j)?'on':''}" disabled></button>`))+'<p id="count">两秒后，亮起的方块会隐藏。</p><button class="primary" id="commit" disabled>确认选择</button>');
  pause(draw);const nodes=root.querySelectorAll('.cell');
  timer=setTimeout(()=>{
   el('task').textContent='点出刚才亮起的位置';nodes.forEach(b=>{b.classList.remove('on');b.disabled=false});const update=()=>{el('count').textContent='已选 '+picked.size+' / '+n+'，可再次点击取消';el('commit').disabled=picked.size!==n};update();
   bind('.cell',(k,b)=>{if(picked.has(k))picked.delete(k);else if(picked.size<n)picked.add(k);b.classList.toggle('chosen',picked.has(k));update()});
   on('commit',()=>{
    abortTrial=null;lock('.cell');let hit=0;
    nodes.forEach((b,k)=>{if(goal.has(k)&&picked.has(k)){hit++;b.className='cell btnOk';b.textContent='✓'}else if(goal.has(k)){b.className='cell miss';b.textContent='漏'}else if(picked.has(k)){b.className='cell btnNo';b.textContent='×'}});
    el('task').textContent=hit===n?'全部记住了！':'记对 '+hit+' / '+n+' 个位置';log.push({n,hit});
    el('count').textContent=hit===n?'这一轮全部命中。':'× 是选错的位置，虚线框是漏选位置。';
    el('commit').remove();next(i===5,draw)
   })
  },2000)
 }draw()
}
function backwards(){
 const rounds=[];
 function draw(){
  const i=rounds.length;
  if(i===5){let valid=rounds.filter(x=>x.ok);result(valid.length+' / 5',valid.length?'最长成功倒背 '+valid[valid.length-1].target.length+' 位':'换一组数字试试',rounds.map(x=>stat(x.digits+' 的倒序',x.target+' '+(x.ok?'✓':'×'))).join(''));return}
  const digits=mix(seq(10)).slice(0,i+3).join(''),target=[...digits].reverse().join('');let answer='';
  view(head(i+1,5)+'<h2>记住这串数字</h2><div class="surface" style="margin-top:19px"><div class="digits">'+digits+'</div></div><p>数字消失后，请从最后一位开始输入。</p>');
  pause(draw);
  timer=setTimeout(()=>{
   view(head(i+1,5)+'<h2>按相反顺序输入</h2><div class="digits" id="readout" style="margin-top:13px"></div><div class="keyboard">'+seq(9,1).concat('删除',0,'确定').map(x=>'<button class="'+(x==='确定'?'ok':'digit')+'">'+x+'</button>').join('')+'</div>');
   function update(){el('readout').textContent=answer+'·'.repeat(target.length-answer.length);q('.ok').disabled=answer.length!==target.length}
   function enter(s){
    if(s==='确定'){
     if(answer.length!==target.length)return;
     const ok=target===answer;rounds.push({ok,target,answer,digits});
     view(head(i+1,5)+'<div class="surface"><h2>'+(ok?'完全正确':'这次顺序有误')+'</h2></div>'+stat('原数字',digits)+stat('正确倒序',target)+stat('你的输入',answer));next(i===4,draw);return
    }
    if(s==='删除')answer=answer.slice(0,-1);else if(answer.length<target.length)answer+=s;update()
   }
   bind('.keyboard button',(j,b)=>enter(b.textContent));
   keyHandler=e=>{if(/^\d$/.test(e.key)||['Enter','Backspace'].includes(e.key)){e.preventDefault();enter(e.key==='Enter'?'确定':e.key==='Backspace'?'删除':e.key)}};update()
  },1800+i*350)
 }draw()
}
function scales(){
 let scores=[];
 function draw(){
  const i=scores.length;
  if(i===6){result(scores.filter(Boolean).length+' / 6','六轮推算完成',scores.map((x,j)=>stat('第 '+(j+1)+' 轮',x?'答对':'答错')).join(''));return}
  const [x,y,z]=mix(['🍎','🍋','🍐','🍅','🍊','🍑','🥝','🥭','🍏']).slice(0,3),[a,b,c]=mix(seq(14,5)).map(n=>n*10);
  const equations=[],info=[];let ans,want,formula;
  const set=(s,v,note)=>{equations.push([s,v]);info.push(note)};
  if(i<2){
   let n=i+2;set(x.repeat(n),n*a,x+' = '+(n*a)+' ÷ '+n+' = '+a);set(x+y,a+b,y+' = '+(a+b)+' − '+a+' = '+b);want=y.repeat(2)+x;ans=b*2+a;formula=b+' × 2 + '+a
  }else if(i<4){
   set(x+y,a+b,x+' = '+(2*a+b)+' − '+(a+b)+' = '+a);
   set(x+x+y,2*a+b,y+' = '+(a+b)+' − '+a+' = '+b);
   set(y+z,b+c,z+' = '+(b+c)+' − '+b+' = '+c);
   want=i===2?z+x:z+z+y;ans=i===2?a+c:c*2+b;formula=i===2?c+' + '+a:c+' × 2 + '+b
  }else{
   set(x+y,a+b,'三条等式右边相加再除以 2，三种水果各一个共 '+(a+b+c)+' 克');
   set(y+z,b+c,x+' = '+(a+b+c)+' − '+(b+c)+' = '+a);
   set(z+x,c+a,z+' = '+(a+b+c)+' − '+(a+b)+' = '+c);
   want=i===4?x+x+z:z+z+x;ans=i===4?2*a+c:2*c+a;formula=i===4?a+' × 2 + '+c:c+' × 2 + '+a
  }
  const others=mix([-70,-40,-20,-10,10,20,30,50,60]).filter(n=>ans+n>0).slice(0,3);
  const choices=mix([ans,...others.map(x=>ans+x)]);
  view(head(i+1,6)+'<h2>最后一盘有多重？</h2><div class="box">'+equations.concat([[want,'？']]).map(([s,v])=>`<div class="equation ${v==='？'?'ask':''}"><span>${s}</span> = <b>${v} 克</b></div>`).join('')+'</div><div class="actions">'+choices.map(v=>'<button class="choice">'+v+' 克</button>').join('')+'</div>');
  bind('.choice',(k,b)=>{
   lock('.choice');let ok=choices[k]===ans;scores.push(ok);
   if(!ok)b.classList.add('btnNo');root.querySelectorAll('.choice')[choices.indexOf(ans)].classList.add('btnOk');
   root.insertAdjacentHTML('beforeend','<div class="note"><b>'+(ok?'算对了！':'正确答案是 '+ans+' 克')+'</b><br>'+info.join('<br>')+'<br>'+want+' = '+formula+' = '+ans+' 克</div>');next(i===5,draw)
  })
 }draw()
}
const modes={meal:food,light:()=>timed('light'),seconds:()=>timed('seconds'),shade,grid,ink,flash,backwards,scales};intro();
