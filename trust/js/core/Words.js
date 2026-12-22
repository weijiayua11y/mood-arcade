var Words = {
  text: {},
  get: function(id){return Words.text[id]},
  convert: function(){
    var holder = document.createElement("div");
    holder.innerHTML = window.trustWords;
    holder.querySelectorAll("p[id]").forEach(function(p) {Words.text[p.id]=p.innerHTML});
    return Q.resolve(Words.text);
  }
};
