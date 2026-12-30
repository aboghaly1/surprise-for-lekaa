(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const scenes = [...document.querySelectorAll(".scene")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const motion = () => !reduced.matches;
  const gs = () => window.gsap;
  const svg = (view, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" aria-hidden="true">${body}</svg>`;
  const rose = (x,y,s=1,r=0) => `<use href="#rose" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`;
  const leaf = (x,y,s=1,r=0) => `<use href="#leaf" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`;
  const stem = d => `<path d="${d}" fill="none" stroke="#88916a" stroke-width="2.2" stroke-linecap="round"/>`;
  const stems = stem("M260 477 Q242 345 176 195 M260 477 Q278 319 300 130 M260 477 Q310 352 375 221 M260 477 Q230 351 222 262 M260 477 Q300 365 324 297");
  const foliage = [[229,344,.9,175],[239,365,1.15,200],[252,410,.9,165],[278,362,1.1,0],[289,323,.9,-10],[300,365,1.1,25],[320,315,.8,8],[203,274,.9,180],[263,310,.85,175],[338,276,.9,-8],[246,387,.8,185]].map(a=>leaf(...a)).join("");
  const flowers = rose(174,190,.91,-22)+rose(302,132,1.13,13)+rose(375,220,.89,27)+rose(223,262,.8,-18)+rose(323,295,.75,12);
  const rings = `<g fill="none" stroke="#e1ac8d" opacity=".46">
    <ellipse cx="267" cy="245" rx="216" ry="226" stroke-width=".8"/>
    <ellipse cx="267" cy="245" rx="206" ry="216" stroke-width=".55" stroke-dasharray="2 5"/>
    <path d="M50 245H72 M462 245H484 M267 18V35 M267 453V472" stroke-width="1"/>
  </g>`;
  const glints = [[65,150],[98,330],[422,105],[470,265],[123,75],[397,384],[185,422]].map(([x,y])=>`<path d="M${x-5} ${y}h10 M${x} ${y-7}v14" stroke="#f6c79d" stroke-width="1" opacity=".8"/>`).join("");
  $(".hero-botanical").innerHTML = svg("0 0 530 500",rings+glints+stems+foliage+flowers);
  $(".bouquet").innerHTML = svg("70 55 380 430",stems+foliage+flowers);
  const garden = (flip=false) => {
    let art = stem("M0 260 Q55 120 110 45 M0 260 Q92 170 170 120 M0 260 Q18 150 35 90");
    art += [[40,184,.9,-20],[67,151,.8,170],[80,130,.9,-20],[20,210,1,175],[100,175,1,0],[118,155,.8,155]].map(a=>leaf(...a)).join("");
    art += rose(110,45,.7,12)+rose(170,120,.63,35)+rose(35,90,.8,-18);
    return `<div class="garden-spray ${flip?'flip':''}">${svg("-45 -30 260 310",art)}</div>`;
  };
  $(".garden").innerHTML = garden()+garden(true)+garden()+garden(true);
  const names = ["Welcome","The gift","Greetings","The letter","Final wishes"];
  let current=0, busy=false, opened=false;
  const announce = () => { $("#announce").textContent = `Chapter ${current+1} of 5: ${names[current]}`; };
  const persistentAnimations = new Set();
  const animate = (el, frames, opts={}) => {
    if (!el || !motion()) return Promise.resolve();
    const a = el.animate(frames,{duration:600,easing:"cubic-bezier(.22,1,.36,1)",fill:"none",...opts});
    if(opts.fill === "forwards") persistentAnimations.add(a);
    return a.finished.catch(()=>{});
  };
  const wait = ms => new Promise(r=>setTimeout(r,motion()?ms:0));
  function reveal(scene) {
    const items = [...scene.querySelectorAll(".reveal, .letter-paper:not([hidden])")];
    if (!motion()) return;
    if (gs()) gs().fromTo(items,{opacity:0,y:22},{opacity:1,y:0,duration:.85,stagger:.12,clearProps:"transform,opacity"});
    else items.forEach(el=>animate(el,[{opacity:0,transform:"translateY(20px)"},{opacity:1,transform:"translateY(0)"}]));
  }
  async function go(n, force=false) {
    if ((busy && !force) || n===current || !scenes[n]) return;
    busy=true;
    const overlay=$("#transition");
    if (motion()) {
      await animate(overlay,[{opacity:0},{opacity:1}],{duration:320,easing:"ease-in"});
    }
    scenes.forEach((s,i)=>{s.hidden=i!==n;s.classList.toggle("active",i===n);});
    current=n;
    $("#chapter").textContent=`0${n+1} / 05`;
    $("#chapter-name").textContent=names[n];
    $("#progress-fill").style.width=`${(n+1)*20}%`;
    document.body.dataset.scene=n;
    $("#credit").textContent=n===4?"Designed by Ahmed Ghaly":"A DIGITAL NEW YEAR GIFT";
    if(n===0) {
      resetLetter();
      persistentAnimations.forEach(a=>a.cancel());
      persistentAnimations.clear();
      scenes[1].getAnimations({subtree:true}).forEach(a=>a.cancel());
      scenes[3].getAnimations({subtree:true}).forEach(a=>a.cancel());
      if(gs()) gs().set([$(".gift-lid"),...document.querySelectorAll(".bow,.knot,.ribbon"),$(".gift-glow"),$(".bouquet")],{clearProps:"all"});
    }
    window.scrollTo(0,0);
    announce();
    if(motion()) await animate(overlay,[{opacity:1},{opacity:0}],{duration:650});
    reveal(scenes[n]);
    const focusTarget=scenes[n].querySelector("h1,h2");
    if(focusTarget){focusTarget.tabIndex=-1;focusTarget.focus({preventScroll:true});}
    busy=false;
  }
  function particle(kind) {
    const e=document.createElement("i");
    e.className="particle "+kind;
    const size=kind==="star"?1+Math.random()*2.2:7+Math.random()*10;
    const vars={x:Math.random()*100+"%",y:Math.random()*110+"%",size:size+"px",duration:9+Math.random()*15+"s",delay:-Math.random()*22+"s",alpha:kind==="star"?.35+Math.random()*.5:.28+Math.random()*.45,drift:(Math.random()*160-80)+"px"};
    Object.entries(vars).forEach(([k,v])=>e.style.setProperty("--"+k,v));
    $("#particles").append(e);
  }
  for(let i=0;i<32;i++)particle("star");
  for(let i=0;i<15;i++)particle("petal");
  function burst() {
    if(!motion()) return;
    for(let i=0;i<36;i++){
      const e=document.createElement("i");
      e.className="particle petal burst-piece";
      e.style.cssText=`left:50%;top:48%;width:${7+Math.random()*12}px;height:9px;animation:none;opacity:1`;
      document.body.append(e);
      const angle=Math.random()*Math.PI*2, dist=80+Math.random()*Math.min(innerWidth*.42,370);
      animate(e,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${Math.cos(angle)*dist}px,${Math.sin(angle)*dist}px) rotate(${Math.random()*540}deg)`,opacity:0}],{duration:900+Math.random()*900,easing:"ease-out"}).then(()=>e.remove());
    }
  }
  function giftTimeline(lid,bow,bouquet){
    return new Promise(resolve=>{
      const tl=gs().timeline({onComplete:resolve});
      tl.to(bow,{opacity:0,y:-12,scale:.7,duration:.4},0)
        .to($(".ribbon"),{opacity:.25,y:12,duration:.55},.2)
        .to(lid,{x:-55,y:-125,rotation:-24,opacity:0,duration:.85,ease:"power2.inOut"},.25)
        .fromTo($(".gift-glow"),{opacity:.5,scale:.8},{opacity:1,scale:1.8,duration:.7},.3)
        .fromTo(bouquet,{opacity:0,xPercent:-50,yPercent:-35,scale:.55},
          {opacity:1,xPercent:-50,yPercent:-65,scale:1,duration:.9,ease:"power2.out"},.55)
        .to({}, {duration:.55});
    });
  }
  $("#gift").addEventListener("click",async()=>{
    if(busy || current!==1) return;
    busy=true;
    const gift=$("#gift"), lid=$(".gift-lid"), bow=[...document.querySelectorAll(".bow,.knot")], bouquet=$(".bouquet");
    gift.disabled=true;

    if(motion() && gs()){
      burst();
      await giftTimeline(lid,bow,bouquet);
    } else if(motion()){
      bow.forEach(el=>animate(el,[{opacity:1},{opacity:0,transform:"translateY(-12px) scale(.7)"}],{duration:420,fill:"forwards"}));
      await wait(250);
      animate(lid,[{transform:"translate(0,0) rotate(0)"},{transform:"translate(-55px,-125px) rotate(-24deg)",opacity:0}],{duration:850,fill:"forwards"});
      animate($(".gift-glow"),[{opacity:.5,transform:"scale(.8)"},{opacity:1,transform:"scale(1.8)"}],{duration:700,fill:"forwards"});
      burst();
      await wait(420);
      await animate(bouquet,[{opacity:0,transform:"translate(-50%,-35%) scale(.55)"},{opacity:1,transform:"translate(-50%,-65%) scale(1)"}],{duration:900,fill:"forwards"});
      await wait(650);
    }
    await go(2,true);
    gift.disabled=false;
  });
  function resetLetter(){
    opened=false;
    $("#envelope-intro").hidden=false;
    $("#letter-paper").hidden=true;
    $("#open-letter").disabled=false;
  }
  $("#open-letter").addEventListener("click",async()=>{
    if(busy || opened || current!==3)return;
    busy=true;opened=true;
    $("#open-letter").disabled=true;

    if(motion()){
      animate($(".seal"),[{opacity:1},{opacity:0}],{duration:350,fill:"forwards"});
      await animate($(".env-flap"),[{transform:"rotateX(0)"},{transform:"rotateX(175deg)"}],{duration:650,fill:"forwards"});
      const slip=document.createElement("div");
      slip.style.cssText="position:absolute;left:12%;width:76%;height:76%;bottom:12%;background:linear-gradient(#fff3e9,#f4cad0);border-radius:3px;z-index:1";
      $(".envelope").append(slip);
      await animate(slip,[{transform:"translateY(0)"},{transform:"translateY(-75%)"}],{duration:650,fill:"forwards"});
      slip.remove();
    }
    $("#envelope-intro").hidden=true;
    const paper=$("#letter-paper");
    paper.hidden=false;
    window.scrollTo(0,0);
    if(motion()){
      const paragraphs=[...paper.querySelectorAll(".arabic p")];
      if(gs()){
        gs().fromTo(paper,{scaleY:.8,opacity:0},{scaleY:1,opacity:1,duration:.75,clearProps:"all"});
        gs().fromTo(paragraphs,{opacity:0,y:10},{opacity:1,y:0,duration:.55,stagger:.13,delay:.3,clearProps:"all"});
      }else{
        animate(paper,[{opacity:0,transform:"scaleY(.85)"},{opacity:1,transform:"scaleY(1)"}],{duration:750});
        paragraphs.forEach((p,i)=>animate(p,[{opacity:0},{opacity:1}],{delay:250+i*130,duration:500}));
      }
    }
    paper.querySelector(".eyebrow").tabIndex=-1;
    paper.querySelector(".eyebrow").focus({preventScroll:true});
    $("#announce").textContent="Your letter is open.";
    busy=false;
  });
  document.querySelectorAll("[data-next]").forEach(b=>b.addEventListener("click",()=>go(Number(b.dataset.next))));
  // The soundtrack starts only after the visitor explicitly enables sound.
  let soundOn=false, player=null;
  function setSound(enabled){
    soundOn=enabled;
    $("#sound").setAttribute("aria-pressed",String(enabled));
    $("#sound").setAttribute("aria-label",enabled?"Turn sound off":"Turn sound on");
    $("#sound-label").textContent=enabled?"Sound on":"Sound off";
  }
  $("#sound").addEventListener("click",()=>{
    if(soundOn){
      setSound(false);
      if(player) player.pause();
      return;
    }
    if(!window.LEKAA_AUDIO_URL || typeof Audio==="undefined") return;
    if(!player){
      player=new Audio(window.LEKAA_AUDIO_URL);
      player.loop=true;
      player.volume=.45;
    }
    setSound(true);
    const attempt=player.play();
    if(attempt && attempt.catch) attempt.catch(()=>{
      setSound(false);
      $("#sound-label").textContent="Sound unavailable";
      $("#announce").textContent="The soundtrack could not be played.";
    });
  });
  // Optional gentle pointer parallax on the welcome illustration.
  if(matchMedia("(pointer:fine)").matches){
    document.addEventListener("pointermove",e=>{
      if(current!==0 || !motion())return;
      const x=(e.clientX/innerWidth-.5)*12,y=(e.clientY/innerHeight-.5)*10;
      const el=$(".hero-botanical svg");
      if(gs())gs().to(el,{x,y,duration:1,overwrite:true});
    },{passive:true});
  }
  document.body.dataset.scene=0;
  reveal(scenes[0]);
})();
