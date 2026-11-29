/* Páginas de projeto: capa que segue o cursor sobre os cards "Projeto anterior / Próximo projeto" (só desktop com mouse).
   Usa o mesmo seguidor (.pv) da lista de Projetos da página inicial. O menu, o topo e os pontos do rodapé vêm do main.js. */
(() => {
  const pv = document.querySelector(".pv");
  const cards = [...document.querySelectorAll(".project-nav-card[data-cover]")];
  if (!pv || !cards.length) return;
  const fine = matchMedia("(min-width:1024px) and (hover:hover) and (pointer:fine)");
  let mx = innerWidth / 2, my = innerHeight / 2, px = mx, py = my, active = null, hideTimer = 0;

  pv.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%)`;
  function show(card) {
    clearTimeout(hideTimer);
    pv.style.backgroundImage = `url("${card.dataset.cover}")`;
    pv.classList.toggle("post", card.dataset.shape !== "land");
    pv.classList.add("on");
  }
  function hide() {
    pv.classList.remove("on");
    hideTimer = setTimeout(() => { if (!pv.classList.contains("on")) pv.classList.remove("post"); }, 270);
  }
  cards.forEach(card => {
    card.addEventListener("mouseenter", () => { if (!fine.matches) return; active = card; show(card); });
    card.addEventListener("mouseleave", () => { active = null; hide(); });
  });
  addEventListener("pointermove", e => { if (e.pointerType !== "touch") { mx = e.clientX; my = e.clientY; } }, { passive: true });
  document.addEventListener("mouseleave", () => { active = null; hide(); });
  // pré-carrega as duas capas
  cards.forEach(c => { const im = new Image(); im.decoding = "async"; im.src = c.dataset.cover; });

  (function loop() {
    if (fine.matches && (active || pv.classList.contains("on"))) {
      px += (mx - px) * .1; py += (my - py) * .1;
      const rot = Math.max(-8, Math.min(8, (mx - px) * .05));
      pv.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%) rotate(${rot}deg)`;
    }
    requestAnimationFrame(loop);
  })();
})();
