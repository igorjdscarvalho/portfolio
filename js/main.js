/* ===== Rolagem entre páginas =====
   - Atualizar (F5): sempre volta ao topo, mesmo que o navegador queira lembrar a posição.
   - Botão do navegador (voltar/avançar): devolve a página à posição exata em que estava (a posição é guardada ao sair).
   - Botão "Voltar" de um projeto: abre a página inicial com aquele projeto na mesma posição em que estava na lista.
   Tudo em sessionStorage (só nesta aba); se ele estiver bloqueado, o navegador segue o comportamento normal. */
(() => {
  const store = {
    get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del: k => { try { sessionStorage.removeItem(k); } catch (e) {} }
  };
  const navType = (performance.getEntriesByType("navigation")[0] || {}).type || "navigate";
  const here = "sc:" + location.pathname;
  const isHome = !!document.querySelector(".projects");
  const jump = y => scrollTo({ top: y, left: 0, behavior: "instant" });   // "instant" ignora o scroll-behavior:smooth do site
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  const save = () => store.set(here, String(Math.round(scrollY)));
  addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") save(); });

  /* aplica a posição agora e de novo quando a página termina de carregar (imagens, fontes), até o usuário mexer na rolagem */
  function hold(getY) {
    let touched = false;
    const mark = () => { touched = true; };
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach(t => addEventListener(t, mark, { once: true, passive: true }));
    const apply = () => { if (!touched) jump(getY()); };
    apply();
    requestAnimationFrame(() => { apply(); requestAnimationFrame(apply); });
    addEventListener("load", () => { apply(); setTimeout(apply, 120); }, { once: true });
  }

  /* index: ao clicar num projeto, guarda qual era e onde estava na tela */
  if (isHome) {
    document.addEventListener("click", e => {
      const a = e.target.closest && e.target.closest(".proj__link");
      if (!a) return;
      const li = a.closest(".proj");
      store.set("pj:from", JSON.stringify({
        slug: a.getAttribute("href").split("/").pop().replace(".html", ""),
        y: Math.round(scrollY), off: Math.round(li.getBoundingClientRect().top)
      }));
    });
  }
  /* projeto: o botão "Voltar" pede para a página inicial devolver aquele projeto à posição de origem */
  const back = document.querySelector(".pj__back");
  if (back) back.addEventListener("click", () => {
    store.set("pj:return", location.pathname.split("/").pop().replace(".html", ""));
  });

  const keepY = parseFloat(store.get("lang:keep"));   // trocou de idioma: a página recarregou, volta ao mesmo ponto
  store.del("lang:keep");
  if (isFinite(keepY)) {
    hold(() => keepY);
  } else if (navType === "reload") {
    store.del(here);
    hold(() => 0);
    if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);   // sem âncora, nada puxa a página para baixo
  } else if (navType === "back_forward") {
    const y = parseFloat(store.get(here));
    if (isFinite(y)) hold(() => y);
  } else if (isHome && store.get("pj:return")) {
    const slug = store.get("pj:return");
    store.del("pj:return");
    let from = null;
    try { from = JSON.parse(store.get("pj:from")); } catch (e) {}
    const li = [...document.querySelectorAll(".proj")].find(l => (l.querySelector(".proj__link") || {}).getAttribute("href") === "projetos/" + slug + ".html");
    if (li && from) {
      const target = () => from.slug === slug
        ? from.y                                                          // o mesmo projeto: exatamente onde estava
        : Math.max(0, li.getBoundingClientRect().top + scrollY - from.off);   // outro projeto (chegou pelos cards): mesma altura de tela
      hold(target);
    }
  }
})();

