// ChaosWS · portfolio. Sin dependencias.
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- idioma ---------- */
  const T = {
    en: {
      skip: "Skip to the work",
      "nav.work": "Work", "nav.services": "Services", "nav.game": "My game", "nav.about": "About",
      "cta.commission": "Commission", "cta.see": "See the work",
      "hero.lede": "Concept art, skins and icons for Roblox games.",
      "hero.open": "Commissions open",
      "worked.title": "Art for",
      "work.title": "The Work",
      "services.title": "Commissions", from: "From",
      "s1.title": "Concept art", "s1.body": "Characters, outfits and skins, creatures and vehicles. Front, side and back, ready to model.",
      "s2.title": "Icons & UI", "s2.body": "Skills, items, inventory and buttons that read clearly at any size.",
      "s3.title": "Bigger projects", "s3.price": "Let's talk", "s3.body": "Full skin sets, event packs or the look of a whole game.",
      step1: "Tell me your idea on Discord", step2: "I sketch, you choose", step3: "Final art, front, side and back",
      "game.eyebrow": "My own game · in development",
      "game.body": "A gothic roguelike where you're the bartender of hell. Demons order potions, you mix them against the clock, and nine guardians bend the rules. Designed, drawn and coded by me.",
      "game.follow": "Follow the devlog",
      "about.title": "Hi, I'm David",
      "about.p1": "Concept artist from Zaragoza, Spain. I've been drawing for Roblox games since 2020.",
      "about.p2": "I also study AI & Computer Engineering, which is why I end up building my own games too.",
      "contact.title": "Got a character in mind?",
      "contact.lede": "Discord is the fastest way to reach me.",
      copied: "Copied: chaosws", newTag: "New", all: "All", more: "Show more",
      cat: { character: "Characters", outfit: "Outfits & skins", creature: "Creatures", vehicle: "Vehicles", weapon: "Weapons & items", illustration: "Illustration", fanart: "Fan art", icon: "Icons" },
    },
    es: {
      skip: "Saltar a los trabajos",
      "nav.work": "Trabajos", "nav.services": "Encargos", "nav.game": "Mi juego", "nav.about": "Sobre mí",
      "cta.commission": "Encargar", "cta.see": "Ver trabajos",
      "hero.lede": "Concept art, skins e iconos para juegos de Roblox.",
      "hero.open": "Encargos abiertos",
      "worked.title": "He dibujado para",
      "work.title": "Trabajos",
      "services.title": "Encargos", from: "Desde",
      "s1.title": "Concept art", "s1.body": "Personajes, outfits y skins, criaturas y vehículos. Frente, lado y espalda, listos para modelar.",
      "s2.title": "Iconos y UI", "s2.body": "Habilidades, objetos, inventario y botones que se leen bien a cualquier tamaño.",
      "s3.title": "Proyectos grandes", "s3.price": "Hablamos", "s3.body": "Colecciones de skins, packs de eventos o el estilo de un juego entero.",
      step1: "Cuéntame tu idea por Discord", step2: "Boceto y eliges", step3: "Arte final: frente, lado y espalda",
      "game.eyebrow": "Mi propio juego · en desarrollo",
      "game.body": "Un roguelike gótico en el que eres el camarero del infierno. Los demonios piden pociones, las mezclas contra el reloj y nueve guardianes cambian las reglas. Lo diseño, lo dibujo y lo programo yo.",
      "game.follow": "Sigue el diario de desarrollo",
      "about.title": "Hola, soy David",
      "about.p1": "Concept artist de Zaragoza. Dibujo para juegos de Roblox desde 2020.",
      "about.p2": "También estudio IA e Ingeniería Informática, y por eso acabo haciendo mis propios juegos.",
      "contact.title": "¿Tienes un personaje en mente?",
      "contact.lede": "Por Discord te contesto antes.",
      copied: "Copiado: chaosws", newTag: "Nuevo", all: "Todo", more: "Ver más",
      cat: { character: "Personajes", outfit: "Outfits y skins", creature: "Criaturas", vehicle: "Vehículos", weapon: "Armas y objetos", illustration: "Ilustración", fanart: "Fanart", icon: "Iconos" },
    },
  };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } },
  };
  let lang = store.get("ws-lang") === "es" ? "es" : "en";
  const t = (k) => T[lang][k] ?? T.en[k] ?? k;

  function applyLang() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    renderFilters();
    renderGallery();
  }
  $$(".lang button").forEach((b) => b.addEventListener("click", () => {
    lang = b.dataset.lang; store.set("ws-lang", lang); applyLang();
  }));

  /* ---------- galería ---------- */
  let works = [];
  let filter = "all";
  const PAGE = 24;
  let shown = PAGE;
  const ORDER = ["character", "outfit", "creature", "vehicle", "weapon", "icon", "illustration", "fanart"];
  const NEW_DAYS = 45;
  const isNew = (d) => (Date.now() - new Date(d + "T12:00:00").getTime()) / 864e5 <= NEW_DAYS;
  const fmtDate = (d) => new Date(d + "T12:00:00").toLocaleDateString(lang === "es" ? "es-ES" : "en-GB", { month: "short", year: "numeric" });

  function renderFilters() {
    const box = $(".filters");
    if (!works.length) return;
    const counts = works.reduce((m, w) => ((m[w.cat] = (m[w.cat] || 0) + 1), m), {});
    const cats = ["all", ...ORDER.filter((c) => counts[c])];
    box.innerHTML = cats.map((c) => {
      const label = c === "all" ? t("all") : T[lang].cat[c];
      const n = c === "all" ? works.length : counts[c];
      return `<button class="chip" role="tab" type="button" data-cat="${c}" aria-selected="${c === filter}">${label}<small>${n}</small></button>`;
    }).join("");
    $$(".chip", box).forEach((b) => b.addEventListener("click", () => { filter = b.dataset.cat; shown = PAGE; revealed = true; renderFilters(); applyFilter(); }));
  }

  function renderGallery() {
    const ul = $(".gallery");
    if (!works.length) return;
    ul.innerHTML = works.map((w, i) => {
      const meta = w.game || T[lang].cat[w.cat];
      const alt = `${w.title}${w.game ? ", " + w.game : ""}`;
      return `<li class="reveal" data-cat="${w.cat}" style="--d:${Math.min(i, 8) * 60}ms">
        <button class="work" type="button" data-i="${i}" aria-label="${alt}">
          ${isNew(w.date) ? `<span class="ribbon">${t("newTag")}</span>` : ""}
          <span class="pic"><img class="${Math.abs(w.w / w.h - 1.6) > 0.12 ? "fit" : ""}" src="assets/works/${w.id}-t.webp" alt="" width="${w.w}" height="${w.h}" loading="${i < 4 ? "eager" : "lazy"}" decoding="async" /></span>
          <span class="cap"><b>${w.title}</b><span>${meta} · ${fmtDate(w.date)}</span></span>
        </button></li>`;
    }).join("");
    $$(".work", ul).forEach((b) => b.addEventListener("click", () => openBox(Number(b.dataset.i))));
    applyFilter();
    observe($$(".gallery .reveal"));
  }

  function applyFilter() {
    let k = 0;
    $$(".gallery li").forEach((li) => {
      const match = filter === "all" || li.dataset.cat === filter;
      const show = match && k < shown;
      li.classList.toggle("hide", !show);
      if (show && revealed) li.classList.add("in");
      if (match) k++;
    });
    const more = $(".more");
    more.hidden = k <= shown;
    more.textContent = `${t("more")} (${k - shown})`;
  }
  // tras el primer filtro o «Ver más», las cartas aparecen ya visibles (sin esperar al scroll)
  let revealed = false;
  $(".more").addEventListener("click", () => { revealed = true; shown += PAGE; applyFilter(); });

  /* ---------- visor ---------- */
  const box = $(".lightbox");
  let cur = 0;
  const visible = () => works.map((w, i) => i).filter((i) => filter === "all" || works[i].cat === filter);
  function showBox(i) {
    cur = i;
    const w = works[i];
    const img = $(".lb-img", box);
    img.classList.remove("lb-anim"); void img.offsetWidth;
    img.src = `assets/works/${w.id}.webp`;
    img.alt = `${w.title}${w.game ? ", " + w.game : ""}`;
    img.width = w.w; img.height = w.h;
    $(".lb-meta", box).textContent = [w.game, T[lang].cat[w.cat], fmtDate(w.date)].filter(Boolean).join(" · ");
    $("#lb-title").textContent = w.title;
    $(".lb-desc", box).textContent = w.desc ? w.desc[lang] || w.desc.en : "";
    const v = visible();
    $(".lb-count", box).textContent = `${v.indexOf(i) + 1} / ${v.length}`;
    $(".lb-stage", box).classList.remove("zoom");
    history.replaceState(null, "", `#work/${w.id}`);
  }
  function openBox(i) { showBox(i); if (!box.open) box.showModal(); }
  function step(d) { const v = visible(); const k = v.indexOf(cur); showBox(v[(k + d + v.length) % v.length]); }
  function closeBox() { box.close(); }
  box.addEventListener("close", () => history.replaceState(null, "", "#work"));
  $(".lb-close", box).addEventListener("click", closeBox);
  $(".lb-prev", box).addEventListener("click", () => step(-1));
  $(".lb-next", box).addEventListener("click", () => step(1));
  $(".lb-stage", box).addEventListener("click", (e) => {
    if (e.target === e.currentTarget) return closeBox();
    e.currentTarget.classList.toggle("zoom");
  });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
  });
  let tx = null;
  box.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (tx === null || $(".lb-stage", box).classList.contains("zoom")) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });

  /* ---------- cargar trabajos ---------- */
  fetch("data/works.json", { cache: "no-cache" })
    .then((r) => r.json())
    .then((list) => {
      works = list;
      applyLang();
      const m = location.hash.match(/^#work\/(.+)$/);
      if (m) { const i = works.findIndex((w) => w.id === m[1]); if (i >= 0) openBox(i); }
    })
    .catch(() => { $(".gallery").innerHTML = `<li class="center">Could not load the gallery.</li>`; });

  /* ---------- navegación ---------- */
  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const links = $$(".nav-links a");
  const spy = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + e.target.id)));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => spy.observe(s));

  /* ---------- aparición ---------- */
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  function observe(els) { els.forEach((el) => (reduced ? el.classList.add("in") : io.observe(el))); }
  $$(".section-head, .card, .steps li, .game-copy, .game-shots, .about > *, .contact > *").forEach((el, i) => {
    el.classList.add("reveal");
    if (el.matches(".card, .steps li")) el.style.setProperty("--d", `${(i % 3) * 90}ms`);
  });
  observe($$("main .reveal"));

  /* ---------- parallax del hero ---------- */
  const art = $(".hero-art");
  if (!reduced && fine) {
    addEventListener("pointermove", (e) => {
      if (scrollY > innerHeight) return;
      const x = (e.clientX / innerWidth - 0.5) * -18;
      const y = (e.clientY / innerHeight - 0.5) * -12;
      art.style.setProperty("--px", `${x}px`);
      art.style.setProperty("--py", `${y}px`);
    }, { passive: true });
  }

  /* ---------- brasas ---------- */
  const cv = $(".embers");
  if (cv && !reduced) {
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, run = true;
    const N = innerWidth < 700 ? 22 : 46;
    const parts = [];
    const seed = (p, fresh) => {
      p.x = Math.random() * W; p.y = fresh ? Math.random() * H : H + 10;
      p.r = 0.6 + Math.random() * 1.8; p.vy = 0.2 + Math.random() * 0.55; p.vx = (Math.random() - 0.5) * 0.25;
      p.a = 0.25 + Math.random() * 0.6; p.w = Math.random() * Math.PI * 2;
      return p;
    };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    for (let i = 0; i < N; i++) parts.push(seed({}, true));
    addEventListener("resize", size);
    new IntersectionObserver(([e]) => { run = e.isIntersecting; if (run) requestAnimationFrame(tick); }).observe(cv);
    function tick() {
      if (!run || document.hidden) return;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.w += 0.03; p.y -= p.vy; p.x += p.vx + Math.sin(p.w) * 0.25;
        if (p.y < -10) seed(p, false);
        const fade = Math.min(1, p.y / (H * 0.35));
        ctx.beginPath();
        ctx.fillStyle = `rgba(255, ${120 + (p.r * 30) | 0}, 60, ${p.a * fade})`;
        ctx.shadowColor = "rgba(255, 90, 40, 0.9)"; ctx.shadowBlur = 8;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden && run) requestAnimationFrame(tick); });
  }

  /* ---------- cartas que se inclinan ---------- */
  if (!reduced && fine) {
    $$(".tilt").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
        c.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -8}deg`);
      });
      c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ---------- copiar Discord ---------- */
  const toast = $(".toast");
  let tt;
  $$(".copy").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch { /* sin portapapeles */ }
    toast.textContent = t("copied");
    toast.classList.add("on");
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 2200);
  }));

  $(".year").textContent = new Date().getFullYear();
})();
