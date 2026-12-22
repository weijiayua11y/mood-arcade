const offline=false,hosted=location.protocol.startsWith('http'),one=id=>document.getElementById(id),frame=one('frame'),cats=['全部','本次上新','人格趣测','知识问答','感官挑战','动手挑战','双人互动','科研趣测','直觉快选'];
const roots={lab:'https://rbti-test.netlify.app/',study:'https://mpaperlee.github.io/rbti/',love:'https://fwti.innei.dev/',sbti:'https://pingfanfan.github.io/SBTI/',handle:'https://handle.antfu.me/',trust:'https://dccxi.com/trust/'};
const shades=['#aeeedc','#ffd7df','#ffe0b5','#e0d7ff','#ffea9b','#bde6ff','#ffd4bf','#caf3d6'];
let selected='全部',visible,remember=0,active=null,timer;
function filtered(){
 const q=one('query').value.trim().toLowerCase();
 visible=items.filter(t=>(selected==='全部'||selected===t[3]||(selected==='本次上新'&&paths[t[0]]))&&(!q||(t.join(' ')+' '+(synonyms[t[0]]||'')).toLowerCase().includes(q)));
 one('list').innerHTML=visible.map(([id,title,desc,cat,amount,symbol])=>`<a class="card" href="#${id}" data-id="${id}" style="--tile:${shades[items.findIndex(t=>t[0]===id)%shades.length]}"><span class="ic" aria-hidden="true">${symbol}</span><span class="info"><strong>${title}</strong><p>${desc}</p><small>${paths[id]?'<em>新</em>':''}${cat}<i></i>${amount}</small></span></a>`).join('');
 one('empty').hidden=!!visible.length;
 one('tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===selected));
}
function select(c){
 selected=c;
 if(c==='本次上新'&&location.hash!=='#new')history.replaceState(null,'','#new');
 if(c!=='本次上新'&&location.hash==='#new')history.replaceState(null,'',location.href.split('#')[0]);
 filtered()
}
cats.forEach(c=>{const b=document.createElement('button');b.textContent=c;b.onclick=()=>select(c);one('tabs').append(b)});
one('query').oninput=filtered;one('reset').onclick=()=>{one('query').value='';select('全部')};
one('draw').onclick=()=>{const eligible=visible.length?visible:items; location.hash=eligible[Math.floor(Math.random()*eligible.length)][0]};
function route(){
 let [id,code]=location.hash.slice(1).split('-');
 let it=items.find(t=>t[0]===id);
 if(!it){if(id==='new'){selected='本次上新';filtered()}else if(selected==='本次上新'){selected='全部';filtered()}active=null;one('game').hidden=true;one('home').hidden=false;document.body.classList.remove('framed');frame.removeAttribute('src');document.title='灵感扭蛋机 · 50 款趣味测试';window.scrollTo(0,remember);return}
 if(!active)remember=scrollY; active=it;const title=it[1];
 one('home').hidden=true;document.body.classList.add('framed');one('game').hidden=false;one('game-name').textContent=title;frame.title=title;
 let own=(!offline&&id==='study')||!Object.prototype.hasOwnProperty.call(roots,id);
 let src=own?(offline?'persona/play.html?test='+id:'play/index.html?test='+id):id+'/index.html';
 if(!offline&&it[3]==='双人互动'&&/^[01]{6}$/.test(code||''))src+='#'+code;
 frame.src=paths[id]||src;document.title=title+' · 灵感扭蛋机'
}
one('close').onclick=()=>{history.replaceState(null,'',location.href.split('#')[0]+(selected==='本次上新'?'#new':''));route()};
function notify(msg){let el=one('msg');el.hidden=false;el.textContent=msg;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,2450)}
async function share(){
 let url=hosted?location.href:('https://weijiayua11y.github.io/mood-arcade/'+location.hash);
 if(!hosted&&!url.startsWith('https://')){notify('离线版可解压后在电脑上打开');return}
 try{await navigator.clipboard.writeText(url);notify(hosted?'已复制测试网址':offline&&active&&!paths[active[0]]?'已复制公网网址，部分题目不同':'已复制公网版网址')}catch{prompt('复制下方测试网址',url)}
}
one('copy').onclick=one('send').onclick=share;
one('about').onclick=one('credits').onclick=()=>{
 one('intro').innerHTML=`<p>共有 50 款测试，所有计分都在你的浏览器里完成。结果仅供娱乐。双人邀请中的六位码代表选项，发给愿意一起玩的朋友即可。</p>
 <p>${offline?'这是供个人使用的离线版。页面中的“分享”复制公开版链接。研究生测试和 26 项趣味测试的公开版使用另一套题目，挑战码不可互通。':'本站的研究生测试和 26 款趣味互动采用独立编写的题目与解读。想试另一套题，可访问下方的原站。'}</p>
 <h3>本次新增的 18 项</h3>
 <p>以下四份问卷采用 GitHub 项目公开的题库与算法。点击查看版本与出处。<br>
 <a target="_blank" rel="noopener" href="burn/SOURCE.txt">班味人格</a> · <a href="burn/LICENSE.txt" target="_blank" rel="noopener">MIT</a>　　
 <a target="_blank" rel="noopener" href="history/SOURCE.txt">历史人物</a> · <a href="history/LICENSE.txt" target="_blank" rel="noopener">MIT</a><br>
 <a target="_blank" rel="noopener" href="campus/SOURCE.txt">大学人格</a> · <a href="campus/LICENSE.txt" target="_blank" rel="noopener">MIT</a>　　
 <a target="_blank" rel="noopener" href="coder/SOURCE.txt">本命编程语言</a> · <a href="coder/LICENSE.txt" target="_blank" rel="noopener">MIT</a></p>
 <p>另外 14 项根据公开数据和经典测试玩法独立制作。食物擂台以 USDA FoodData Central 的具体食品条目为准。地理题采用 Natural Earth 和 flag-icons，来源见各题页面。音高与节奏题由设备合成声音，无需麦克风。</p>
 <p><a href="spark/SOURCES.txt" target="_blank" rel="noopener">食物、感官及脑力测试来源</a>　<a href="music/LICENSE.txt" target="_blank" rel="noopener">音乐测试来源</a></p>
 <h3>其他项目与鸣谢</h3>
 <p>科研人格 · xypkent <a href="lab/LICENSE.txt" target="_blank" rel="noopener">MIT</a><br>恋爱人格 · Innei <a href="love/LICENSE.txt" target="_blank" rel="noopener">MIT</a><br>SBTI · pingfanfan，原作 @蛆肉儿串儿 <a href="sbti/LICENSE.txt" target="_blank" rel="noopener">MIT</a><br>汉兜 · Anthony Fu 等，许可见游戏内。<br>信任的进化 · Nicky Case，简中 dccxi 等。<a href="trust/credits.html" target="_blank" rel="noopener">制作名单</a><br>图片保存组件 · <a href="html2canvas-LICENSE.txt" target="_blank" rel="noopener">html2canvas</a></p>
 <h3>其他入口（联网打开）</h3><p>${Object.entries(roots).map(([k,v])=>'<a href="'+v+'" target="_blank" rel="noopener noreferrer">'+(k==='study'?'Mpaperlee 研究生原题':items.find(t=>t[0]===k)[1])+'</a>').join('　')}　<a href="https://cochranek.github.io/persona-test/" target="_blank" rel="noopener noreferrer">CochraneK 人格投射原站</a></p>`;
 one('dialog').showModal()
};
one('dialog').onclick=e=>{if(e.target===one('dialog')&&e.clientX<one('dialog').getBoundingClientRect().left)one('dialog').close()};
window.onhashchange=route;filtered();route();
