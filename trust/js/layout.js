(function(){
  var main = document.getElementById("main"), footer = document.getElementById("footer");
  function fit(){
    var w = window.innerWidth, h = window.innerHeight-(window.innerHeight<500?44:60);
    var scale = Math.min(w/990,h/570,1.15);
    main.style.width = Math.min(2020,Math.round(w/scale))+"px";
    main.style.height = Math.min(1360,Math.round(h/scale))+"px";
    main.style.top = h/2+"px";
    main.style.transform = "translate(-50%,-50%) scale("+scale+")";
  }
  fit();
  window.addEventListener("resize",fit);
  window.addEventListener("keydown",function(e){
    if((e.code==="Enter" || e.code==="Space") && e.target.matches('[role="button"]')){
      e.preventDefault();e.target.click();
    }
  });
})();