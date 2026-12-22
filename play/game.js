'use strict';
const sheet=document.getElementById('sheet'),here=new URL(location.href),key=here.searchParams.get('test')||'room';
const test=items.find(t=>t[0]===key),title=test?.[1]||'趣味测试',picked=here.hash.slice(1),duo=['sync','guessme','travelmate','rhythm'].includes(key);
let a=[],prior=null,round=1;
const view=html=>{sheet.innerHTML=html;window.scrollTo(0,0)};
const btn=(s,cls='primary',id='next')=>`<button id="${id}" class="${cls}">${s}</button>`;
function on(id,fn){document.getElementById(id).onclick=fn}
function hooks(sel,cb){sheet.querySelectorAll(sel).forEach((el,i)=>el.onclick=()=>cb(i))}
function finish(name,icon,desc,lines=[],detail=''){
 view(`<div class="center"><small>${title} · 你的结果</small><div class="big">${icon}</div><h1>${name}</h1></div><p>${desc}</p>${lines.map(s=>'<div class="record">'+s+'</div>').join('')}${detail}${btn('再玩一次')}${btn('复制结果','lite','copy')}`);
 on('next',()=>{prior=null;a=[];round=1;allowInvite=false;start()});
 on('copy',()=>copy('copy',title+' · '+name+'\n'+desc));
}
async function copy(id,txt){let b=document.getElementById(id);try{await navigator.clipboard.writeText(txt);b.textContent='已复制'}catch{prompt('复制以下内容',txt)}}
function choose(q,opts,cb,hint='凭直觉选一个',num=0,total=0){
 view(`<small>${hint}</small>${num?`<progress aria-label="进度" value="${num}" max="${total}"></progress>`:'<br><br>'}<h2>${q}</h2>${opts.map((x,i)=>`<button class="option"><b>${'ABCDEF'[i]}</b>${x}</button>`).join('')}${num>1?btn('上一题','lite','back'):''}`);
 hooks('.option',cb);if(num>1)on('back',()=>{a.pop();series()})
}
function series(){
 const tasks=key==='study'?studyQ:binary[key],n=a.length;
 const who=key==='selffuture'?(round===1?'现在的我':'理想的我'):duo?(round===1?'第一位 · 按自己选':key==='guessme'?'第二位 · 猜朋友的答案':'第二位 · 按自己选'):title;
 if(n<tasks.length){let [q,l,r]=tasks[n];choose(q,[l,r],i=>{a.push(i);series()},who+'　'+(n+1)+' / '+tasks.length,n+1,tasks.length);return}
 if(key==='study'){const s=studyScore(a);finish(s.name,s.icon,s.desc,s.lines);return}
 if(key==='crossroads'){
  let p=a.filter(i=>!i).length;
  finish(p>3?'先试一小步':p<3?'先看一圈再动手':'随事换挡','🧭','六个场景里，你有 '+p+' 次先行动，'+(6-p)+' 次先观察。'+(p>3?'你喜欢在尝试中收集信息。做大决定时也可以先试一个可撤回的小版本。':p<3?'你通常会先找参照物。下次试试给准备阶段留一段明确的时间。':'你有两套习惯，可以把决定的代价和试错时间放在一起看。'),tasks.map(([q,l,r],i)=>q+' <b>'+[l,r][a[i]]+'</b>'));return
 }
 if(round===1){
  prior=[...a];a=[];round=2;
  if(duo){
   const code=prior.join(''),link=new URL('../#'+key+'-'+code,location.href).href;
   const www=location.protocol.startsWith('http');
   view(`<div class="center"><div class="big">📮</div><h2>第一位答完了</h2><p>可以直接换人答，也可以让对方打开同一测试，输入挑战码。</p><div class="counter">${code}</div><p class="small">六位码对应刚才的选项，只发给一起玩的朋友。</p>${www?btn('复制邀请链接','option2','invite'):''}${btn('第二位开始答题')}</div>`);
   if(www)on('invite',()=>copy('invite',link));on('next',series);
  }else{
   view('<h2>接下来，换成理想中的你</h2><p>还是刚才的六个场景。这一次，选你希望自己会做的事。</p>'+btn('开始第二轮'));on('next',series);
  }return
 }
 const count=a.filter((x,i)=>x===prior[i]).length,how=key==='guessme'?'猜中':key==='selffuture'?'一致':'选得一样';
 const text=key==='guessme'?'哪一次猜错最出乎意料？先别急着解释，听听对方是怎么猜的。':key==='selffuture'?(count===6?'在这些场景里，你已经在按照喜欢的方式做选择。':'找出一个不同的选项，把它变成下周可以试一次的小行动。'):key==='travelmate'?'出行前，先为不同的选项各留一个备选方案。':count>3?'你们有不少共同偏好，可以挑一项一起试试。':'对照一下不同的答案，看看哪一项最值得聊聊。';
 finish(count+' / 6 '+how,test[5],text,tasks.map(([q,l,r],i)=>`<b>${q}</b><br><span>${key==='selffuture'?'现在':'第一位'}　${[l,r][prior[i]]}<br>${key==='selffuture'?'理想':key==='guessme'?'猜测':'第二位'}　${[l,r][a[i]]}</span>`))
}
function startPair(){
 const incoming=allowInvite&&/^[01]{6}$/.test(picked);
 view(`<div class="center"><div class="big">${test[5]}</div><h1>${title}</h1><p>${key==='guessme'?'第一位按自己的偏好作答，第二位来猜。':'两个人分别回答六道题，最后一起对答案。'}</p>${incoming?'<p><b>已收到朋友的挑战</b></p>'+btn('接受挑战') :btn('我先答题')}<details style="margin-top:24px"><summary>我有六位挑战码</summary><input id="code" aria-label="挑战码" placeholder="请输入六位 0 或 1" inputmode="numeric" maxlength="6">${btn('输入后加入','normal','join')}<div id="error" role="alert"></div></details></div>`);
 function join(s){prior=[...s].map(Number);round=2;series()}
 on('next',()=>incoming&&!prior&&allowInvite?join(picked):series());
 on('join',()=>{let s=document.querySelector('#code').value.trim();if(/^[01]{6}$/.test(s))join(s);else document.querySelector('#error').textContent='挑战码由六位 0 或 1 组成。'})
}
function intuitive(){
 const t=extra[key];view(`<small>${title}　/　凭第一感觉</small><h2 style="margin-top:1em">${t.q}</h2><div class="tile">${t.choices.map(([e,s])=>`<button class="pick"><strong>${e}</strong>${s}</button>`).join('')}</div>`);
 hooks('.pick',i=>{const [e,s,n,d]=t.choices[i];finish(n,e,d,['你选了「'+s+'」。'])})
}
function seats(){
 const names=['窗边记录员','白板搭档','进度提醒员','角落观察员','话题接力手','支援机动位'];
 const tips=['你喜欢把视线留给窗外，也留给没说话的人。下一次开会，把注意到的那个小细节写在笔记边上。','离白板近，脑子里的线索也容易落到纸上。试着把两个看似冲突的提议画在同一张图上。','你想听清每个决定，也想准时结束。散会前的两分钟，正好够问一句“谁先试”。','你愿意先把全场看明白，再挑一句真正重要的话说。安静一点的位置刚好够你整理思路。','你能听见桌子两端的声音。把两个人说的同一个意思接起来，能让讨论少绕一圈。','你喜欢给临时变化留条路。去接迟到的同伴、补一支笔，门边的位置最方便。'];
 view('<small>会议室选座</small><h2 style="margin-top:16px">你是第一个到场的人，坐哪里？</h2><div class="board center">白板与屏幕<div class="seats">'+['左前','正前','右前'].map(x=>'<button class="seat">'+x+'</button>').join('')+'</div><div class="desk">会议桌</div><div class="seats">'+['左后','正后','右后'].map(x=>'<button class="seat">'+x+'</button>').join('')+'</div>靠窗一侧　　　　门口</div>');
 hooks('.seat',i=>finish(names[i],'🪑',tips[i]))
}
function distribute(){
 let v=[0,0,0,0];const names=['休息与爱好','亲友相聚','学习与工作','应急储备'];
 function draw(){
 const remain=12-v.reduce((x,y)=>x+y,0);
 view('<small>精力分配</small><h2>这一周有 12 格精力</h2><p>用加减号分完这 12 格，剩余 <b>'+remain+'</b> 格。</p>'+v.map((n,i)=>`<div class="row"><span>${names[i]}</span><button aria-label="减少${names[i]}" ${!n?'disabled':''}>−</button><b>${n}</b><button aria-label="增加${names[i]}" ${!remain?'disabled':''}>＋</button></div>`).join('')+'<button class="primary" id="done" '+(remain?'disabled':'')+'>看结果</button>');
 hooks('.row button',i=>{v[Math.floor(i/2)]+=i%2?1:-1;draw()});
 on('done',()=>{const m=Math.max(...v),tops=names.filter((s,i)=>v[i]===m);finish(tops.length===4?'四面平衡':tops.join('、')+'优先','🔋','你把最多的精力留给了'+tops.join('、')+'。'+(v.includes(0)?'有一项还没分到时间。想想是主动暂停，还是这周太忙了？':'每一项都有自己的位置。现在可以给最重要的那项定一个具体时间。'),v.map((n,i)=>names[i]+'　'+n+' 格'))})
 }draw()
}
function rank(){
 let sel=[];const labels=['可以拒绝的自由','稳稳的日常','有人懂我的感觉','持续学新东西','身体有好状态','做出一件代表作'];
 function draw(){
 view('<small>价值排序</small><h2>给未来一年留三个位置</h2><p>按重要程度依次选三项，再点一次可撤回。</p>'+labels.map((s,i)=>'<button class="option '+(sel.includes(i)?'chosen':'')+'"><b>'+(sel.includes(i)?sel.indexOf(i)+1:'＋')+'</b>'+s+'</button>').join('')+'<button id="done" class="primary" '+(sel.length===3?'':'disabled')+'>看结果</button>');
 hooks('.option',i=>{if(sel.includes(i))sel=sel.filter(x=>x!==i);else if(sel.length<3)sel.push(i);draw()});
 on('done',()=>finish(labels[sel[0]],'🪁',['你想把日程表的笔握在自己手里。下次做决定前，给自己留五分钟。','你喜欢一觉醒来知道今天该做什么。守好一个简单的日常习惯，就能给变化留出余地。','你珍惜能把话说完的关系。找个愿意听的人，聊一件还没整理好的小事。','你把好奇心看得很重。给一个还没有用处的问题留一小时。','你愿意把舒服地生活当作值得投入的事。选一个能坚持的睡前仪式。','你想留下一件能代表自己的作品。先做一个小到本周就能交出的版本。'][sel[0]],sel.map((x,i)=>(i+1)+'　'+labels[x])))
 }draw()
}
function balloon(){
 let total=0,n=0,limit=0,log=[],pumps=0;
 function draw(){
 view(`<div class="center"><small>气球冒险　${log.length+1} / 5　·　已入袋 ${total} 分</small><div class="ball"><span style="font-size:${46+n*8}px">🎈</span></div><h2>本轮 ${n*2} 分</h2><p>充一次得 2 分，气球随机在第 2 至 11 次充气时爆掉。爆掉只损失本轮。共 5 轮。</p>${btn('充一次气')}<button id="bank" ${n?'':'disabled'}>收下本轮积分</button><div class="small" style="margin-top:12px">${log[log.length-1]||'第一下是安全的。'}</div></div>`);
 on('next',()=>{pumps++;if(++n>=limit)end(true);else draw()});on('bank',()=>end(false))
 }
 function end(pop){if(!pop)total+=n*2;log.push('第 '+(log.length+1)+' 轮 · 充了 '+n+' 次，'+(pop?'气球爆了':'入袋 '+2*n+' 分'));if(log.length===5)finish(total+' 分','🎈','这五轮你共充气 '+pumps+' 次，成功收分 '+log.filter(x=>x.includes('入袋')).length+' 次。爆点是随机的，看看下一局换个策略会怎样。',log);else next()}
 function next(){n=0;limit=2+Math.floor(Math.random()*10);draw()}next()
}
function toss(){
 let turns=0,left=0,right=0,hist=[];
 function draw(){
 if(turns===6){choose('最后一轮，同伴多传了几次才把球给你。你最想做什么？',['喊一声“我也在这里”','等下一次机会','先在场边休息'],i=>finish(['主动要球','耐心接应','场边透气'][i],'🏐','你给小橘传了 '+left+' 次，给阿蓝传了 '+right+' 次。'+['你想让队友知道你已经准备好了。','你会先看队友怎么打，再寻找空位。','给自己一段调整节奏的时间也很舒服。'][i],hist),'传球结束');return}
 view(`<div class="center"><small>传球时刻　${turns+1} / 6</small><h2>轮到你了，传给谁？</h2><div class="board"><div class="big">🏐</div><b id="path">你拿到了球</b></div><div class="tile"><button class="pass"><strong>🟠</strong>小橘</button><button class="pass"><strong>🔵</strong>阿蓝</button></div><p>两位同伴由程序扮演。观察球怎么传回你手中。</p></div>`);
 hooks('.pass',i=>{sheet.querySelectorAll('.pass').forEach(b=>b.disabled=true);i?right++:left++;let times=[1,2,1,3,2,5][turns++],record=['你'];function move(){let name=['小橘','阿蓝'][i];record.push(name);document.getElementById('path').textContent=name+' 拿到了球';i=1-i;if(--times)setTimeout(move,360);else setTimeout(()=>{hist.push('第 '+turns+' 轮　'+record.concat('你').join(' · '));draw()},390)}move()})
 }draw()
}
function start(){
 if(duo)return startPair();
 if(Object.prototype.hasOwnProperty.call(extra,key))return intuitive();
 if(['study','selffuture','crossroads'].includes(key))return series();
 const actions={chair:seats,balloon,budget:distribute,priority:rank,cyber:toss};
 if(Object.prototype.hasOwnProperty.call(actions,key))return actions[key]();
 view('<a href="../index.html" target="_top">返回全部测试</a>')
}
let allowInvite=true;
start();
window.addEventListener('hashchange',()=>{if(duo) location.reload()});