(() => {
  /* ===== Ajustes rápidos ===== */
  const t = (window.i18n && window.i18n.t) || (s => s);   // texto no idioma escolhido (veja js/i18n.js)
  const WORDS_PT = ["marcas.", "websites.", "redes sociais.", "impressos."];
  const getWords = () => WORDS_PT.map(t);
  const INTERVAL = 2550; // ms entre uma troca e outra
  const SPEED    = 600;  // ms que cada letra leva para subir
  const WAVE     = 360;  // ms entre o começo da primeira e o da última letra

  const root    = document.documentElement;
  document.querySelector(".curtain__bar").append(document.querySelector(".header__in").cloneNode(true));
  const rotator = document.querySelector(".rotator");
  let schedule = () => {};   // (a palavra rotativa só existe na Hero da página inicial; nas páginas de projeto fica vazio)
  if (rotator) {
  rotator.style.setProperty("--speed", SPEED + "ms");
  rotator.setAttribute("data-i18n-skip", "");   // as letras são montadas aqui (a troca de idioma não mexe nelas)

  const build = () => getWords().map(text => {
    const word = document.createElement("span");
    word.className = "word";
    for (const letter of text) {
      const c = document.createElement("span");
      c.className = "char";
      c.textContent = letter;
      if (letter === " ") c.classList.add("char--space");
      word.append(c);
    }
    rotator.append(word);
    return word;
  });
  let words = build();

  /* O atraso de cada letra segue a posição dela, da esquerda para a direita */
  function fit() {
    const left = rotator.getBoundingClientRect().left;
    const full = Math.max(...words.map(w => w.getBoundingClientRect().width));
    rotator.querySelectorAll(".char").forEach(c => {
      const r = c.getBoundingClientRect();
      const pos = Math.min(1, Math.max(0, (r.left + r.width / 2 - left) / full));
      c.style.setProperty("--d", Math.round(pos * WAVE) + "ms");
    });
  }

  let current = 0, timer;
  function next() {
    const out = words[current];
    current = (current + 1) % words.length;
    const inn = words[current];
    inn.querySelectorAll(".char").forEach(c => c.style.transition = "none");
    inn.classList.remove("is-out");
    void inn.offsetWidth;
    inn.querySelectorAll(".char").forEach(c => c.style.transition = "");
    out.classList.replace("is-in", "is-out");
    inn.classList.add("is-in");
    schedule();
  }
  schedule = function () {
    clearTimeout(timer);
    if (!document.hidden && !root.classList.contains("menu-open")) timer = setTimeout(next, INTERVAL);
  };
  document.addEventListener("visibilitychange", schedule);

  const ready = Promise.race([
    Promise.all([document.fonts.load('500 100px "Geist"'), document.fonts.load('100px "Geist Pixel"')]),
    new Promise(r => setTimeout(r, 1200))
  ]).catch(() => {});
  ready.then(() => {
    fit();
    requestAnimationFrame(() => requestAnimationFrame(() => { words[0].classList.add("is-in"); schedule(); }));
  });
  document.fonts.ready.then(fit);
  document.fonts.addEventListener("loadingdone", fit);
  window.addEventListener("resize", fit);
  /* troca de idioma: as palavras são refeitas no idioma novo, mantendo a que está na tela */
  window.addEventListener("i18n:change", () => {
    const keep = current;
    rotator.querySelectorAll(".word").forEach(w => w.remove());
    words = build();
    const w = words[keep];
    w.querySelectorAll(".char").forEach(c => c.style.transition = "none");
    w.classList.add("is-in");
    fit();
    void w.offsetWidth;
    w.querySelectorAll(".char").forEach(c => c.style.transition = "");
  });
  }   // fim da Hero (rotator)

  /* ===== Pontos =====
     Mouse: um grupo de pontos acompanha o cursor.
     Clique ou toque (e arraste): onda que se expande e some. */
  const WAVE_LIFE  = 1750; // ms de duração
  const WAVE_SIZE  = 240;  // px que a onda alcança no celular
  const WAVE_BIG   = 360;  // px que a onda alcança no desktop
  const WAVE_BAND  = 34;   // px de espessura do anel
  const WAVE_CORE  = .6;   // força do centro (0 a 1)
  const DRAG_STEP  = 52;   // px arrastados entre uma onda e outra
  const LENS_SIZE  = 128;  // raio do grupo que segue o cursor
  const LENS_PUSH  = 20;   // px que os pontos são afastados do centro
  const LENS_EASE  = 110;  // ms de atraso em relação ao cursor

  const waveColor = getComputedStyle(root).getPropertyValue("--wave").trim();
  /* o mesmo efeito vale para a Hero e para o rodapé: cada um recebe a sua seção, as linhas-guia e o canvas */
  function initDots(hero, guides, canvas, opt = {}) {
  const ctx    = canvas.getContext("2d");
  const color = opt.color || waveColor, amul = opt.alpha == null ? 1 : opt.alpha, useLens = opt.lens !== false;
  const ok = () => !opt.enabled || opt.enabled();      // Sobre/Agendar: só funcionam quando o branco já está na tela
  const topY = () => opt.visibleTop ? opt.visibleTop() : -Infinity;   // y (na janela) a partir de onde este fundo está visível; mouse/toque acima disso não conta
  /* espelho: uma segunda tela (a faixa do Sobre) recebe uma cópia do desenho, então o rodapé e a faixa são um desenho só, sem corte na emenda */
  function mirrorSync() {
    const m = opt.mirror; if (!m) return;
    if (canvas.hidden || !(opt.mirrorOn && opt.mirrorOn())) { m.hidden = true; return; }
    if (m.width !== canvas.width || m.height !== canvas.height) { m.width = canvas.width; m.height = canvas.height; }
    const mc = m.getContext("2d");
    mc.clearRect(0, 0, m.width, m.height);
    mc.drawImage(canvas, 0, 0);
    m.hidden = false;
  }
  let ripples = [], raf = 0, last = null, W = 0, H = 0, gap = 20, start = 0, prev = 0;
  let mouse = null;                              // posição do mouse na janela
  const lens = { x: 0, y: 0, a: 0 };             // a = intensidade (0 a 1)

  function sizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // os pontos se alinham às linhas-guia
    const col = (guides.offsetWidth - 1) / 6;
    gap = col / (window.innerWidth < 700 ? 3 : Math.max(3, Math.round(col / 22)));
    start = guides.offsetLeft % gap;
    kick();
  }
  function kick() { if (!raf) { prev = 0; raf = requestAnimationFrame(draw); } }

  function draw(now) {
    const dt = prev ? Math.min(64, Math.max(0, now - prev)) : 16; prev = now;
    ctx.clearRect(0, 0, W, H);
    ripples = ripples.filter(w => now - w.t < WAVE_LIFE);
    if (!ok()) ripples = [];

    // grupo do cursor: persegue o mouse e some quando ele sai da Hero
    let tx = lens.x, ty = lens.y, on = 0;
    if (mouse && useLens && ok() && !root.classList.contains("menu-open")) {
      const box = hero.getBoundingClientRect();
      const x = mouse.x - box.left, y = mouse.y - box.top;
      if (y >= 0 && y <= box.height && mouse.y >= topY()) { tx = x; ty = y; on = 1; }
    }
    if (on && lens.a < .01) { lens.x = tx; lens.y = ty; }
    const k = 1 - Math.exp(-dt / LENS_EASE);
    lens.x += (tx - lens.x) * k;
    lens.y += (ty - lens.y) * k;
    lens.a += (on - lens.a) * (1 - Math.exp(-dt / 140));
    const settled = Math.abs(on - lens.a) < .005 && Math.hypot(tx - lens.x, ty - lens.y) < .3;
    if (settled) { lens.a = on; lens.x = tx; lens.y = ty; }

    if (!ripples.length && !lens.a) { raf = 0; canvas.hidden = true; mirrorSync(); return; }   // some por completo
    canvas.hidden = false;

    const size = window.innerWidth < 1024 ? WAVE_SIZE : WAVE_BIG;
    const live = ripples.map(w => {
      const age = Math.max(0, now - w.t), p = age / WAVE_LIFE;
      return {
        x: w.x, y: w.y,
        radius: size * (1 - Math.pow(1 - p, 2.4)),
        ring: Math.min(1, age / 120) * Math.pow(1 - p, 1.3),
        core: WAVE_CORE * Math.min(1, age / 150) * Math.pow(Math.max(0, 1 - age / 1000), 1.5)
      };
    });

    // sem onda, basta desenhar em volta do cursor
    let x0 = start, x1 = W, y0 = gap / 2, y1 = H;
    if (!live.length) {
      x0 = start + Math.max(0, Math.floor((lens.x - LENS_SIZE - start) / gap)) * gap;
      y0 = gap / 2 + Math.max(0, Math.floor((lens.y - LENS_SIZE - gap / 2) / gap)) * gap;
      x1 = Math.min(W, lens.x + LENS_SIZE);
      y1 = Math.min(H, lens.y + LENS_SIZE);
    }

    ctx.fillStyle = color;
    for (let x = x0; x < x1; x += gap) {
      for (let y = y0; y < y1; y += gap) {
        let v = 0, px = x, py = y;
        for (const w of live) {
          const d = Math.hypot(x - w.x, y - w.y);
          const ring = w.ring * Math.exp(-Math.pow((d - w.radius) / WAVE_BAND, 2));
          const core = w.core * Math.exp(-Math.pow(d / 62, 2));
          v = Math.max(v, ring, core);   // ondas sobrepostas não somam brilho
        }
        if (lens.a) {
          const dx = x - lens.x, dy = y - lens.y, d = Math.hypot(dx, dy);
          if (d < LENS_SIZE) {
            const f = 1 - d / LENS_SIZE;
            v = Math.max(v, lens.a * Math.min(1, f * 1.35));
            if (d > .5) {
              const push = LENS_PUSH * lens.a * f * Math.sqrt(f) / d;
              px += dx * push; py += dy * push;
            }
          }
        }
        if (v < .04) continue;
        const side = .9 + 2.9 * v;       // pontos quadrados
        ctx.globalAlpha = Math.min(.85, v) * amul;
        ctx.fillRect(px + .5 - side / 2, py - side / 2, side, side);
      }
    }
    ctx.globalAlpha = 1;
    mirrorSync();
    // parado e sem onda: mantém o desenho e descansa até o próximo movimento
    raf = !live.length && settled ? 0 : requestAnimationFrame(draw);
  }

  new ResizeObserver(sizeCanvas).observe(hero);
  sizeCanvas();
  if (opt.mirror) addEventListener("aboutfit", kick);   // a faixa pode ligar/desligar o espelho quando a tela muda de tamanho

  function wave(clientX, clientY, isStart) {
    if (root.classList.contains("menu-open") || !ok() || clientY < topY()) return;
    const box = hero.getBoundingClientRect();
    const x = clientX - box.left, y = clientY - box.top;
    if (y < 0 || y > box.height) return;
    if (!isStart && last && Math.hypot(clientX - last.x, clientY - last.y) < DRAG_STEP) return;
    last = { x: clientX, y: clientY };
    ripples.push({ x, y, t: performance.now() });
    if (ripples.length > 10) ripples.shift();
    kick();
  }
  // envio do formulário: cinco ondas em sequência sobre o formulário
  window.addEventListener("dots:burst", e => {
    const d = e.detail || {};
    if (!d.el || !d.rect || !ok() || !hero.contains(d.el)) return;
    [[.5, .5], [.2, .3], [.8, .25], [.3, .8], [.75, .75]].forEach(([fx, fy], i) => setTimeout(() => {
      const box = hero.getBoundingClientRect();
      ripples.push({ x: d.rect.left + d.rect.width * fx - box.left, y: d.rect.top + d.rect.height * fy - box.top, t: performance.now() });
      if (ripples.length > 10) ripples.shift();
      kick();
    }, i * 150));
  });
  // toque: eventos passivos, então a rolagem continua normal
  window.addEventListener("touchstart", e => wave(e.touches[0].clientX, e.touches[0].clientY, true), { passive: true });
  window.addEventListener("touchmove",  e => wave(e.touches[0].clientX, e.touches[0].clientY, false), { passive: true });
  // mouse
  window.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" && e.button === 0) wave(e.clientX, e.clientY, true); });
  window.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || (!mouse && !e.clientX && !e.clientY)) return;
    mouse = { x: e.clientX, y: e.clientY };
    if (e.buttons === 1) wave(e.clientX, e.clientY, false);
    kick();
  });
  const mouseOut = () => { mouse = null; kick(); };
  window.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") mouseOut(); });
  root.addEventListener("mouseleave", mouseOut);
  window.addEventListener("blur", mouseOut);
  window.addEventListener("scroll", () => { if (mouse) kick(); }, { passive: true });
  }
  if (document.querySelector(".hero")) initDots(document.querySelector(".hero"), document.querySelector(".hero__grid"), document.querySelector(".hero__dots"));
  const foot = document.querySelector(".foot");
  /* rodapé: no desktop ele fica parado atrás do Sobre, então a onda só vale depois que o branco subiu e o descobriu */
  const mainEl = document.querySelector("main");
  const aboutSec = document.getElementById("sobre");
  const wideMQ = matchMedia("(min-width:1024px)");
  const peekEl = aboutSec && aboutSec.querySelector(".about__peek");
  /* Desktop com o rodapé revelado (.has-peek): a faixa do Sobre é só uma "janela" para o rodapé, que está parado atrás do branco, na mesma posição da tela.
     Então há UM desenho de pontos só (o do rodapé) e a faixa mostra uma cópia dele (.about__peekmirror): o grupo do cursor e as ondas atravessam a emenda sem corte.
     Só o que está visível conta: acima da faixa (ou do fim do branco, se a faixa não existir) é branco, e o mouse/toque ali não acende nada. */
  const hasPeek = () => !!aboutSec && aboutSec.classList.contains("has-peek");
  const peekShown = () => !!peekEl && getComputedStyle(peekEl).display !== "none";
  const mirror = peekEl && peekEl.querySelector(".about__peekmirror");
  if (foot) initDots(foot, foot.querySelector(".hero__grid"), foot.querySelector(".hero__dots"), {
    enabled: () => hasPeek() ? aboutSec.classList.contains("is-on") : mainEl.getBoundingClientRect().bottom < innerHeight - 1,
    visibleTop: () => hasPeek() ? (peekShown() ? peekEl.getBoundingClientRect().top : mainEl.getBoundingClientRect().bottom) : -Infinity,
    mirror, mirrorOn: () => hasPeek() && peekShown()
  });
  /* celular/tablet (e desktop sem o modo revelado): a faixa é sólida e vem colada ao rodapé; ela tem os seus próprios pontos */
  if (peekEl) initDots(peekEl, peekEl.querySelector(".about__peekgrid"), peekEl.querySelector(".about__peekdots"), { enabled: () => aboutSec.classList.contains("is-on") && !hasPeek() });

  /* ===== Menu ===== */
  const toggle = document.querySelector(".toggle");
  const menu   = document.querySelector(".menu");
  const main   = document.querySelector("main");
  const srText = toggle.querySelector(".sr-only");
  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open);
    srText.textContent = t(open ? "Fechar menu" : "Abrir menu");
    menu.inert = !open;
    main.inert = open;
    if (foot) foot.inert = open;
    if (open) menu.scrollTop = 0;
    schedule();
  }
  toggle.addEventListener("click", () => setMenu(!root.classList.contains("menu-open")));
  matchMedia("(min-width:1024px)").addEventListener("change", e => {
    if (e.matches && root.classList.contains("menu-open")) setMenu(false);
  });
  document.querySelectorAll(".menu a, .header a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && root.classList.contains("menu-open")) { setMenu(false); toggle.focus(); }
  });

  const header = document.querySelector(".header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 4);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

/* =====================================================================
   PROJETOS
   - A página rola normalmente (o cabeçalho não fica travado).
   - Celular/tablet: tudo estático; as imagens ficam fixas dentro de cada item.
   - Desktop com mouse: o item sob o cursor dá um passo para a direita (título e seta) e a capa dele segue o cursor (com atraso e inclinação pelo movimento);
     no item "Tem um projeto em mente?" aparece a etiqueta "Agendar conversa" no lugar da capa.
   - "selecionados", no cabeçalho, usa o efeito da Hero quando o cabeçalho entra na tela.
    ===================================================================== */
(() => {
  const section = document.querySelector(".projects");
  if (!section) return;

  /* ===== Ajustes rápidos ===== */
  const WAVE       = 360;  // ms entre o começo da primeira letra e o da última no "selecionados" (a Hero usa 360)
  const HEAD_ENTER = .78;  // "selecionados" troca quando o topo dele passa dessa fração da altura da tela
  const LERP       = .14;  // quanto da distância até o cursor a capa percorre a cada quadro (menor = mais atraso)
  const TILT       = .05;  // graus de inclinação da capa por pixel de atraso; MAX_TILT é o limite
  const MAX_TILT   = 9;
  const TAG_TILT   = .16;  // o mesmo para a etiqueta "Agendar conversa", que inclina mais
  const MAX_TAG    = 38;

  const list   = section.querySelector(".plist");
  const fine   = matchMedia("(min-width:1024px) and (hover:hover) and (pointer:fine)");
  const calm   = matchMedia("(prefers-reduced-motion:reduce)");

  /* Camadas de texto: a base (Geist) e a ativa (Geist Pixel, vermelha) */
  function plainLayer(text, cls) {
    const layer = document.createElement("span");
    layer.className = cls;
    layer.setAttribute("aria-hidden", "true");
    layer.textContent = text;
    return layer;
  }
  function letterLayer(text, cls) {
    const layer = plainLayer("", cls);
    for (const letter of text) {
      const c = document.createElement("span");
      c.className = "pc";
      c.textContent = letter;
      if (letter === " ") c.classList.add("pc--space");
      layer.append(c);
    }
    return layer;
  }
  function srText(text) {
    const sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = text;
    return sr;
  }

  /* Itens da lista: sem efeito, o CSS só mostra a camada vermelha no item ativo */
  const rows = [...list.children].map(el => {
    const title = el.querySelector(".proj__title");
    const text  = title.textContent.trim();
    const base  = plainLayer(text, "ptl ptl--base");
    const hot   = plainLayer(text, "ptl ptl--hot");
    title.textContent = "";
    title.append(srText(text), base, hot);
    return { el, base, hot, num: el.querySelector(".proj__num") };
  });
  const layers = rows.flatMap(r => [r.base, r.hot]);

  /* Cabeçalho: "selecionados" tem as duas camadas e troca com o efeito da Hero */
  const phot     = section.querySelector(".phot");
  const headText = phot.textContent.trim();
  const headBase = letterLayer(headText, "ptl ptl--base is-in");
  const headHot  = letterLayer(headText, "ptl ptl--hot");
  phot.textContent = "";
  phot.append(srText(headText), headBase, headHot);

  let headOn = false;
  function swap(inn, out) {
    if (inn.classList.contains("is-out")) {              // volta para baixo sem animar
      const chars = inn.children;
      for (const c of chars) c.style.transition = "none";
      inn.classList.remove("is-out");
      void inn.offsetWidth;
      for (const c of chars) c.style.transition = "";
    }
    out.classList.remove("is-in");
    out.classList.add("is-out");
    inn.classList.remove("is-out");
    inn.classList.add("is-in");
  }
  function updateHead() {
    const r = phot.getBoundingClientRect();
    const on = r.top < window.innerHeight * HEAD_ENTER && r.bottom > 0;
    if (on === headOn) return;
    headOn = on;
    swap(on ? headHot : headBase, on ? headBase : headHot);
  }

  /* Tamanho do título: o maior possível, desde que o título mais longo (nas duas fontes) caiba na linha */
  function fit() {
    const ref = 100;
    section.style.setProperty("--tfs", ref + "px");
    const widest = Math.max(...layers.map(l => l.getBoundingClientRect().width));
    const cs     = getComputedStyle(rows[0].el);
    const room   = rows[0].el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - rows[0].num.getBoundingClientRect().width;
    const max    = parseFloat(getComputedStyle(section).getPropertyValue("--tfs-max")) || 30;
    section.style.setProperty("--tfs", Math.min(max, ref * room / widest).toFixed(2) + "px");

    /* atraso de cada letra do cabeçalho segue a posição dela, da esquerda para a direita (lê tudo, depois escreve) */
    const marks = [headBase, headHot].map(l => {
      const box = l.getBoundingClientRect();
      return [...l.children].map(c => {
        const r = c.getBoundingClientRect();
        return [c, Math.min(1, Math.max(0, (r.left + r.width / 2 - box.left) / box.width))];
      });
    });
    marks.forEach(group => group.forEach(([c, pos]) => c.style.setProperty("--d", Math.round(pos * WAVE) + "ms")));
    update();
  }

  let ticking = false;
  function update() {
    ticking = false;
    updateHead();
  }
  /* ===== Desktop com mouse: capa e etiqueta seguindo o cursor =====
     Movimento portado do site anterior (js/main.js, "preview flutuante" e cursor-etiqueta):
     - capa: persegue o cursor com 10% da distância por quadro, inclina até 8° conforme o atraso horizontal,
       aparece/some só com fade de .25s (sem escala), troca de imagem seca e continua de onde estava (não "pula" para o cursor);
     - etiqueta "Agendar conversa": persegue com 20% por quadro e inclina até 35° conforme o atraso horizontal. */
  const pv   = section.querySelector(".pv");
  const tag  = section.querySelector(".ptag");
  const cta  = section.querySelector(".pcta");
  const covers = rows.map(r => { const im = r.el.querySelector(".proj__img img"); return im ? im.getAttribute("src") : ""; });
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, px = mx, py = my;
  let hideTimer = 0, ready = false;
  pv.style.transform  = `translate(${px}px,${py}px) translate(-50%,-50%)`;   // posição inicial: centro da tela, como no site anterior
  tag.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;

  function setActiveRow(idx) {
    rows.forEach((row, i) => row.el.classList.toggle("is-active", i === idx));
  }
  /* linha sob o cursor: usada pelo mouse e também pela rolagem (com o mouse parado, o navegador não avisa que a lista passou por baixo dele) */
  let hoverIdx = -1;
  function setHover(idx) {
    if (idx === hoverIdx) return;
    hoverIdx = idx;
    if (idx < 0) {
      pv.classList.remove("on");
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => { if (!pv.classList.contains("on")) pv.classList.remove("post"); }, 270);
      setActiveRow(-1);
      return;
    }
    clearTimeout(hideTimer);
    pv.style.backgroundImage = covers[idx] ? `url("${covers[idx]}")` : "none";
    pv.classList.toggle("post", rows[idx].el.dataset.shape !== "land");
    pv.classList.add("on");
    setActiveRow(idx);
  }
  /* Uma única fonte de verdade: o item que está de fato sob o cursor (elementFromPoint), consultado ao mover o mouse e ao rolar.
     Antes havia também mouseenter/mouseleave; com rolagem rápida o navegador avisa esses eventos atrasados e fora de ordem
     (o "leave" do item antigo chegava depois de o novo já estar ativo e apagava a capa). */
  let moved = false, syncRaf = 0;
  function syncHover() {
    syncRaf = 0;
    if (!fine.matches || !moved) return;
    const el = document.elementFromPoint(mx, my);
    const li = el && el.closest(".proj");
    setHover(li ? rows.findIndex(r => r.el === li) : -1);
    tag.classList.toggle("on", !!(el && el.closest(".pcta")));
  }
  const scheduleSync = () => { if (!syncRaf) syncRaf = requestAnimationFrame(syncHover); };
  addEventListener("scroll", scheduleSync, { passive: true });
  addEventListener("scrollend", scheduleSync);   // garante a conferência final quando a rolagem para (inclusive a inércia do trackpad)
  cta.addEventListener("mouseenter", () => { if (fine.matches) tag.classList.add("on"); });
  cta.addEventListener("mouseleave", () => tag.classList.remove("on"));

  /* pré-carrega e decodifica as capas em segundo plano (uma por vez): o primeiro hover já encontra a imagem pronta */
  const idle = window.requestIdleCallback || (f => setTimeout(f, 300));
  const warm = [];
  function warmUp() {
    if (ready || !fine.matches) return;
    ready = true;
    covers.forEach((u, i) => { if (!u) return;
      setTimeout(() => idle(() => { const im = new Image(); im.decoding = "async"; im.src = u; warm.push(im); if (im.decode) im.decode().catch(() => {}); }), i * 150);
    });
  }
  if (document.readyState === "complete") warmUp(); else addEventListener("load", warmUp, { once: true });
  fine.addEventListener("change", warmUp);

  addEventListener("pointermove", e => { if (e.pointerType !== "touch") { mx = e.clientX; my = e.clientY; moved = true; scheduleSync(); } }, { passive: true });
  document.addEventListener("mouseleave", () => { moved = false; hoverIdx = -1; pv.classList.remove("on"); tag.classList.remove("on"); setActiveRow(-1); });
  (function loop() {
    const vx = mx - cx;
    if (!fine.matches || (Math.abs(vx) < .05 && Math.abs(my - cy) < .05 && Math.abs(mx - px) < .05 && Math.abs(my - py) < .05)) { requestAnimationFrame(loop); return; }
    cx += vx * .2;        cy += (my - cy) * .2;
    px += (mx - px) * .1; py += (my - py) * .1;
    const rot = Math.max(-35, Math.min(35, vx * .6));
    const pr  = Math.max(-8,  Math.min(8,  (mx - px) * .05));
    tag.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%) rotate(${rot}deg)`;
    pv.style.transform  = `translate(${px}px,${py}px) translate(-50%,-50%) rotate(${pr}deg)`;
    requestAnimationFrame(loop);
  })();
  fine.addEventListener("change", () => { hoverIdx = -1; pv.classList.remove("on", "post"); tag.classList.remove("on"); setActiveRow(-1); });

  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", fit);

  Promise.race([
    Promise.all([document.fonts.load('500 100px "Geist"'), document.fonts.load('100px "Geist Pixel"')]),
    new Promise(r => setTimeout(r, 1200))
  ]).catch(() => {}).then(fit);
  document.fonts.ready.then(fit);
})();

/* =====================================================================
   SERVIÇOS (palco interativo, antes "Processo"; cada serviço é uma "etapa" da roda)
   A seção fica fixa na tela (palco sticky) e a rolagem vira um "tempo" t, medido em alturas de tela (0 até --len do CSS).
   O t desenhado persegue a rolagem com um pequeno atraso, para o movimento não saltar junto com a rodinha do mouse.
   - Roda: uma coluna de linhas de pontos quadrados que gira como uma manivela; a cada etapa, uma linha mais longa (com o nome da etapa) para no centro.
     Cada etapa aparece uma vez só (de 01 a 04): não há 04 antes do começo nem 01 depois do fim.
   - Textos: o título e as 4 etapas trocam com o mesmo efeito da Hero (letras sobem em onda); o texto final acende palavra por palavra.
   - Depois do texto final a roda vira uma "escada" em perspectiva, as linhas se abrem até ocupar a tela toda e tudo fica branco (a cor do Sobre).
   Linha do tempo (em alturas de tela): título | etapa 1 | etapa 2 | etapa 3 | etapa 4 | texto final | escada | tela branca
   ===================================================================== */
(() => {
  const sec = document.getElementById("servicos");
  if (!sec) return;
  const pin    = sec.querySelector(".proc__pin");
  const canvas = sec.querySelector(".proc__dots");
  const guides = sec.querySelector(".proc__grid");
  const ctx    = canvas.getContext("2d");
  if (!ctx) return;

  /* ===== Ajustes rápidos ===== */
  const S = sec.querySelectorAll(".psteps > .pstep").length;   // quantidade de serviços (a roda e o tempo se ajustam sozinhos)
  const BOUNDS  = Array.from({ length: S + 1 }, (_, k) => +(0.4 + 0.6 * k).toFixed(2)); // momento em que o texto troca: título→1, 1→2 ... último→final
  const D       = BOUNDS[S] - 2.8;   // deslocamento das fases finais em relação ao tempo original (4 etapas)
  const SPIN    = .29;           // meia-duração do giro da roda em torno de cada troca (perto de metade do intervalo = giro quase contínuo)
  const STAIRS  = [2.9 + D, 3.65 + D];   // a roda vira escada
  const SCRUB   = [2.88 + D, 3.35 + D];  // o texto final acende palavra por palavra
  const FLOOD   = [3.5 + D, 4.0 + D];    // as linhas se abrem e os pontos se espalham pela tela toda
  const FILL    = [3.78 + D, 4.08 + D];  // os pontos engrossam e se unem até a tela ficar branca
  const FLY     = 7;             // linhas por altura de tela que a escada "corre" no fim
  const FOLLOW  = 120;           // ms de suavização do movimento em relação à rolagem (maior = mais macio)
  const WAVE    = 360;           // ms entre a primeira e a última letra do efeito de texto (igual à Hero)

  const N = 128, TICK = 32, HALF = N / 4;          // linhas na volta da roda, distância entre as linhas longas, linhas visíveis para cada lado
  const CENTERS = [-14, ...Array.from({ length: S + 1 }, (_, k) => 32 * k)];       // linha que fica no centro em cada fase (a roda anda 32 linhas por etapa)
  const LEN = +(FILL[1] + .52).toFixed(2);   // rolagem total em alturas de tela
  sec.style.setProperty("--len", LEN);

  const clamp  = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp   = (a, b, k) => a + (b - a) * k;
  const smooth = k => k * k * (3 - 2 * k);
  const inOut  = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const span   = (t, [a, b]) => clamp((t - a) / (b - a), 0, 1);

  sec.classList.add("is-live");
  const css  = getComputedStyle(document.documentElement);
  const INK  = css.getPropertyValue("--ink").trim()   || "#f3f1ec";
  const MARK = css.getPropertyValue("--word").trim()  || "#ffe4c4";   // destaque sobre o degradê (o vermelho sumiria no fundo)
  const calm = matchMedia("(prefers-reduced-motion:reduce)");

  /* ===== Textos ===== */
  const srOnly = text => { const s = document.createElement("span"); s.className = "sr-only"; s.textContent = text; return s; };
  /* separa o texto em palavras (e, se letters, cada palavra em letras); mantém elementos internos como <em> e <span>; o espaço fixo (&nbsp;) não separa */
  const splits = [];   // elementos separados em palavras/letras: guardam o HTML de origem para refazer ao trocar de idioma
  function split(el, letters) {
    if (!el._src) { el._src = el.innerHTML; el._lang = window.i18n ? window.i18n.lang : "pt"; el._letters = letters; el.setAttribute("data-i18n-skip", ""); splits.push(el); }
    const label = el.textContent.replace(/\s+/g, " ").trim();
    const wrap = document.createElement("span");
    wrap.setAttribute("aria-hidden", "true");
    const walk = (src, dst) => src.childNodes.forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/([^\S\u00a0]+)/).forEach(tok => {
          if (!tok) return;
          if (/^[^\S\u00a0]+$/.test(tok)) { dst.append(" "); return; }
          if (letters) {
            const w = document.createElement("span"); w.className = "pword";
            for (const ch of tok) { const c = document.createElement("span"); c.className = "pl"; c.textContent = ch; w.append(c); }
            dst.append(w);
          } else {
            const w = document.createElement("span"); w.className = "pw";
            if (el.classList.contains("pfinal")) { const g = document.createElement("span"); g.className = "pg"; g.textContent = tok; w.append(g); }
            else w.textContent = tok;
            dst.append(w);
          }
        });
      } else if (n.nodeType === 1) {
        const copy = n.cloneNode(false); dst.append(copy); walk(n, copy);
      }
    });
    walk(el, wrap);
    el.textContent = "";
    el.append(srOnly(label), wrap);
  }
  const blocks = [...sec.querySelectorAll(".proc__text > .pstep, .psteps > .pstep")];   // título, 4 etapas, texto final (nessa ordem)
  blocks.forEach(b => {
    if (b.classList.contains("pfinal")) { split(b, false); return; }
    b.querySelectorAll(".pmeta, .plabel, .ptitle, .phead").forEach(e => split(e, true));
    b.querySelectorAll(".pbody").forEach(e => split(e, false));
  });
  /* atraso de cada letra/palavra, em onda, na ordem de leitura do bloco */
  const waveBlocks = () => blocks.forEach(b => {
    const groups = b.classList.contains("pfinal")
      ? [[[...b.querySelectorAll(".pw")], 0, WAVE * 1.1]]
      : [[[...b.querySelectorAll(".pmeta .pl, .plabel .pl")], 0, 100],
         [[...b.querySelectorAll(".ptitle .pl, .phead .pl")], 40, WAVE * .6],
         [[...b.querySelectorAll(".pbody .pw")], 170, WAVE * 1.1]];
    groups.forEach(([items, from, width]) => items.forEach((el, i) =>
      el.style.setProperty("--d", Math.round(from + (items.length > 1 ? i / (items.length - 1) : 0) * width) + "ms")));
  });
  waveBlocks();
  let finalWords = [...sec.querySelectorAll(".pfinal .pg")];
  const getNames = () => [...sec.querySelectorAll(".psteps > .pstep")].map(li => li.dataset.label || "");
  let names = getNames();

  let cur = -2;                                              // -2: nada mostrado ainda; -1: tudo apagado (pontos tomando a tela)
  const order = i => i === -1 ? blocks.length : i;           // -1 (tudo apagado) vem depois do texto final
  /* troca de classe sem animar (usado para posicionar o bloco no ponto de partida antes de ele entrar) */
  function silently(el, fn) {
    const parts = el.querySelectorAll(".pl, .pw");
    parts.forEach(p => p.style.transition = "none");
    fn();
    void el.offsetWidth;
    parts.forEach(p => p.style.transition = "");
  }
  /* Rolando para baixo: o que sai sobe (.is-out) e o que entra vem de baixo.
     Rolando para cima o efeito é o inverso: o que sai desce (.is-down) e o que volta vem de cima (parte da posição .is-out). */
  function show(i) {
    if (i === cur) return;
    const out = blocks[cur], inn = blocks[i];
    const back = cur !== -2 && order(i) < order(cur);
    if (inn) {
      if (back) { if (!inn.classList.contains("is-out")) silently(inn, () => { inn.classList.remove("is-down"); inn.classList.add("is-out"); }); }
      else {
        if (inn.classList.contains("is-out")) silently(inn, () => inn.classList.remove("is-out"));   // volta para baixo sem animar
        inn.classList.remove("is-down");
      }
    }
    if (out) { out.classList.remove("is-in"); out.classList.add(back ? "is-down" : "is-out"); }
    if (inn) { inn.classList.remove("is-out", "is-down"); inn.classList.add("is-in"); }
    cur = i;
  }

  /* ===== Roda de pontos ===== */
  let W = 0, H = 0, dpr = 1, small = false;
  let col, drumX, cy, dW, dP, Rv, fW, fP, yh, yb, flatP, ext;
  const SC = .2;                                           // tamanho das linhas mais distantes da escada, em relação às mais próximas

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = pin.clientWidth; H = pin.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    small = W < 700;
    col = (guides.offsetWidth - 1) / 6;
    const mid = guides.offsetLeft + col * 3;                // linha-guia do meio
    cy = H / 2 + 20;
    dW = small ? col * .62 : col * .46;                     // largura da roda
    dP = dW / (small ? 9 : 22);                             // distância entre os pontos da roda
    /* a roda se alinha à 2ª linha-guia: no celular encosta a borda direita nela; no desktop, a borda esquerda
       (os nomes das etapas ficam para fora). No tablet fica centralizada na linha, à esquerda do texto. */
    const line2 = guides.offsetLeft + col;
    const edge  = dW / 2 + dP * .41;                        // do centro até a borda do último ponto
    drumX = small ? line2 - edge : innerWidth >= 1024 ? line2 + edge : mid - col;
    Rv = Math.min(H * .36, 420);                            // metade da altura da roda
    fW = small ? col * 3.2 : col * 1.9;                     // largura da escada, na linha mais próxima
    fP = fW / (small ? 34 : 48);
    yh = H * .04; yb = H * 1.02;
    flatP = small ? 7 : 9;                                  // distância entre os pontos quando a tela se enche
    ext = small ? 0 : col * .55;                            // quanto a linha longa passa da roda
    draw();
  }

  function offsetAt(t) {
    let o = CENTERS[0];
    BOUNDS.forEach((b, j) => { o += (CENTERS[j + 1] - CENTERS[j]) * smooth(clamp((t - (b - SPIN)) / (2 * SPIN), 0, 1)); });
    return o + FLY * Math.max(0, t - (BOUNDS[S] + SPIN));
  }

  /* posição e aparência de uma linha à distância u do centro, nas três formas: roda (A), escada (B) e tela cheia (C) */
  function shape(u, m, g, f) {
    const s = (u + HALF) / (2 * HALF);
    const th = u / N * Math.PI * 2, cs = Math.max(0, Math.cos(th));
    const sc = 1 / (1 + (1 - s) * (1 / SC - 1));
    const A = { y: cy + Rv * Math.sin(th), hw: dW / 2 * (.7 + .3 * cs), p: dP * (.55 + .45 * cs), sz: Math.max(1.1, dP * (.12 + .7 * Math.pow(cs, 1.6))), a: Math.pow(cs, .5) };
    const B = { y: yh + (yb - yh) * sc,    hw: fW / 2 * sc,             p: fP * sc,               sz: fP * sc * .72,                                   a: .5 + .5 * s };
    const C = { y: H * (s * 1.12 - .06),   hw: W * .62,                 p: flatP,                 sz: flatP * lerp(.62, 1.2, f),                       a: 1 };
    const X = {}, band = lerp(.66, 1.4, f);
    for (const k in A) X[k] = lerp(lerp(A[k], B[k], m), C[k], g);
    X.band = band;
    return X;
  }

  function draw() {
    paint(shown ?? clamp(-sec.getBoundingClientRect().top / H, 0, LEN));
  }

  function paint(t) {
    const o = offsetAt(t);
    const m = inOut(span(t, STAIRS)), g = inOut(span(t, FLOOD)), fill = (k => k * k * (2 - k))(span(t, FILL));   // começa macio e termina firme, sem aquela cauda lenta de tela quase branca
    const ink = clamp(t / BOUNDS[S], 0, 1);
    const cx = lerp(drumX, W / 2, g);
    ctx.clearRect(0, 0, W, H);
    const labelAlpha = clamp(1 - m * 3, 0, 1);
    const rows = [];
    for (let i = 0; i < N; i++) {
      let u = ((i - o) % N + N * 1.5) % N - N / 2;           // distância até o centro, de -N/2 a N/2
      if (Math.abs(u) >= HALF) continue;
      const r = shape(u, m, g, fill), r2 = shape(u + 1, m, g, fill);
      const gap = Math.abs(r2.y - r.y);
      const pos = Math.round(o + u);                        // posição sem dar a volta: só 0, 32, 64 e 96 são etapas
      const tick = pos % TICK === 0 && pos >= 0 && pos <= CENTERS[S];
      rows.push({ pos, r, gap, tick });
    }
    rows.sort((a, b) => a.r.y - b.r.y);
    for (const { pos, r, gap, tick } of rows) {
      const fade = clamp(gap / 3, 0, 1);
      let alpha = r.a * fade;
      if (alpha < .02) continue;
      const sub = r.p;                  // distância entre as linhas de pontos dentro da faixa
      const lines = tick && g < .3 ? 1 : clamp(1 + (r.band * gap - sub) / sub * (1 - .35 * (1 - fill)) + (tick ? 0 : lerp(ink * .9, 0, m)), 1, 9);
      const size = tick && g < .3 ? Math.max(2, r.sz * .7) : r.sz;
      const extra = tick ? ext * (1 - m) : 0;
      /* no celular, a linha da etapa continua até a borda esquerda da tela (recolhe quando a roda vira escada) */
      const x0 = tick && small ? lerp(0, cx - r.hw, m) : cx - r.hw, x1 = cx + r.hw + extra;
      ctx.fillStyle = tick && g < .6 ? MARK : INK;
      const whole = Math.ceil(lines);
      for (let k = 0; k < whole; k++) {
        const part = k === whole - 1 ? lines - (whole - 1) || 1 : 1;
        ctx.globalAlpha = Math.min(1, alpha * part * (tick ? 1 : .9));
        const y = r.y + (k - (lines - 1) / 2) * sub;
        if (y < -size || y > H + size) continue;
        ctx.beginPath();                                    // uma pintura por linha (bem mais leve que ponto a ponto)
        const first = Math.ceil((Math.max(x0, -size) - cx) / r.p - .5);
        for (let q = first; ; q++) {
          const x = cx + (q + .5) * r.p;
          if (x > x1 || x > W + size) break;
          ctx.rect(x - size / 2, y - size / 2, size, size);
        }
        ctx.fill();
      }
      /* nome da etapa, ao lado da linha longa (só em telas maiores) */
      if (tick && !small && labelAlpha > .02) {
        const idx = pos / TICK;
        ctx.globalAlpha = Math.min(1, r.a * fade * labelAlpha);
        ctx.font = '12px "Geist Pixel", monospace';
        if ("letterSpacing" in ctx) ctx.letterSpacing = ".72px";
        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        const lx = drumX - dW / 2 - 18;
        ctx.shadowColor = "rgba(40,4,2,.75)"; ctx.shadowBlur = 10;
        ctx.fillStyle = MARK; ctx.fillText(String(idx + 1).padStart(2, "0"), lx - ctx.measureText((names[idx] || "").toUpperCase()).width - 10, r.y);
        ctx.fillStyle = INK;  ctx.fillText((names[idx] || "").toUpperCase(), lx, r.y);
        ctx.shadowBlur = 0;
      }
    }
    ctx.globalAlpha = 1;
    /* no fim, um véu branco garante a tela totalmente branca, igual ao fundo do Sobre */
    const veil = smooth(clamp((fill - .75) / .25, 0, 1));
    if (veil > 0) { ctx.globalAlpha = veil; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }

  /* ===== Sobre: surge no lugar quando a tela fica branca ===== */
  const about = document.getElementById("sobre");
  const parts = about ? [...document.querySelectorAll("#sobre .ab-rv")] : [];
  const stick = about && about.querySelector(".about__stick");
  const aboutWrap = stick && stick.querySelector(":scope > .wrap");
  const wide = matchMedia("(min-width:1024px)");
  let onSince = 0;
  if (about) {
    about.classList.add("is-live");
    const wave = (items, width) => items.forEach((el, i) =>
      el.style.setProperty("--d", Math.round(items.length > 1 ? i / (items.length - 1) * width : 0) + "ms"));
    parts.forEach(part => {
      part.dataset.delay = part.style.getPropertyValue("--b");
      part.querySelectorAll(".pmeta, .phead").forEach(e => { split(e, true); wave([...e.querySelectorAll(".pl")], 120); });
      const sel = ".ab__tag, .ab__name, .ab__role, .ab__quote, h3, .ab__col p, .about__peekt";
      [...(part.matches(sel) ? [part] : []), ...part.querySelectorAll(sel)]       // a frase grande é o próprio bloco
        .forEach(e => { split(e, false); wave([...e.querySelectorAll(".pw")], WAVE); });
    });
  }
  /* "06": conta de 00 a 06 quando a célula aparece */
  let countTimer = 0;
  function countUp(el, delay) {
    const n = el.querySelector(".acount"); if (!n) return;
    const to = parseInt(n.dataset.to, 10) || 0, pad = v => String(v).padStart(2, "0");
    const out = n.querySelector(".pw") || n;           // o número mora dentro da palavra animada: troca só o texto dela
    clearTimeout(countTimer);
    if (calm.matches) { out.textContent = pad(to); return; }
    let v = 0; out.textContent = pad(0);
    const step = () => { v++; out.textContent = pad(v); if (v < to) countTimer = setTimeout(step, 120 + v * 30); };
    countTimer = setTimeout(step, delay + 300);
  }
  /* conteúdo mais alto que a tela: sem travar, e o Sobre começa mais perto do fim do Processo */
  function fitAbout() {
    if (!about) return;
    const h = pin.clientHeight, cs = getComputedStyle(stick);
    const small = innerWidth < 700;
    /* desktop: faixa baixa; tablet: 56–64px; celular: exatamente uma coluna (o quadrado da seta ocupa a última, como na Hero) */
    const peek = Math.round(wide.matches ? clamp(h * .07, 60, 72) : small ? (Math.min(innerWidth, 430) - 40) / 6 : clamp(h * .07, 56, 64));   // faixa do degradê no pé
    about.style.setProperty("--peek", peek + "px");
    about.style.setProperty("--ptop", wide.matches ? "4px" : "14px");
    const need = aboutWrap.offsetHeight + parseFloat(cs.paddingTop) + peek + h * .02 + 12;
    const tall = need > h + 4;
    about.classList.toggle("is-tall", tall);
    about.style.marginTop = tall ? -Math.min(need, h * 1.5) + "px" : "";
    dispatchEvent(new Event("aboutfit"));   // o rodapé refaz as contas (a faixa some quando o Sobre é mais alto que a tela)
  }
  /* palavras do copyright em spans, para entrarem em sequência curta (mesmo efeito da faixa) */
  const footEl = document.querySelector(".foot--full");
  const copyEl = footEl && footEl.querySelector(".foot__copy");
  const wrapCopy = txt => txt.trim().split(/\s+/).map((w, i) => `<span class="fw" style="--i:${i}">${w}</span>`).join(" ");
  if (copyEl && !copyEl.querySelector(".fw")) {
    copyEl._src = copyEl.textContent; copyEl._lang = window.i18n ? window.i18n.lang : "pt";
    copyEl.setAttribute("data-i18n-skip", "");
    copyEl.innerHTML = wrapCopy(copyEl.textContent);
  }
  /* troca de idioma: refaz os textos separados em palavras/letras (Processo, Sobre, copyright) */
  window.addEventListener("i18n:change", e => {
    const to = e.detail.lang, I = window.i18n;
    splits.splice(0).forEach(el => {
      const letters = el._letters;
      el.innerHTML = I.convert(el._src, el._lang, to);
      el._src = null;
      split(el, letters);
      if (about && about.contains(el)) {
        const items = [...el.querySelectorAll(letters ? ".pl" : ".pw")], w = letters ? 120 : WAVE;
        items.forEach((x, i) => x.style.setProperty("--d", Math.round(items.length > 1 ? i / (items.length - 1) * w : 0) + "ms"));
      }
    });
    waveBlocks();
    finalWords = [...sec.querySelectorAll(".pfinal .pg")];
    names = getNames();
    const n = about && about.querySelector(".acount .pw");
    if (n) n.textContent = String(parseInt(n.closest(".acount").dataset.to, 10) || 0).padStart(2, "0");
    if (copyEl && copyEl._src) { copyEl.innerHTML = wrapCopy(I.convert(copyEl._src, copyEl._lang, to)); copyEl._src = I.convert(copyEl._src, copyEl._lang, to); copyEl._lang = to; }
    draw();
  });
  function revealAbout() {
    if (!about) return;
    const on = about.getBoundingClientRect().top <= 2;
    if (on && !onSince) onSince = performance.now();
    if (!on) onSince = 0;
    about.classList.toggle("is-on", on);
    const lift = on && about.getBoundingClientRect().bottom <= innerHeight - 4;   // o Sobre saiu da posição parada e começou a subir
    about.classList.toggle("is-lift", lift);
    /* desktop com a faixa: enquanto ela aparece, o texto do rodapé (copyright / voltar ao topo) fica guardado; quando a faixa some, ele toma o lugar dela */
    if (footEl) {
      const pk = about.querySelector(".about__peek");
      const peekVisible = about.classList.contains("has-peek") && !!pk && getComputedStyle(pk).display !== "none";
      footEl.classList.toggle("bar-hold", peekVisible && on && !lift);
    }
    parts.forEach(part => {
      if (!on || (lift && part.classList.contains("ab-peek"))) { part.classList.remove("ab-in"); return; }   // a faixa do rodapé some quando o Sobre começa a subir
      if (part.classList.contains("ab-in") || (!part.classList.contains("ab-peek") && part.getBoundingClientRect().top > innerHeight * .94)) return;
      /* quem aparece depois, já rolando, entra sem esperar a fila */
      part.style.setProperty("--b", performance.now() - onSince > 600 ? "0ms" : part.dataset.delay);
      part.classList.add("ab-in");
      if (part.querySelector(".acount")) countUp(part, (parseFloat(part.style.getPropertyValue("--b")) || 0) + 250);   // o "06" começa a contar logo depois da palavra "Há"
    });
  }
  if (about) {
    const ro = new ResizeObserver(() => { fitAbout(); revealAbout(); });
    ro.observe(aboutWrap); ro.observe(pin);
    fitAbout(); revealAbout();
  }

  /* ===== Rolagem ===== */
  let raf = 0, seen = false, shown = null, prev = 0;
  /* velocidade da rolagem (px/ms, suavizada): quanto mais rápido a pessoa rola ou desliza o dedo, mais rápida a troca dos textos.
     Vale tanto para o mouse quanto para o toque no celular. A escala --ps vai de 1 (rolagem lenta) até PS_MIN (rolagem rápida). */
  const PS_MIN = .35, PS_FAST = 1.5;      // PS_FAST: velocidade (px/ms) a partir da qual a troca fica na escala mínima
  let lastY = scrollY, lastT = performance.now(), vel = 0;
  function trackSpeed(now) {
    const dt = Math.max(1, now - lastT), y = scrollY;
    const v = Math.abs(y - lastY) / dt;
    if (y !== lastY) vel += (v - vel) * .35; else vel *= .6;
    lastY = y; lastT = now;
    sec.style.setProperty("--ps", lerp(1, PS_MIN, clamp(vel / PS_FAST, 0, 1)).toFixed(3));
  }
  function update(now) {
    raf = 0;
    trackSpeed(now || performance.now());
    revealAbout();
    const box = sec.getBoundingClientRect();
    if (box.bottom < -80 || box.top > innerHeight + 80) { shown = null; prev = 0; return; }
    const target = clamp(-box.top / H, 0, LEN);
    const dt = prev && now ? Math.min(64, Math.max(0, now - prev)) : 16;
    prev = now || 0;
    // salto grande (link do menu, por exemplo) ou movimento reduzido: vai direto
    if (shown === null || calm.matches || Math.abs(target - shown) > 1.5) shown = target;
    else shown += (target - shown) * (1 - Math.exp(-dt / FOLLOW));
    if (Math.abs(target - shown) < .001) shown = target;
    const t = shown;
    if (!seen && box.top < innerHeight * .7) seen = true;            // o título só aparece quando a seção chega
    if (seen) {
      let idx = BOUNDS.filter(b => t >= b).length;
      if (idx === blocks.length - 1 && t > FLOOD[0] + .05) idx = -1;   // o texto final apaga quando os pontos começam a tomar a tela
      show(idx);
    }
    /* texto final: cada palavra acende na sua vez; a última (em destaque) fecha o texto */
    const q = span(t, SCRUB) * finalWords.length;
    finalWords.forEach((w, i) => w.style.setProperty("--a", clamp(q - i, 0, 1).toFixed(3)));
    paint(t);
    if (shown !== target) schedule(); else prev = 0;
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener("scroll", schedule, { passive: true });
  new ResizeObserver(size).observe(pin);
  size();
  document.fonts.ready.then(() => { size(); schedule(); });
  update();
})();

/* =====================================================================
   RODAPÉ REVELADO
   No desktop o rodapé (com o Agendar) fica parado no pé da tela, atrás do Sobre; quando o branco termina de subir ele aparece (efeito paralaxe).
   Isso só funciona se ele couber numa tela: o script mede e liga a classe .is-reveal; se não couber (tela baixa, celular, tablet) ele
   fica no fluxo normal, logo depois do Sobre. Os links para #agendar rolam até o rodapé.
   ===================================================================== */
(() => {
  const foot = document.querySelector(".foot--full");
  if (!foot) return;
  const wide = matchMedia("(min-width:1024px)");
  const parts = [...foot.querySelectorAll(".foot__in > :not(.foot__fill)")];
  /* altura natural do rodapé (sem a sobra que a classe .is-reveal acrescenta), medida pelos blocos de dentro + o respiro de cima do modo revelado (24px) */
  function natural() {
    const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hh")) || 64;
    const sum = parts.reduce((t, el) => { const m = getComputedStyle(el); return t + el.offsetHeight + parseFloat(m.marginTop) + parseFloat(m.marginBottom); }, 0);
    return hh + 24 + sum;
  }
  const aboutEl = document.getElementById("sobre");
  function check() {
    const on = wide.matches && natural() <= innerHeight;
    foot.classList.toggle("is-reveal", on);
    if (aboutEl) aboutEl.classList.toggle("has-peek", on);   // desktop: a faixa de degradê no pé do Sobre tem o mesmo fundo do rodapé, sem emenda
    /* o branco do Sobre não precisa subir inteiro: o rodapé "puxa" a página para cima (margem negativa) e a rolagem termina quando sobra só o respiro
       acima do "(05) Agendar". Com a faixa de degradê, ela mesma faz esse respiro (o branco termina onde ela começa). */
    let up = 0;
    if (on) {
      const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hh")) || 64;
      const top = innerHeight - (natural() - hh - 24);                       // onde começa o conteúdo do rodapé na tela cheia
      const band = aboutEl && aboutEl.querySelector(".about__peek");
      const hasBand = !!band && getComputedStyle(band).display !== "none";
      up = Math.max(0, Math.min(top - (hasBand ? 8 : 72), innerHeight - hh - 40));
    }
    foot.style.marginTop = up ? -Math.round(up) + "px" : "";
  }
  addEventListener("aboutfit", check);
  const ro = new ResizeObserver(check);
  parts.forEach(el => ro.observe(el));
  addEventListener("resize", check);
  wide.addEventListener("change", check);
  document.fonts && document.fonts.ready.then(check);
  check();

  document.querySelectorAll('a[href="#contato"]').forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    const top = foot.classList.contains("is-reveal")
      ? document.documentElement.scrollHeight - innerHeight
      : foot.querySelector("#contato").getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hh")) || 64) - 12;
    scrollTo({ top, behavior: "smooth" });
  }));
})();

/* =====================================================================
   CONTATO
   - E-mail: clique copia (com etiqueta "Copiar" / "Copiado!" no desktop com mouse e aviso em texto no celular).
   - Serviços: um seletor por linha, o + soma até 3 (combo); um serviço não pode se repetir.
   - Envio: o formulário manda os dados para o seu e-mail por um serviço de formulários (veja FORM abaixo).
   ===================================================================== */
(() => {
  const sec = document.getElementById("contato");
  if (!sec) return;

  /* ===== Ajustes rápidos ===== */
  const FORM = {
    endpoint: "https://api.web3forms.com/submit",   // serviço que entrega o formulário no seu e-mail
    key: "b88b7d8c-7287-4d66-8fab-c9d38fd05fb2",    // chave do Web3Forms (web3forms.com), ligada ao seu e-mail (é pública por natureza: pode ficar no código)
    to: "igorjdscarvalho@gmail.com",                // usado só no plano B (abre o app de e-mail) enquanto a chave não estiver colocada
    max: 3                                          // máximo de serviços por pedido
  };

  const fine = matchMedia("(hover:hover) and (pointer:fine)");
  const t = (window.i18n && window.i18n.t) || (s => s);   // texto no idioma escolhido (veja js/i18n.js)

  /* ===== Copiar e-mail ===== */
  const mail = sec.querySelector("#cmail"), tag = sec.querySelector("#ctag"), toast = document.getElementById("toast");
  let mx = 0, my = 0, tx = 0, ty = 0, over = false, flash = 0, toastTimer = 0, started = false;
  const setTag = t => { tag.textContent = t; };
  function loop() {
    if (!over && !tag.classList.contains("on")) { started = false; return; }
    const vx = mx - tx;
    tx += vx * .2; ty += (my - ty) * .2;
    const rot = Math.max(-35, Math.min(35, vx * .6));
    tag.style.transform = `translate(${tx}px,${ty}px) translate(-50%,-50%) rotate(${rot}deg)`;
    requestAnimationFrame(loop);
  }
  function run() { if (!started) { started = true; requestAnimationFrame(loop); } }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
    try {                                                    // navegadores sem a API de área de transferência
      const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;left:-9999px;top:0"; document.body.append(ta); ta.select();
      const done = document.execCommand("copy"); ta.remove(); return done;
    } catch (e) { return false; }
  }
  mail.addEventListener("click", async e => {
    e.preventDefault();
    const done = await copy(mail.dataset.email);
    if (!done) { location.href = "mailto:" + mail.dataset.email; return; }   // se não deu para copiar, abre o app de e-mail
    clearTimeout(flash);
    setTag(t("Copiado!"));
    toast.classList.add("on");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("on"), 1600);
    flash = setTimeout(() => setTag(t("Copiar")), 1200);
  });
  mail.addEventListener("pointerenter", e => {
    if (!fine.matches || e.pointerType === "touch") return;
    mx = tx = e.clientX; my = ty = e.clientY;
    over = true; tag.classList.add("on"); run();
  });
  mail.addEventListener("pointerleave", () => { over = false; tag.classList.remove("on"); });
  addEventListener("pointermove", e => { if (over) { mx = e.clientX; my = e.clientY; } }, { passive: true });
  document.addEventListener("mouseleave", () => { over = false; tag.classList.remove("on"); });
  tag.style.transform = "translate(-100px,-100px)";

  /* ===== Serviços (combo de até 3): quadradinhos que se marcam e desmarcam ===== */
  const form = sec.querySelector("#cform"), chips = sec.querySelector("#cchips"), hint = sec.querySelector("#cserv-hint");
  const NAO_SEI = "Ainda não sei";
  const boxes = () => [...chips.querySelectorAll("input")];
  function sync(changed) {
    const list = boxes();
    if (changed && changed.checked) {                       // "Ainda não sei" não combina com os outros
      list.forEach(b => { if (changed.value === NAO_SEI ? b !== changed : b.value === NAO_SEI) b.checked = false; });
    }
    hint.textContent = t("Escolha quantos serviços quiser para montar um combo.");
  }
  chips.addEventListener("change", e => { chips.classList.remove("is-bad"); sync(e.target); });
  /* celular: campo que abre a lista; "Aplicar" fecha; o campo mostra o resumo das escolhas */
  const serv = sec.querySelector(".cserv"), tog = sec.querySelector("#cserv-toggle"), sum = sec.querySelector("#cserv-sum"), apply = sec.querySelector("#cserv-apply");
  const setOpen = o => { serv.classList.toggle("is-open", o); tog.setAttribute("aria-expanded", String(o)); };
  const summary = () => {
    const names = boxes().filter(b => b.checked).map(b => b.closest(".cchip").querySelector(".cchip__b span").textContent);
    sum.textContent = names.length ? names.join(", ") : t("Selecione os serviços");
    tog.classList.toggle("has-val", names.length > 0);
  };
  tog.addEventListener("click", () => setOpen(!serv.classList.contains("is-open")));
  apply.addEventListener("click", () => setOpen(false));
  chips.addEventListener("change", summary);
  sync(); summary();
  window.addEventListener("i18n:change", () => { sync(); summary(); });


  /* ===== Mensagem: começa com 2 linhas e cresce conforme a pessoa escreve ===== */
  const ta = form.mensagem;
  const grow = () => { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + (ta.offsetHeight - ta.clientHeight) + "px"; };
  ta.addEventListener("input", grow);
  addEventListener("resize", grow);
  document.fonts && document.fonts.ready.then(grow);
  grow();

  /* ===== Envio ===== */
  const msg = sec.querySelector("#cform-msg"), send = sec.querySelector("#csend");
  const say = (t, err) => { msg.textContent = t; msg.classList.toggle("is-err", !!err); };
  form.addEventListener("input", e => e.target.classList.remove("is-bad"));
  form.addEventListener("change", e => e.target.classList.remove("is-bad"));

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const f = new FormData(form);
    if (f.get("botcheck")) return;                                       // robô: ignora sem avisar
    const nome = (f.get("nome") || "").trim(), email = (f.get("email") || "").trim(), mensagem = (f.get("mensagem") || "").trim();
    const servicos = boxes().filter(b => b.checked).map(b => b.value);
    const bad = [];
    if (!nome) bad.push(form.nome);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) bad.push(form.email);
    if (!servicos.length) bad.push(boxes()[0]);
    if (!mensagem) bad.push(form.mensagem);
    form.querySelectorAll(".is-bad").forEach(x => x.classList.remove("is-bad"));
    chips.classList.remove("is-bad");
    if (bad.length) {
      bad.forEach(x => x.classList.add("is-bad"));
      if (!servicos.length) { chips.classList.add("is-bad"); setOpen(true); }
      bad[0].focus();
      say(t(!nome || !mensagem ? "Preencha os campos em destaque." : !servicos.length ? "Escolha pelo menos um serviço." : "Confira se o e-mail está certo."), true);
      return;
    }
    const subject = "Novo contato pelo portfólio: " + nome;
    const body = { access_key: FORM.key, subject, from_name: "Portfólio Igor Carvalho", name: nome, email, servicos: servicos.join(", "), idioma: (window.i18n && window.i18n.lang === "en") ? "Inglês (EN)" : "Português (PT)", message: mensagem, replyto: email };

    /* plano B: sem chave configurada, abre o app de e-mail já preenchido */
    if (!FORM.key || FORM.key.startsWith("COLE_")) {
      const text = "Nome: " + nome + "\nE-mail: " + email + "\nServiços: " + servicos.join(", ") + "\nIdioma do site: " + (window.i18n && window.i18n.lang === "en" ? "Inglês (EN)" : "Português (PT)") + "\n\n" + mensagem;
      location.href = "mailto:" + FORM.to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
      say(t("Abri o seu app de e-mail com a mensagem pronta. É só enviar."));
      return;
    }

    send.disabled = true; say(t("Enviando…"));
    try {
      const res = await fetch(FORM.endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) throw new Error(data.message || res.status);
      const rect = form.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent("dots:burst", { detail: { el: form, rect } }));   // onda de pontos sobre o formulário
      form.classList.add("is-done");
      msg.classList.remove("is-err");
      msg.innerHTML = '<span class="cdone">' + t("Mensagem enviada.") + '</span><span class="cdone__sub">' + t("Vou responder no e-mail que você informou.") + '</span>';
    } catch (err) {
      say(t("Não consegui enviar agora. Tente de novo ou escreva para") + " " + FORM.to + ".", true);
    } finally { send.disabled = false; }
  });
})();
