(() => {
  "use strict";

  const config = window.KAZE_CONFIG || {};
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobileNavigation = matchMedia("(max-width: 999px)");
  const navButton = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".navigation");
  const dialog = document.querySelector("#detail-dialog");
  const dialogContent = document.querySelector("#dialog-content");
  const announcement = document.querySelector("#announcement");
  let lastDialogTrigger = null;
  let effectsReady = false;

  const dishes = {
    tempura: {
      title: "Tempura Soba",
      description: "Soba em caldo leve com camarões empanados e legumes crocantes. Leve e sofisticado.",
      image: "assets/images/tempura-soba.webp",
      alt: "Aquarela de soba com camarões empanados e legumes"
    },
    miso: {
      title: "Miso Ramen",
      description: "Caldo de missô encorpado com carne moída, milho e cebolinha. Sabor intenso e acolhedor.",
      image: "assets/images/miso-ramen.webp",
      alt: "Aquarela de ramen de missô com carne, milho e cebolinha"
    },
    shoyu: {
      title: "Shoyu Ramen",
      description: "Clássico japonês com caldo de shoyu, porco, ovo e brotos. Equilíbrio e tradição.",
      image: "assets/images/shoyu-ramen.webp",
      alt: "Aquarela de ramen de shoyu com porco, ovo e brotos"
    }
  };


  Object.assign(dishes, {
    tonkotsu:{title:"Tonkotsu Ramen",description:"Caldo cremoso, chashu macio, ovo e cebolinha. Profundo e reconfortante.",image:"assets/images/tonkotsu-v3.webp",alt:"Aquarela de ramen com caldo cremoso e chashu"},
    tantan:{title:"Tantan Ramen",description:"Gergelim, carne temperada e um toque de pimenta. Intensidade na medida.",image:"assets/images/tantan-v3.webp",alt:"Aquarela de ramen de gergelim com bok choy e toque picante"},
    vegetal:{title:"Ramen do Jardim",description:"Cogumelos, folhas verdes, milho e caldo de vegetais. Leve, vivo e cheio de sabor.",image:"assets/images/vegetal-v3.webp",alt:"Aquarela de ramen com cogumelos e vegetais"}
  });
  function announce(message) {
    announcement.textContent = "";
    requestAnimationFrame(() => { announcement.textContent = message; });
  }

  function setNavigation(open) {
    document.body.classList.toggle("nav-open", open);
    navButton.setAttribute("aria-expanded", String(open));
    navButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.inert = mobileNavigation.matches && !open;
  }

  navButton.addEventListener("click", () => setNavigation(navButton.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", event => {
    if (event.target.closest("a,button")) setNavigation(false);
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".site-header")) setNavigation(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && document.body.classList.contains("nav-open")) {
      setNavigation(false);
      navButton.focus();
    }
  });
  mobileNavigation.addEventListener("change", () => setNavigation(false));
  setNavigation(false);

  const sectionLinks = [...document.querySelectorAll(".nav-link")];
  const sections = [...document.querySelectorAll("#home,#cardapio,#sobre,#contato")];
  let activeFrame = 0;
  function updateActiveSection() {
    activeFrame = 0;
    const marker = innerHeight * .38;
    let active = sections[0].id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= marker) active = section.id;
    }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 80) active = "contato";
    if (effectsReady) updateScrollEffects();
    for (const link of sectionLinks) {
      const current = link.hash === "#" + active;
      link.classList.toggle("is-active", current);
      if (current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }
  addEventListener("scroll", () => {
    if (!activeFrame) activeFrame = requestAnimationFrame(updateActiveSection);
  }, { passive: true });
  addEventListener("resize", updateActiveSection, { passive: true });
  updateActiveSection();

  function textElement(tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function openDialog(trigger, content) {
    lastDialogTrigger = trigger;
    dialogContent.replaceChildren(...content);
    document.body.classList.add("dialog-open");
    dialog.showModal();
  }

  function closeDialog() { dialog.close(); }
  dialog.querySelector(".dialog-close").addEventListener("click", closeDialog);
  dialog.addEventListener("click", event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) closeDialog();
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    lastDialogTrigger?.focus({ preventScroll: true });
  });

  document.querySelectorAll("[data-dish]").forEach(button => {
    button.addEventListener("click", () => {
      const dish = dishes[button.dataset.dish];
      if (!dish) return;
      const image = new Image();
      image.src = dish.image;
      image.alt = dish.alt;
      image.className = "dialog-image" + (button.dataset.dish !== "tempura" ? " dialog-image--wide" : "");
      const heading = textElement("h2", dish.title);
      heading.id = "dialog-title";
      const contact = textElement("button", "Reservar uma mesa", "brush-link");
      contact.type = "button";
      contact.addEventListener("click", () => {
        closeDialog();
        requestAnimationFrame(() => document.querySelector("#reserva").scrollIntoView({behavior: reducedMotion.matches ? "instant" : "smooth"}));
      });
      openDialog(button, [image, textElement("p", "Nossa cozinha", "eyebrow"), heading, textElement("p", dish.description), contact]);
    });
  });

  document.querySelectorAll("[data-about]").forEach(button => {
    button.addEventListener("click", () => {
      const heading = textElement("h2", "Um sopro do Japão");
      heading.id = "dialog-title";
      const link = textElement("a", "Conheça o menu", "brush-link");
      link.href = "#cardapio";
      link.addEventListener("click", closeDialog);
      openDialog(button, [
        textElement("p", "Kaze no Tare", "eyebrow"),
        heading,
        textElement("p", "Mais que um restaurante, somos um refúgio para quem busca autenticidade. Cada tigela reflete a tradição japonesa e o cuidado em transformar o simples em especial."),
        textElement("p", "Caldos artesanais, ingredientes selecionados e um toque contemporâneo. A essência do ramen japonês em cada tigela."),
        link
      ]);
    });
  });

  if (config.phoneLabel) document.querySelectorAll("[data-phone]").forEach(element => { element.textContent = config.phoneLabel; });
  if (config.address) document.querySelectorAll("[data-address]").forEach(element => { element.textContent = config.address; });

  function safeUrl(value, allowTelephone = false) {
    if (!value || typeof value !== "string") return "";
    try {
      const url = new URL(value, location.href);
      if (url.protocol === "https:" || (allowTelephone && url.protocol === "tel:")) return url.href;
    } catch { /* Um canal ausente continua abrindo os contatos locais. */ }
    return "";
  }

  function openContact(trigger, socialName) {
    const heading = textElement("h2", socialName ? "Vamos nos encontrar" : "Um encontro à nossa mesa");
    heading.id = "dialog-title";
    const contact = document.createElement("div");
    contact.className = "dialog-contact";
    const phoneUrl = safeUrl(config.phoneHref, true);
    const phone = textElement(phoneUrl ? "a" : "p", config.phoneLabel || "Contato ilustrativo");
    if (phoneUrl) phone.href = phoneUrl;
    contact.append(phone, textElement("address", config.address || "Endereço ilustrativo"));
    const menu = textElement("a", "Explorar o menu", "brush-link");
    menu.href = "#pratos";
    menu.addEventListener("click", closeDialog);
    openDialog(trigger, [
      textElement("p", socialName || "Reserva", "eyebrow"),
      heading,
      textElement("p", socialName ? "Nosso encontro também pode começar por aqui." : "Fale com a equipe para consultar a disponibilidade da sua mesa."),
      contact,
      menu
    ]);
  }

  const socialNames = {instagram: "Instagram", x: "X", facebook: "Facebook", whatsapp: "WhatsApp", tripadvisor: "Tripadvisor"};
  document.querySelectorAll("[data-social]").forEach(button => {
    button.addEventListener("click", () => {
      const channel = button.dataset.social;
      const url = safeUrl(config.social?.[channel]);
      if (url) window.open(url, "_blank", "noopener,noreferrer");
      else openContact(button, socialNames[channel]);
    });
  });

  /* Vento leve: poucos sprites reais, sempre da direita para a esquerda.
     WAAPI anima só transform/opacity e pausa quando a aba fica oculta. */
  const wind = document.querySelector(".sakura-wind");
  let flights = [];
  let resizeTimer;

  function clearWind() {
    for (const flight of flights) flight.cancel();
    flights = [];
    wind.replaceChildren();
  }

  function syncPlayback() {
    const pause = document.hidden || reducedMotion.matches;
    for (const flight of flights) pause ? flight.pause() : flight.play();
  }

  function buildWind() {
    clearWind();
    if (reducedMotion.matches) return;
    const width = innerWidth;
    const height = innerHeight;
    const count = width < 600 ? 5 : 8;
    for (let i = 0; i < count; i++) {
      const particle = document.createElement("span");
      particle.className = "sakura-flight";
      const sprite = document.createElement("i");
      const flower = i % 4 === 0;
      sprite.className = "sakura-sprite " + (flower ? "sakura-sprite--flower" : "sakura-sprite--petal");
      const scale = flower ? .37 + (i % 3) * .04 : .26 + (i % 4) * .055;
      sprite.style.setProperty("--s", String(scale));
      particle.append(sprite);
      wind.append(particle);

      const startY = -height * .24 + ((i * .173) % 1) * height * .9;
      const drift = height * (.38 + (i % 3) * .11);
      const sway = 28 + (i % 3) * 17;
      const duration = 23000 + (i % 4) * 3100;
      const rotation = (i * 47) % 180;
      const alpha = flower ? .77 : .85;
      const frames = [
        {transform: "translate3d(" + (width + 70) + "px," + startY + "px,0) rotate(" + rotation + "deg)", opacity: 0, offset: 0},
        {transform: "translate3d(" + (width * .91) + "px," + (startY + drift * .08) + "px,0) rotate(" + (rotation - 20) + "deg)", opacity: alpha, offset: .1},
        {transform: "translate3d(" + (width * .66) + "px," + (startY + drift * .32 + sway) + "px,0) rotate(" + (rotation - 72) + "deg)", opacity: alpha, offset: .33},
        {transform: "translate3d(" + (width * .33) + "px," + (startY + drift * .66 - sway * .3) + "px,0) rotate(" + (rotation - 135) + "deg)", opacity: alpha, offset: .66},
        {transform: "translate3d(" + (-50) + "px," + (startY + drift) + "px,0) rotate(" + (rotation - 210) + "deg)", opacity: alpha, offset: .94},
        {transform: "translate3d(-110px," + (startY + drift + 25) + "px,0) rotate(" + (rotation - 225) + "deg)", opacity: 0, offset: 1}
      ];
      const animation = particle.animate(frames, {duration, iterations: Infinity, easing: "linear"});
      animation.currentTime = duration * ((i * .137 + .08) % 1);
      flights.push(animation);
    }
    syncPlayback();
  }

  document.addEventListener("visibilitychange", syncPlayback);
  reducedMotion.addEventListener("change", buildWind);
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildWind, 200);
  }, {passive: true});
  addEventListener("pagehide", clearWind);
  addEventListener("pageshow", () => { if (!flights.length) buildWind(); });
  buildWind();

  // Header: um único ciclo de scroll controla visibilidade e giro das artes.
  const header = document.querySelector(".site-header");
  const artNodes = [...document.querySelectorAll("[data-art]")];
  let lastHeaderY = scrollY, headerDirection = 0, headerTravel = 0;
  function updateScrollEffects() {
    const y = Math.max(0,scrollY), delta=y-lastHeaderY;
    header.classList.toggle("is-scrolled", y>24);
    if (y<90 || document.body.classList.contains("nav-open") || document.body.classList.contains("dialog-open")) {
      header.classList.remove("is-hidden");headerTravel=0;
    } else if (Math.abs(delta)>.5) {
      const direction = Math.sign(delta);
      if(direction!==headerDirection){headerDirection=direction;headerTravel=0;}
      headerTravel+=Math.abs(delta);
      if(headerTravel>14)header.classList.toggle("is-hidden",direction>0);
    }
    lastHeaderY=y;
    if(!reducedMotion.matches){
      for(const art of artNodes){
        const bounds=art.getBoundingClientRect();
        if(bounds.bottom<0||bounds.top>innerHeight)continue;
        const progress=Math.max(0,Math.min(1,(innerHeight-bounds.top)/(innerHeight+bounds.height)));
        art.querySelector(".art-spin").style.setProperty("--art-turn",((.5-progress)*24).toFixed(2)+"deg");
      }
    }
  }

  // Carrossel nativo, com touch/trackpad, setas e navegação por teclado.
  const menuTrack=document.querySelector("#pratos");
  const menuPrev=document.querySelector("[data-menu-prev]");
  const menuNext=document.querySelector("[data-menu-next]");
  const menuCounter=document.querySelector("[data-menu-count]");
  let menuFrame=0;
  function menuStep(){
    const cards=[...menuTrack.children];
    return cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft:menuTrack.clientWidth;
  }
  function updateMenu(){
    menuFrame=0;
    const step=menuStep(),total=menuTrack.children.length;
    const first=Math.round(menuTrack.scrollLeft/step);
    const visible=Math.max(1,Math.round(menuTrack.clientWidth/step));
    menuPrev.disabled=menuTrack.scrollLeft<4;
    menuNext.disabled=menuTrack.scrollLeft>=menuTrack.scrollWidth-menuTrack.clientWidth-4;
    menuCounter.textContent=visible===1?String(first+1).padStart(2,"0"):String(first+1).padStart(2,"0")+"–"+String(Math.min(total,first+visible)).padStart(2,"0");
  }
  function moveMenu(direction){
    menuTrack.scrollBy({left:direction*menuStep(),behavior:reducedMotion.matches?"instant":"smooth"});
  }
  menuPrev.addEventListener("click",()=>moveMenu(-1));
  menuNext.addEventListener("click",()=>moveMenu(1));
  menuTrack.addEventListener("scroll",()=>{if(!menuFrame)menuFrame=requestAnimationFrame(updateMenu);},{passive:true});
  menuTrack.addEventListener("keydown",event=>{
    if(event.target!==menuTrack)return;
    if(event.key==="ArrowRight"||event.key==="ArrowLeft"){event.preventDefault();moveMenu(event.key==="ArrowRight"?1:-1);}
  });
  const menuResize=new ResizeObserver(updateMenu);menuResize.observe(menuTrack);updateMenu();

  // Textos ilustrativos, identificados na própria seção.
  const reviews=[
    {title:"Sabor leve como o vento",quote:"Cada colherada parecia um abraço quente num dia frio. O melhor ramen que já experimentei!",author:"Marina K."},
    {title:"Uma pausa que fica",quote:"O caldo chega cheio de sabor, a conversa vai longe e o tempo parece passar mais devagar.",author:"Rafael M."},
    {title:"Vontade de voltar",quote:"Entre a primeira colherada e a última conversa, a noite ganhou um lugar especial na memória.",author:"Ana C."}
  ];
  const reviewRoot=document.querySelector(".review"),reviewContent=document.querySelector("[data-review-content]");
  const reviewDots=[...document.querySelectorAll("[data-review-dot]")];
  let reviewIndex=0,reviewToken=0,reviewAnimation=null;
  function writeReview(){
    const review=reviews[reviewIndex];
    reviewContent.querySelector("h2").textContent=review.title;
    reviewContent.querySelector("blockquote p").textContent=review.quote;
    reviewContent.querySelector("cite").textContent=review.author;
  }
  async function showReview(index,direction=1){
    reviewIndex=(index+reviews.length)%reviews.length;
    const token=++reviewToken;
    reviewDots.forEach((dot,i)=>dot.setAttribute("aria-pressed",String(i===reviewIndex)));
    if(reviewAnimation)reviewAnimation.cancel();
    if(reducedMotion.matches){writeReview();return;}
    reviewAnimation=reviewContent.animate([{opacity:1,transform:"translateX(0)"},{opacity:0,transform:"translateX("+(-direction*25)+"px)"}],{duration:150,easing:"ease-in",fill:"forwards"});
    try{await reviewAnimation.finished;}catch{}
    if(token!==reviewToken)return;
    writeReview();
    reviewAnimation=reviewContent.animate([{opacity:0,transform:"translateX("+(direction*35)+"px)"},{opacity:1,transform:"translateX(0)"}],{duration:450,easing:"cubic-bezier(.2,.7,.2,1)",fill:"forwards"});
  }
  document.querySelector("[data-review-prev]").addEventListener("click",()=>showReview(reviewIndex-1,-1));
  document.querySelector("[data-review-next]").addEventListener("click",()=>showReview(reviewIndex+1,1));
  reviewDots.forEach(dot=>dot.addEventListener("click",()=>showReview(Number(dot.dataset.reviewDot),Number(dot.dataset.reviewDot)>=reviewIndex?1:-1)));
  reviewRoot.addEventListener("keydown",event=>{
    if(event.key==="ArrowRight"||event.key==="ArrowLeft"){event.preventDefault();showReview(reviewIndex+(event.key==="ArrowRight"?1:-1),event.key==="ArrowRight"?1:-1);}
  });
  let reviewTouch=null;
  reviewRoot.addEventListener("pointerdown",event=>{if(event.pointerType!=="mouse")reviewTouch={x:event.clientX,y:event.clientY};});
  reviewRoot.addEventListener("pointerup",event=>{
    if(!reviewTouch)return;
    const dx=event.clientX-reviewTouch.x,dy=event.clientY-reviewTouch.y;
    reviewTouch=null;
    if(Math.abs(dx)>45&&Math.abs(dy)<80)showReview(reviewIndex+(dx<0?1:-1),dx<0?1:-1);
  });

  // Solicitação local; disponibilidade sempre confirmada pela equipe.
  const reservationForm=document.querySelector(".reservation-form");
  const dateField=reservationForm.elements.date;
  const today=new Date();
  dateField.min=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
  reservationForm.addEventListener("submit",event=>{
    event.preventDefault();if(!reservationForm.reportValidity())return;
    const data=new FormData(reservationForm);
    const heading=textElement("h2","A mesa começa aqui");heading.id="dialog-title";
    const summary=document.createElement("div");summary.className="reservation-summary";
    const date=new Intl.DateTimeFormat("pt-BR",{dateStyle:"long"}).format(new Date(data.get("date")+"T12:00:00"));
    summary.append(textElement("p",String(data.get("name"))),textElement("p",date+" · "+data.get("time")),textElement("p",(data.get("guests")==="1"?"1 pessoa":data.get("guests")==="9+"?"9 ou mais pessoas":data.get("guests")+" pessoas")));
    const link=textElement("a","Voltar à apresentação","brush-link");
    const reservationUrl=safeUrl(config.reservationUrl);
    link.href=reservationUrl||"#contato";
    if(!reservationUrl)link.addEventListener("click",closeDialog);
    openDialog(reservationForm.querySelector("button"),[textElement("p","Sua solicitação de reserva","eyebrow"),heading,textElement("p","Confira o exemplo. Esta demonstração não envia seus dados nem realiza reservas."),summary,link]);
  });

  // Reveal e giro usam camadas distintas, sem competir pelo transform.
  const motionAnimations=[];
  function animateIn(element,options={}){
    element.classList.add("is-revealed");
    if(reducedMotion.matches)return;
    const art=element.hasAttribute("data-art");
    const animation=element.animate(
      art?[{opacity:0,transform:element.dataset.art==="hero"?"translateY(18px) rotate(-14deg) scale(.80)":"translateY(65px) rotate(-19deg) scale(.91)"},{opacity:1,transform:"translateY(0) rotate(0) scale(1)"}]:
          [{opacity:0,transform:"translateY(40px)"},{opacity:1,transform:"translateY(0)"}],
      {duration:art?1350:900,delay:options.delay||0,easing:"cubic-bezier(.18,.7,.15,1)",fill:"both"});
    motionAnimations.push(animation);
  }
  const revealObserver=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      animateIn(entry.target);revealObserver.unobserve(entry.target);
    }
  },{threshold:.14,rootMargin:"0px 0px -6% 0px"});
  if(!reducedMotion.matches){
    document.documentElement.classList.add("motion-ready");
    document.querySelectorAll("[data-reveal], [data-art='menu']").forEach(element=>revealObserver.observe(element));
  }else{
    document.querySelectorAll("[data-reveal],[data-art]").forEach(element=>element.classList.add("is-revealed"));
  }
  reducedMotion.addEventListener("change",()=>{
    if(reducedMotion.matches){
      revealObserver.disconnect();motionAnimations.forEach(animation=>animation.cancel());
      document.documentElement.classList.remove("motion-ready");
      document.querySelectorAll("[data-reveal],[data-art]").forEach(element=>element.classList.add("is-revealed"));
      artNodes.forEach(art=>art.querySelector(".art-spin").style.setProperty("--art-turn","0deg"));
    }
  });
  function enterHero(){
    const enters=[...document.querySelectorAll("[data-enter]")];
    enters.forEach((element,index)=>{
      const targets=element.tagName==="H1"?[...element.children]:[element];
      element.style.opacity="1";
      targets.forEach((target,subIndex)=>{
        if(reducedMotion.matches)return;
        motionAnimations.push(target.animate([{opacity:0,transform:"translateY(45px)"},{opacity:1,transform:"translateY(0)"}],{duration:900,delay:index*100+subIndex*80,easing:"cubic-bezier(.18,.7,.15,1)",fill:"both"}));
      });
    });
    animateIn(document.querySelector("[data-art='hero']"),{delay:120});
  }

  // O círculo da própria logo é revelado ao longo de uma máscara SVG.
  const loader=document.querySelector(".site-loader");
  const pageShell=document.querySelector(".page-shell");
  const trace=document.querySelector(".loader-circle-trace");
  let openingFinished=false,traceAnimation;
  async function finishOpening(skip=false){
    if(openingFinished)return;openingFinished=true;
    clearTimeout(window.kazeOpeningFallback);
    if(skip&&traceAnimation)traceAnimation.cancel();
    if(!reducedMotion.matches){
      const out=loader.animate([{opacity:1},{opacity:0}],{duration:skip?180:420,easing:"ease-in-out",fill:"forwards"});
      try{await out.finished;}catch{}
    }
    loader.hidden=true;
    document.documentElement.classList.remove("js-pending");
    pageShell.inert=false;
    enterHero();
  }
  async function startOpening(){
    pageShell.inert=true;
    if(reducedMotion.matches){finishOpening(true);return;}
    traceAnimation=trace.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1100,easing:"cubic-bezier(.3,.1,.25,1)",fill:"forwards"});
    const important=[...document.querySelectorAll(".hero-art img,.brand img")].map(image=>image.decode?image.decode().catch(()=>{}):Promise.resolve());
    const ready=Promise.all([document.fonts.ready,...important]);
    await Promise.all([Promise.race([ready,new Promise(resolve=>setTimeout(resolve,3300))]),traceAnimation.finished.catch(()=>{})]);
    finishOpening();
  }
  effectsReady=true;updateScrollEffects();
  startOpening().catch(()=>finishOpening(true));
  addEventListener("pagehide",event=>{if(!event.persisted){revealObserver.disconnect();menuResize.disconnect();}});

})();



