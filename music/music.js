(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const pitch = new URLSearchParams(location.search).get("mode") !== "rhythm";
  const title = pitch ? "哪一声更高？" : "跟着敲一遍";
  const total = pitch ? 12 : 6, unit = pitch ? "题" : "轮";
  document.documentElement.dataset.mode = pitch ? "pitch" : "rhythm";
  document.title = title + " · 声音小测";
  const main = $("main"), volume = $("volume");
  const fmt = n => String(n).padStart(2,"0");
  const hz = x => Number(x.toFixed(2)) + " Hz";
  const mean = a => a.reduce((s,x)=>s+x,0) / a.length;
  const choose = a => a[Math.floor(Math.random()*a.length)];
  const diff = a => a.slice(1).map((n,i)=>n-a[i]);
  const speak = s => $("announce").textContent = s;
  let phase = "intro", results = [], trial, gap, streak, hits;
  let context, master, token = 0;
  const active = new Set(), timers = new Set();

  function level() {
    $("level").value = volume.value + "%";
    if (master) master.gain.setTargetAtTime(Number(volume.value)/100 * 0.40, context.currentTime, 0.014);
  }
  volume.addEventListener("input",level);
  level();

  // Audio is created only during the first direct user action.
  async function unlock() {
    if (!context || context.state==="closed") {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw Error("Web Audio unsupported");
      context = new Audio({latencyHint:"interactive"});
      master = context.createGain();
      master.gain.value = Number(volume.value)/100 * 0.40;
      master.connect(context.destination);
    }
    if (context.state!=="running") {
      await Promise.race([context.resume(),new Promise((_,reject)=>setTimeout(reject,2000))]);
    }
    if (context.state!=="running") throw Error("Audio paused");
  }
  function voice(freq,when,len,drum=false) {
    const osc = context.createOscillator(), v = context.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq,when);
    if (drum) osc.frequency.exponentialRampToValueAtTime(freq * .49,when+.084);
    const g = v.gain;
    g.setValueAtTime(.0001,when);
    g.linearRampToValueAtTime(drum ? .97 : .56,when+(drum ? .004 : .018));
    if (drum) g.exponentialRampToValueAtTime(.0001,when+len);
    else { g.setValueAtTime(.56,when+len-.035); g.linearRampToValueAtTime(0,when+len); }
    osc.connect(v); v.connect(master); active.add(osc);
    osc.onended=()=>{ active.delete(osc); osc.disconnect(); v.disconnect(); };
    osc.start(when); osc.stop(when+len+.018);
  }
  function stop() {
    token++;
    for (const osc of active) {try{osc.stop()}catch{}}
    active.clear();
    timers.forEach(clearTimeout); timers.clear();
  }
  function later(ms,fn) {
    const t = setTimeout(()=>{timers.delete(t); fn()},ms);
    timers.add(t);
  }
  function page(html) {
    main.innerHTML=html;
    if (window.scrollY>5) window.scrollTo(0,0);
  }
  function mainButton(id,text,play=false) {
    return '<button class="primary" id="'+id+'">'+(play?'<i class="play" aria-hidden="true"></i>':'')+text+(play?'':'<span class="arrow" aria-hidden="true">→</span>')+'</button>';
  }
  function graphic() {
    let shapes="";
    if (pitch) {
      for(let k=0;k<2;k++){
        for(let j=0;j<31;j++){
          const h=8+(78+20*Math.sin(j*.46))*Math.sin(j*Math.PI/30)**1.14*(.47+.53*Math.abs(Math.cos(j*.37)));
          const x=28+j*6.16+228*k;
          shapes+='<rect x="'+x+'" y="'+(80-h/2)+'" width="3" height="'+h+'" rx="1.5" class="ink'+(1+k)+'"/>';
        }
      }
    } else {
      const beats=[0,1,1.5,3,4,5,5.5,6,7];
      shapes+='<path d="M20 124H440" stroke="#ffffff48"/>';
      beats.forEach((x,i)=>{
        const cx=31+56*x;
        const h=[76,39,57,87,56,28,45,74,57][i];
        shapes+='<g class="ink'+(i%3===0?'2':'1')+'"><path d="M'+cx+' '+(123-h)+'V124" stroke-width="2.6"/><circle cx="'+cx+'" cy="'+(122-h)+'" r="'+(i%3===0?11:8)+'"/></g>';
      });
    }
    return '<div class="art" aria-hidden="true"><svg viewBox="0 0 460 160">'+shapes+'</svg></div>';
  }
  function intro() {
    stop(); phase="intro";
    const lead = pitch ? "依次听两个短音，选出音调更高的那个。连续答对两题，下一对声音就会更接近。" : "先听一小段鼓点，再按原来的节奏敲回来。第一下由你起拍，后面的间隔才算分。";
    page('<section class="intro"><div class="screen"><div class="caps"><span>'+(pitch?"音高挑战":"节奏挑战")+'</span><strong>'+(pitch?"A / B":"TAP")+'</strong></div>'+graphic()+'</div><h1>'+title+'</h1><p class="lead">'+lead+'</p><div class="badges"><span>'+total+' '+unit+'</span><span>'+(pitch?'自适应难度':'每轮 3–6 拍')+'</span><span>可反复听</span></div>'+mainButton("start",pitch?"播放第一组":"听第一段鼓点",true)+'<p class="note">先调低设备音量，再按需调节上方滑块。</p></section>');
    $("start").onclick=begin;
  }
  function begin() {
    results=[]; gap=18; streak=0; newTrial();
  }
  function makeTrial() {
    if (pitch) {
      const low = 330+Math.floor(Math.random()*130);
      const answer = Math.random()<.5 ? 0 : 1;
      return {answer, gap, tones:answer?[low,low+gap]:[low+gap,low]};
    }
    // Each value is an interval, expressed in half-beat units.
    const patterns = [
      [[2,2]], [[2,2,4],[4,2,2]], [[3,1,2],[2,1,3]],
      [[1,1,3,3],[3,3,1,1]], [[2,3,1,2],[3,1,2,3]],
      [[1,2,1,3,2],[2,1,1,3,1]]
    ];
    const tick = choose([192,204,216]);
    const times = [0];
    for (const d of choose(patterns[results.length])) times.push(times.at(-1)+d*tick);
    return {times};
  }
  const bars = [15,25,36,23,47,60,38,21,43,35,20,31,14]
    .map(h=>'<b style="--h:'+h+'px"></b>').join("");
  function newTrial() {
    trial=makeTrial();
    const n=results.length;
    const track = Array.from({length:total},(_,i)=>'<i class="'+(i<n?'used':i===n?'now':'')+'"></i>').join("");
    const viz = pitch?'<div class="meter"><div class="channel a">'+bars+'</div><div class="channel b">'+bars+'</div></div>':
       '<div class="tickrow">'+trial.times.map(()=>'<b></b>').join("")+'</div>';
    const pad = pitch?'<div class="choices"><button id="first" disabled><b>1</b>第一声</button><button id="second" disabled><b>2</b>第二声</button></div>':
       '<button disabled id="tap">敲这里<span>或按空格键</span></button>';
    page('<section><div class="row"><h2>'+title+'</h2><strong>'+fmt(n+1)+' / '+fmt(total)+'</strong></div><div class="track" aria-hidden="true">'+track+'</div><div class="screen live"><div class="caps"><span id="state">准备</span><strong>'+(pitch?'已答对 '+results.filter(r=>r.ok).length+' 题':'本轮 '+trial.times.length+' 拍')+'</strong></div><div id="visual" aria-hidden="true" style="display:contents">'+viz+'</div><div id="status" class="status"></div></div><div id="controls">'+pad+'</div><div id="action"><button class="replay" id="repeat" disabled>再听一遍</button></div><p id="help" class="note">'+(pitch?'可按键盘数字 1 或 2 作答':'想重新起拍，点“再听一遍”即可')+'</p></section>');
    $("repeat").onclick=listen;
    if (pitch) {
      $("first").onclick=()=>answerPitch(0);
      $("second").onclick=()=>answerPitch(1);
    } else {
      $("tap").onpointerdown=e=>{if(e.button===0&&e.isPrimary){e.preventDefault();tap()}};
      $("tap").onclick=e=>{if(e.detail===0)tap()};
    }
    listen();
  }
  function msg(label,text) {
    $("state").textContent=label; $("status").textContent=text; speak(label+"。"+text);
  }
  function pause(reason) {
    stop(); phase="paused";
    if (!$("repeat"))return;
    $("repeat").disabled=false;
    $("repeat").textContent="点此重新播放";
    for(const b of document.querySelectorAll("#controls button"))b.disabled=true;
    msg("已暂停",reason);
  }
  async function listen() {
    stop(); const key=token;
    phase="listening"; hits=[];
    $("repeat").disabled=true; $("repeat").textContent="再听一遍";
    for(const b of document.querySelectorAll("#controls button"))b.disabled=true;
    for(const b of document.querySelectorAll(".channel,.tickrow b"))b.classList.remove("done","lit","on");
    msg("请听",pitch?"两声播完再选":"先听完，等提示再敲");
    try {
      await unlock();
      if(token!==key)return;
      const delay=110;
      const t0=context.currentTime+delay/1000;
      const times = pitch?[0,655]:trial.times;
      const lights=Array.from(document.querySelectorAll(pitch?".channel":".tickrow b"));
      times.forEach((ms,i)=>{
        voice(pitch?trial.tones[i]:(i===0?385:322),t0+ms/1000,pitch ? .425 : .14,!pitch);
        later(delay+ms,()=>{
          lights[i].classList.add("lit");
          if(pitch)$("status").textContent=(i?"第二声":"第一声");
        });
        later(delay+ms+(pitch?430:113),()=>lights[i].classList.remove("lit"));
      });
      later(delay+times.at(-1)+(pitch?540:360),()=>{
        if(context.state!=="running"){pause("音频暂停了，请再试一次");return}
        phase="answer"; $("repeat").disabled=false;
        for(const b of document.querySelectorAll("#controls button"))b.disabled=false;
        msg("轮到你",pitch?"选出较高的那一声":"准备好就敲第一下");
      });
    } catch {
      if(token===key)pause("声音未启动，请重试或换浏览器打开");
    }
  }
  function nextButton() {
    phase="feedback";
    const final=results.length===total;
    $("action").innerHTML=mainButton("next",final?"查看结果":pitch?"听下一组":"听下一段",!final);
    $("next").onclick=final?finish:newTrial;
  }
  function answerPitch(pick) {
    if(phase!=="answer"||!pitch)return;
    const ok=pick===trial.answer;
    results.push({...trial,ok,pick});
    document.querySelector(".live .caps strong").textContent="已答对 "+results.filter(r=>r.ok).length+" 题";
    if(ok) { if(++streak>=2){gap=Math.max(1,gap/Math.SQRT2);streak=0} }
    else {gap=Math.min(48,gap*Math.SQRT2);streak=0}
    document.querySelector(".choices").classList.add("done");
    ["first","second"].forEach((id,i)=>{
      const b=$(id);
      b.disabled=true;
      b.innerHTML=(i?"第二声":"第一声")+(i===trial.answer?' ↑':'')+'<small>'+hz(trial.tones[i])+'</small>';
      if(i===trial.answer)b.classList.add("good");
      else if(i===pick)b.classList.add("bad");
      if(i===trial.answer)document.querySelectorAll(".channel")[i].classList.add("on");
    });
    msg(ok?"答对了":"这次没猜中",(trial.answer?"第二声":"第一声")+"更高，音差 "+hz(trial.gap));
    $("help").textContent=results.length===total?"最后一题完成了":ok?(streak?"再答对一题，音差就会缩小":"下一组更接近，仔细听"):"下一组拉开一点距离";
    nextButton();
  }
  function tap() {
    if(phase!=="answer"||pitch)return;
    const now=performance.now();
    if(hits.length&&now-hits.at(-1)<72)return;
    if(context.state!=="running"){pause("音频已暂停，重新听一遍吧");return}
    hits.push(now);
    voice(hits.length===1?385:322,context.currentTime+.004,.14,true);
    const pad=$("tap");
    pad.classList.add("bump"); later(90,()=>pad.classList.remove("bump"));
    document.querySelectorAll(".tickrow b")[hits.length-1].classList.add("done");
    $("status").textContent="已敲 "+hits.length+" / "+trial.times.length+" 拍";
    if(hits.length===trial.times.length)answerRhythm();
  }
  function answerRhythm() {
    const actual=hits.map(h=>h-hits[0]), target=trial.times;
    const intervals=diff(target), deltas=diff(actual).map((x,i)=>x-intervals[i]);
    const error=mean(deltas.map(Math.abs));
    const score=Math.max(0,Math.min(100,Math.round(100-(error-20)/2.4)));
    results.push({score,error,actual,target});
    const duration=Math.max(target.at(-1),actual.at(-1));
    const dots=a=>a.map(t=>'<i style="left:'+(t/duration*100)+'%"></i>').join("");
    $("visual").innerHTML='<div class="compare"><span>原节奏</span><div>'+dots(target)+'</div><span>你敲的</span><div class="your">'+dots(actual)+'</div></div>';
    msg("本轮 "+score+" 分","每段间隔平均偏差 "+Math.round(error)+" 毫秒");
    const bias=mean(deltas);
    const hint=error<=40?"两条节奏线几乎贴在了一起。":Math.abs(bias)<30?"总时长很接近，再听听长短拍的变化。":bias<0?"你的节奏略快，试着给长拍多留一点时间。":"你的节奏略慢，可以把下一拍稍微提前。";
    const best=Math.min(...deltas.map(Math.abs));
    $("controls").innerHTML='<div class="explain"><strong>最准的一段相差 '+Math.round(best)+' 毫秒</strong><p>'+hint+'</p></div>';
    $("help").textContent="按第一拍对齐，两行圆点越接近越好";
    nextButton();
    // A touch click can follow pointerdown after content has changed.
    const next=$("next");
    next.disabled=true;
    later(240,()=>next.disabled=false);
  }
  function finish() {
    stop(); phase="done";
    const correct=results.filter(r=>r.ok);
    const score=pitch?correct.length:Math.round(mean(results.map(r=>r.score)));
    let note,details;
    if(pitch){
      const best=correct.length?hz(Math.min(...correct.map(r=>r.gap))):"暂无";
      note=score>=10?"连很接近的两个音，你也能抓住其中的高低变化。":score>=7?"下次听音时，试着在心里把第一声多留半秒。":"可以先轻轻哼住第一声，再听第二声是往上走还是往下走。";
      const rows=results.map((r,i)=>'<tr><td>'+fmt(i+1)+'</td><td>'+hz(r.gap)+'</td><td>'+(r.answer?'第二声':'第一声')+'</td><td>'+(r.ok?'答对':'选错')+'</td></tr>').join("");
      details='<div class="metrics"><div>答对的最小音差<strong>'+best+'</strong></div><div>最后一题音差<strong>'+hz(results.at(-1).gap)+'</strong></div></div><details class="history"><summary>查看每题记录</summary><table><thead><tr><th>题号</th><th>音差</th><th>更高的音</th><th>结果</th></tr></thead><tbody>'+rows+'</tbody></table></details>';
    }else{
      note=score>=90?"你的落拍和原节奏相当接近。下一次，试试换只手敲。":score>=65?"基本跟上了。遇到长短拍交替，可以在心里数一拍、半拍。":"试试先用手指在桌面上预演一遍，等节奏熟了再开始。";
      details='<div class="barlist">'+results.map((r,i)=>'<div class="barline"><span>第 '+(i+1)+' 轮</span><i><b style="width:'+r.score+'%"></b></i><strong>'+r.score+' 分</strong></div>').join("")+'</div><p class="note">六轮的间隔偏差平均为 '+Math.round(mean(results.map(x=>x.error)))+' 毫秒</p>';
    }
    page('<section class="result"><h2>'+title+'</h2><div class="screen"><div class="caps"><span>本次成绩</span><strong>'+total+' '+unit+'已完成</strong></div><div class="score">'+score+'<small>'+(pitch?'/ 12 题':'/ 100 分')+'</small></div><div class="sub">'+(pitch?'按答对题数计分':'六轮节奏平均分')+'</div></div><p class="lead">'+note+'</p>'+details+mainButton("restart","再测一次",true)+'</section>');
    speak("测试完成。"+score+(pitch?" 题答对":" 分"));
    $("restart").onclick=begin;
  }
  document.addEventListener("keydown",e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target===volume||e.target.tagName==="SUMMARY")return;
    if(phase==="answer"&&pitch&&(e.key==="1"||e.key==="2")){e.preventDefault();answerPitch(Number(e.key)-1)}
    if(!pitch&&e.code==="Space"&&(phase==="answer"||phase==="listening")){e.preventDefault();tap()}
  });
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden&&(phase==="listening"||phase==="answer"))pause("返回后可以从这一题重新听");
  });
  window.addEventListener("pagehide",()=>{
    if(phase==="listening"||phase==="answer")pause("返回后可以从这一题重新听");
    else {stop(); if($("next"))$("next").disabled=false;}
  });
  $("about").innerHTML=(pitch?"每组两个音，连续答对两题后，频率差除以 √2，答错则乘以 √2。固定 12 题，最小答对音差只记录本次表现。":"首拍不计快慢，比较每两拍之间的时间间隔。平均绝对偏差在 20 毫秒内得 100 分，此后每多 2.4 毫秒扣 1 分，最低 0 分。设备和操作方式可能影响成绩。")+" 声音由浏览器实时合成。参考项目采用 MIT 许可，原许可附于 LICENSE.txt。"+'<span class="ref">'+(pitch?'github.com/yanlola835/Frequency-Discrimination-Threshold-Experiment':'github.com/sergiodaviduo/ear-rhythm-training')+'</span>';
  intro();
})();
