'use strict';
const id=document.body.dataset.kind, box=document.getElementById('quiz'), qs=DATA.qs, total=qs.length;
const variants={
 burn:['BURN · 工位观察','开会时全程安静，散会后在小群里说了三百字？来看看你身上的班味。','16 种班味','3 分钟'],
 campus:['NBTI · 校园日常','早八的闹钟还在响，选课系统已经开了。换成你，会怎么过这一天？','9 种人格','3 分钟'],
 history:['人物志 · 古今相逢','交给你一支人心涣散的队伍，你先立规矩，还是先听大家说？','30 位人物','4 分钟'],
 coder:['HELLO, WORLD · 开发者','十行脚本解决问题，还是让编译器先帮你把关？挑一门和你合拍的语言。','17 门语言','3 分钟']
};
const [label,lead,scope,minutes]=variants[id];
const draw={
 burn:'<g transform="rotate(-7 142 90)"><rect x="57" y="37" width="166" height="112" rx="13" fill="white"/><path fill="var(--accent)" d="M57 61v-11q0-13 13-13h140q13 0 13 13v11z"/><path stroke-width="7" d="M91 26v21M185 26v21"/><rect x="73" y="78" width="52" height="52" rx="10" fill="var(--soft)"/><circle cx="99" cy="96" r="9" fill="var(--art)"/><path d="M83 120q16-21 32 0M142 86h55m-55 15h36m-36 15h29"/></g><circle cx="212" cy="122" r="41" fill="var(--art)"/><circle cx="212" cy="122" r="32" fill="#fff"/><path d="M212 101v21l17 9"/><circle cx="212" cy="122" r="3"/>',
 history:'<circle cx="188" cy="52" r="37" fill="var(--art)" stroke="none"/><path d="M24 141l66-66 65 66M136 141l59-63 67 63" fill="var(--accent)"/><path d="M75 144v-44h130v44z" fill="#fff"/><path d="M97 106v37m22-37v37m42-37v37m22-37v37"/><path d="M45 85q50 13 95-42 45 55 95 42l-24 21H69z" fill="var(--accent)"/><path d="M60 93h160M140 42V27m-10 7q10 6 20 0M66 144h148l15 12H51z" fill="#fff"/><path d="M127 144v-18a13 13 0 0 1 26 0v18" fill="var(--art)"/>',
 campus:'<g transform="rotate(6 140 90)"><path d="M52 93h160a12 12 0 0 1 0 24H52z" fill="#fff"/><path d="M52 117h168l-5 15 5 15H52a15 15 0 0 1 0-30" fill="var(--accent)"/><path d="M53 103h143M79 132h105"/><path d="M160 117v40l11-8 11 8v-40z" fill="var(--art)"/></g><g transform="rotate(-11 140 77)"><path d="M84 59v29q56 36 112 0V59" fill="var(--accent)"/><path d="M40 49l100-30 100 30-100 30z" fill="var(--accent)"/><path d="M140 49l74 20v30"/><path d="M214 90l-8 25 8-3 8 3z" fill="var(--art)"/><ellipse cx="140" cy="49" rx="9" ry="5" fill="var(--art)"/></g>',
 coder:'<g transform="rotate(-4 139 89)"><rect x="46" y="22" width="184" height="117" rx="12" fill="#fff"/><rect x="58" y="34" width="160" height="93" rx="7" fill="var(--ink)"/><path d="M46 139l-20 16h225l-21-16z" fill="var(--accent)"/><path stroke="#fff" stroke-width="7" d="M107 64L86 82l21 18m58-36 21 18-21 18"/><path stroke="var(--art)" stroke-width="7" d="M146 57l-18 48"/><path d="M70 45h2m8 0h2m8 0h2" stroke="var(--accent)" stroke-width="5"/></g><path fill="var(--art)" d="M209 94l45 29-22 5-9 21z"/>'
};
function illustration(){
 return '<svg class="pic" aria-hidden="true" viewBox="0 0 280 180" fill="none" stroke="var(--ink)" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="139" cy="163" rx="101" ry="7" fill="var(--ink)" stroke="none" opacity=".09"/>'+draw[id]+'<path d="M28 40q0 12 12 12-12 0-12 12 0-12-12-12 12 0 12-12zm220-20q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9z" fill="#fff" stroke-width="2.4"/></svg>';
}
function esc(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function show(html){box.innerHTML=html;window.scrollTo(0,0)}
function byId(k){return document.getElementById(k)}
function primary(txt,k='start'){return '<button class="primary" id="'+k+'">'+txt+'</button>'}
function intro(){
 show('<section class="intro"><small>'+label+'</small>'+illustration()+'<h1>'+document.title+'</h1><p>'+lead+'</p></section><div class="panel"><div class="facts"><span>'+total+' 题</span><span>'+scope+'</span><span>约 '+minutes+'</span></div>'+primary('开始测试')+'</div>');
 byId('start').onclick=reset;
}
let at=0,answers=[];
function reset(){answers=[];at=0;question()}
function opts(item){return item.options||item.o}
function question(){
 const q=qs[at],title=q.q||q.question||q.title||q.t;
 const options=opts(q).map((opt,i)=>'<button class="choice'+(answers[at]===i?' was':'')+'" data-option="'+i+'"><b>'+('ABCD'[i])+'</b><span>'+esc(opt.text||opt.title||opt)+(opt.desc?'<em>'+esc(opt.desc)+'</em>':'')+'</span></button>').join('');
 show('<section class="panel"><header><span class="mini">'+document.title+'</span><span class="number">'+(at+1)+' / '+total+'</span></header><div class="track"><i style="width:'+100*(at+1)/total+'%"></i></div><h2>'+esc(title)+'</h2>'+(q.subtitle?'<p class="minor">'+esc(q.subtitle)+'</p>':'')+'<div class="answers">'+options+'</div><div class="foot"><button id="back" '+(!at?'disabled':'')+'>上一题</button><span class="minor">'+(at===total-1?'选好后查看结果':'选一项继续')+'</span></div></section>');
 box.querySelectorAll('.choice').forEach((el,i)=>el.onclick=()=>{
   answers[at]=i;
   if(++at<total) return question();
   if(id==='campus'&&q.options[i].comfort){
     show('<section class="panel" id="warm"><h2>留一会儿给自己</h2><p>'+esc(DATA.warm)+'</p>'+primary('查看结果','continue')+'</section>');
     byId('continue').onclick=result;
   } else result();
 });
 byId('back').onclick=()=>{if(at){at--;question()}};
}
function bars(rows){
 return '<div class="metrics">'+rows.map(([name,txt,w])=>'<div class="metric"><div class="line"><span>'+esc(name)+'</span><b>'+esc(txt)+'</b></div><div class="track"><i style="width:'+w+'%"></i></div></div>').join('')+'</div>';
}
function highlight(t){return '<div class="box">'+esc(t)+'</div>'}
function score(){
 const sum={};
 for(let i=0;i<answers.length;i++){
   const values=qs[i].options[answers[i]].scores;
   for(const [k,n] of Object.entries(values)) sum[k]=(sum[k]||0)+n;
 }
 return sum;
}
function burn(){
 const sums=[0,0,0,0];
 answers.forEach((a,i)=>{sums[i%4]+=2-a});
 const code=DATA.axis.map((axis,i)=>sums[i]>5||(sums[i]===5&&answers[16+i]===0)?axis.hi:axis.lo).join('');
 const idx=Math.round(sums.reduce((x,y)=>x+y,0)/40*100),t=DATA.types.find(x=>x.c===code);
 const rows=DATA.axis.map((x,i)=>[x.ln+' → '+x.hn.replace('懋回','怼回'),sums[i]+' / 10',10*sums[i]]);
 return {name:t.n,top:code+' · '+DATA.metric+' '+idx+'%',line:t.t,html:'<p>'+esc(t.i)+'</p>'+highlight(t.q)+'<h3>四种工作习惯</h3>'+bars(rows)+'<p class="minor">分数越高越偏向右侧。班味浓度按选项累计得出，仅供娱乐。</p><h3>下次可以试试</h3><ol>'+t.a.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>'};
}
function historyMatch(){
 const names={L:'领导力',B:'仁德',S:'谋略',D:'果断',I:'创新',T:'坚韧'},keys=Object.keys(names),points=score();
 const v=keys.map(k=>Math.min(100,points[k]/30*100));
 const norm=a=>Math.sqrt(a.reduce((s,x)=>s+x*x,0));
 const list=DATA.types.map(p=>{
    const b=keys.map(k=>p.traits[k]),dot=v.reduce((s,x,i)=>s+x*b[i],0);
    return [p,dot/(norm(v)*norm(b)||1)];
 }).sort((a,b)=>b[1]-a[1]);
 const [p,rate]=list[0], pct=(100*rate).toFixed(1);
 const rows=keys.map((k,i)=>[names[k],points[k]+' 分',v[i]]);
 const strongest=keys.slice().sort((a,b)=>points[b]-points[a]);
 const trait={L:'事情一团乱时，你愿意先站出来，把每个人可以做的事讲清楚。',B:'做决定时，你会先想起那些最容易被忽略的人。',S:'复杂的局面会勾起你的好奇心，你喜欢找出藏在明面之下的那条线。',D:'大家还在犹豫的时候，你能先做一个选择，把局面往前推。',I:'熟悉的办法走不通时，你愿意打破原来的顺序，另找入口。',T:'进展慢下来时，你也愿意把一件事从头到尾做完。'};
 return {name:p.name,top:p.dynasty+' · 人物相似度 '+pct+'%',line:trait[strongest[0]],html:'<p>你在「'+names[strongest[0]]+'」和「'+names[strongest[1]]+'」上的选择尤其突出。综合这六项，题库中与你最合拍的是'+esc(p.name)+'。</p>'+bars(rows)+'<p class="minor">列出的是原始分。按原作规则，单项达到 30 分时进度条满格。相似度仅比较六项得分的组合，不代表能力或历史评价。</p><h3>还有几位和你相近</h3><ol>'+list.slice(1,4).map(([x,s])=>'<li>'+x.name+' · '+x.dynasty+' · '+(100*s).toFixed(1)+'%</li>').join('')+'</ol>'};
}

function campus(){
 const sums=score(),best=Math.max(...Object.values(sums)),winners=Object.keys(sums).filter(x=>sums[x]===best);
 const key=winners[Math.floor(Math.random()*winners.length)], t=DATA.types[key];
 const paras=t.desc.split(/<br>\s*<br>/);
 const note=winners.length>1?'<p class="minor">'+winners.map(k=>DATA.types[k].name).join('、')+'并列最高，本次随机展示其中一种。</p>':'';
 return {name:t.name,top:t.emoji+'　'+key,line:paras[0].split('。')[0]+'。',html:'<p>'+esc(paras[0].slice(paras[0].indexOf('。')+1))+'</p>'+paras.slice(1).map(s=>'<p>'+esc(s)+'</p>').join('')+'<h3>得分靠前的校园人格</h3>'+bars(Object.entries(sums).sort((a,b)=>b[1]-a[1]||(b[0]===key)-(a[0]===key)).slice(0,3).map(([k,n])=>[DATA.types[k].name,n+' 分',100*n/best]))+note};
}
function coder(){
 const sums=score();
 const ranked=Object.keys(DATA.types).map(k=>[k,sums[k]||0]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
 const [lang,max]=ranked[0], t=DATA.types[lang];
 const rows=ranked.slice(0,8).map(([name,n])=>[name,n+' 分',100*n/Math.max(1,max)]);
 return {name:t.title,top:'本命语言 · '+max+' 分',line:t.subtitle,html:'<p>'+esc(t.desc)+'</p>'+highlight(t.roast)+'<h3>你的语言偏好</h3>'+bars(rows)+'<p class="minor">按选项加权统计，显示排名前八的语言。同分按名称排列。分数仅反映个人偏好。</p>'};
}
function result(){
 const out={burn,history:historyMatch,campus,coder}[id]();
 const text=document.title+' · '+out.name+'\n'+out.top+'\n'+out.line;
 show('<section class="banner"><strong>'+esc(out.top)+'</strong><h1 id="name">'+esc(out.name)+'</h1><p>'+esc(out.line)+'</p></section><section class="panel detail">'+out.html+'<div class="actions">'+primary('再测一次','again')+'<button id="copy">复制结果</button></div><textarea id="manual" aria-label="手动复制结果" rows="4" readonly hidden></textarea></section>');
 byId('again').onclick=reset;
 byId('copy').onclick=async event=>{
   const b=event.currentTarget;
   try { await navigator.clipboard.writeText(text);b.textContent='已复制' }
   catch{
     const el=byId('manual');if(!el)return;
     el.value=text;el.hidden=false;el.select();b.textContent='请手动复制';
   }
 };
}
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowLeft')byId('back')?.click();
 if(/^[1-4]$/.test(e.key))box.querySelectorAll('.choice')[+e.key-1]?.click();
});
intro();
