/* ==========================================================================
   Victoire Chevallier — Portfolio : comportements du site
   1. Halos lumineux qui suivent la souris (toutes les pages)
   2. Vignettes de projets (Home + Work)
   3. Filtres de la page Work
   4. Lecteur vidéo en grand (autoplay, flèches, texte)
   5. Bande-démo en fond de la Home
   Tu n'as normalement pas besoin de modifier ce fichier :
   le contenu se change dans js/projects.js
   ========================================================================== */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const PALETTE = ["#ff4a12", "#ff2e88", "#2b4bff", "#1fd68a"];
  const CATEGORY_LABEL = { commercial: "Commercial & Brand", narrative: "Narrative" };
  let paletteShift = 0;

  /* ---------- Couleurs ---------- */
  function mix(a, b, t) {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }
  // Couleur le long de la palette (t entre 0 et 1), décalée à chaque clic
  function colorAt(t) {
    const r = paletteShift % PALETTE.length;
    const pal = PALETTE.slice(r).concat(PALETTE.slice(0, r));
    const x = Math.max(0, Math.min(0.999, t)) * (pal.length - 1);
    const i = Math.floor(x);
    return mix(pal[i], pal[i + 1], x - i);
  }
  const radial = (c, stop) => `radial-gradient(circle, ${c} 0%, ${c}00 ${stop}%)`;

  /* ======================================================================
     1. HALOS
     ====================================================================== */
  const halo1 = document.querySelector(".halo--fast");
  const halo2 = document.querySelector(".halo--slow");
  const leak = document.querySelector(".hero__leak .halo");
  let mx = window.innerWidth * 0.25;
  let my = window.innerHeight * 0.7;
  let big = false;
  let frame = 0;

  function paintHalos() {
    const w = window.innerWidth;
    const size1 = big ? 1300 : 900;
    const c1 = colorAt(mx / w);
    const c2 = colorAt(1 - mx / w);
    if (halo1) {
      halo1.style.width = halo1.style.height = size1 + "px";
      halo1.style.transform = `translate3d(${mx - size1 / 2}px, ${my - size1 / 2}px, 0)`;
      halo1.style.background = radial(c1, 68);
    }
    if (halo2) {
      const x2 = w - mx * 0.6, y2 = my + 300;
      halo2.style.transform = `translate3d(${x2 - 500}px, ${y2 - 500}px, 0)`;
      halo2.style.background = radial(c2, 66);
    }
    if (leak) {
      leak.style.transform = `translate3d(${mx - 450}px, ${my - 450}px, 0)`;
      leak.style.background = radial(c1, 62);
    }
  }

  function onPointerMove(e) {
    if (reduceMotion.matches || e.pointerType === "touch") return;
    mx = e.clientX; my = e.clientY;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paintHalos);
  }
  function onClick() {
    paletteShift += 1;
    if (!reduceMotion.matches) {
      big = true;
      setTimeout(() => { big = false; paintHalos(); }, 450);
    }
    paintHalos();
  }

  // Sur téléphone (pas de souris) : les halos dérivent doucement tout seuls
  function drift(time) {
    if (reduceMotion.matches) return;
    const t = time / 6000;
    mx = window.innerWidth * (0.5 + 0.35 * Math.sin(t));
    my = window.innerHeight * (0.55 + 0.3 * Math.sin(t * 1.3));
    paintHalos();
    driftId = requestAnimationFrame(drift);
  }
  let driftId = 0;
  const noMouse = window.matchMedia("(hover: none)").matches;

  if (halo1) {
    paintHalos();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("click", onClick);
    if (noMouse) driftId = requestAnimationFrame(drift);
    reduceMotion.addEventListener("change", () => {
      cancelAnimationFrame(driftId);
      if (!reduceMotion.matches && noMouse) driftId = requestAnimationFrame(drift);
    });
  }

  /* ======================================================================
     2. VIGNETTES
     Un projet peut contenir une vidéo (youtubeId) ou plusieurs (videos :
     duo, série). Les vidéos d'un groupe sont montrées côte à côte.
     ====================================================================== */
  // Un projet peut être dans une ou plusieurs catégories
  function catsOf(p) {
    return Array.isArray(p.category) ? p.category : [p.category];
  }
  const catLabel = (p) => catsOf(p).map((c) => CATEGORY_LABEL[c]).filter(Boolean).join(" · ");

  function videosOf(p) {
    return p.videos && p.videos.length ? p.videos : [{ youtubeId: p.youtubeId, label: "" }];
  }

  function thumbImg(id, custom) {
    const img = document.createElement("img");
    img.src = custom || `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
    img.alt = "";
    img.loading = "lazy";
    // Si la miniature HD n'existe pas, on prend la version standard (hqdefault).
    // Piège : YouTube renvoie alors une petite image grise (120 px) au lieu d'une erreur.
    const fallback = () => {
      if (custom || img.dataset.fallback) { img.style.visibility = "hidden"; return; }
      img.dataset.fallback = "1";
      img.classList.add("is-hq"); // cette version a des bandes noires : on zoome
      img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    };
    img.addEventListener("load", () => {
      if (!custom && !img.dataset.fallback && img.naturalWidth <= 120) fallback();
    });
    img.addEventListener("error", fallback);
    return img;
  }

  // ---------- Aperçu animé des vignettes (champ "preview" dans projects.js)
  // Ordinateur : lecture au survol. Téléphone/tablette : les vignettes visibles
  // à l'écran s'animent chacune leur tour pendant le défilement (une à la fois).
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const previewTiles = new Map(); // vignette -> part visible (0 à 1)
  let activePreview = null;

  function startPreview(tile) {
    const v = tile._preview;
    if (!v) return;
    if (!v.getAttribute("src")) v.src = v.dataset.src;
    const p = v.play();
    if (p) p.then(() => tile.classList.add("is-previewing")).catch(() => {});
  }
  function stopPreview(tile) {
    const v = tile._preview;
    if (!v) return;
    tile.classList.remove("is-previewing");
    v.pause();
  }
  // Vignettes assez visibles (au moins 60 % à l'écran), dans l'ordre de la page
  function visiblePreviews() {
    const list = [];
    previewTiles.forEach((ratio, tile) => { if (tile.isConnected && ratio >= 0.6) list.push(tile); });
    return list;
  }
  function playPreview(tile) {
    if (tile === activePreview) return;
    if (activePreview) stopPreview(activePreview);
    activePreview = tile;
    if (tile) startPreview(tile);
  }
  function pickVisiblePreview() {
    const list = visiblePreviews();
    // La vignette en cours continue tant qu'elle reste à l'écran
    if (activePreview && list.includes(activePreview)) return;
    // Sinon : la plus visible (à égalité, la première dans la page)
    let best = null, bestRatio = 0;
    list.forEach((tile) => { const r = previewTiles.get(tile); if (r > bestRatio + 0.01) { best = tile; bestRatio = r; } });
    playPreview(best);
  }
  // Fin d'un aperçu : on passe à la vignette visible suivante (chacune son tour)
  function nextPreview(tile) {
    if (tile !== activePreview) return;
    const list = visiblePreviews();
    const i = list.indexOf(tile);
    const next = list.length > 1 && i !== -1 ? list[(i + 1) % list.length] : tile;
    if (next === tile) { tile._preview.currentTime = 0; startPreview(tile); }
    else playPreview(next);
  }
  const previewObserver = !canHover && !saveData && "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((en) => previewTiles.set(en.target, en.isIntersecting ? en.intersectionRatio : 0));
        pickVisiblePreview();
      }, { threshold: [0, 0.3, 0.6, 0.8, 1] })
    : null;

  function addPreview(tile, media, src) {
    if (!canHover && !previewObserver) return;
    const v = document.createElement("video");
    v.className = "tile__preview";
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    v.preload = "none";
    v.dataset.src = src; // chargée seulement au premier survol / affichage
    v.setAttribute("aria-hidden", "true");
    media.appendChild(v);
    tile._preview = v;
    tile.classList.add("tile--has-preview");
    if (canHover) {
      tile.addEventListener("mouseenter", () => startPreview(tile));
      tile.addEventListener("mouseleave", () => stopPreview(tile));
      tile.addEventListener("focus", () => startPreview(tile));
      tile.addEventListener("blur", () => stopPreview(tile));
    } else {
      v.loop = false; // sur téléphone, les aperçus visibles jouent chacun leur tour
      v.addEventListener("ended", () => nextPreview(tile));
      previewObserver.observe(tile);
    }
  }

  // opts.forceH : vignette 16:9 même pour une vidéo verticale (Home)
  function createTile(p, index, list, opts = {}) {
    const vids = videosOf(p);
    const group = vids.length > 1;
    const vertical = p.format === "vertical" && !opts.forceH;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tile" + (vertical ? " tile--vertical" : "") + (group ? " tile--group" : "");
    btn.setAttribute("aria-label", `Play ${p.client} — ${p.title}`);
    const glow = colorAt((index % 3) / 2);
    btn.style.setProperty("--glow", glow + "aa");
    btn.style.setProperty("--glow-soft", glow + "55");

    const media = document.createElement("span");
    media.className = "tile__media";
    const panels = document.createElement("span");
    panels.className = "tile__panels";
    // Une seule image par vignette : celle de la première vidéo (ou l'image perso)
    const panel = document.createElement("span");
    panel.className = "tile__panel";
    panel.appendChild(thumbImg(vids[0].youtubeId, p.thumbnail));
    panels.appendChild(panel);
    media.appendChild(panels);
    if (p.preview && !reduceMotion.matches) addPreview(btn, media, p.preview);

    const cat = document.createElement("span");
    cat.className = "tile__cat";
    cat.textContent = catLabel(p);
    media.appendChild(cat);

    const badges = [];
    if (group) badges.push(vids.length === 2 ? "Duo" : `Series · ${vids.length}`);
    if (p.format === "vertical") badges.push("9:16");
    if (badges.length) {
      const box = document.createElement("span");
      box.className = "tile__badges";
      badges.forEach((t) => {
        const b = document.createElement("span");
        b.className = "tile__badge";
        b.textContent = t;
        box.appendChild(b);
      });
      media.appendChild(box);
    }

    const info = document.createElement("span");
    info.className = "tile__info";
    info.innerHTML = '<span class="tile__client"></span><span class="tile__title"></span><span class="tile__role"></span>';
    info.children[0].textContent = p.client;
    info.children[1].textContent = p.title;
    info.children[2].textContent = p.role;

    btn.append(media, info);
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openPlayer(list, index);
    });
    return btn;
  }

  // Home : les 6 premiers projets "featured", tous en 16:9
  const featuredGrid = document.getElementById("featured-grid");
  if (featuredGrid && typeof PROJECTS !== "undefined") {
    const featured = PROJECTS.filter((p) => p.featured).slice(0, 6);
    featured.forEach((p, i) => featuredGrid.appendChild(createTile(p, i, featured, { forceH: true })));
  }

  /* ======================================================================
     3. PAGE WORK : filtres + lignes
     - horizontales : 2 par ligne ; s'il en reste une seule, elle prend toute la largeur
     - verticales : 3 par ligne ; s'il en reste une seule, elle rejoint la
       ligne précédente (4). Une ligne incomplète est centrée.
     ====================================================================== */
  const workRows = document.getElementById("work-rows");
  const filterBox = document.getElementById("filters");

  function chunk(items, cap) {
    const rows = [];
    let cur = [], used = 0;
    items.forEach((it) => {
      if (cur.length && used + it.slots > cap) { rows.push(cur); cur = []; used = 0; }
      cur.push(it);
      used += it.slots;
    });
    if (cur.length) rows.push(cur);
    return rows;
  }
  const slotSum = (row) => row.reduce((n, it) => n + it.slots, 0);

  function renderWork(filter) {
    const list = filter === "all" ? PROJECTS.slice() : PROJECTS.filter((p) => catsOf(p).includes(filter));
    const items = list.map((p, i) => ({ p, i, slots: 1 }));
    const hRows = chunk(items.filter((it) => it.p.format !== "vertical"), 2)
      .map((r) => ({ type: "h", items: r, cols: r.length }));
    const vChunks = chunk(items.filter((it) => it.p.format === "vertical"), 3);
    if (vChunks.length > 1) {
      const last = vChunks[vChunks.length - 1], prev = vChunks[vChunks.length - 2];
      if (slotSum(last) === 1 && slotSum(prev) === 3) { prev.push(...last); vChunks.pop(); }
    }
    const vRows = vChunks.map((r) => ({ type: "v", items: r, cols: slotSum(r) }));
    // Les lignes suivent l'ordre du fichier projects.js
    const rows = hRows.concat(vRows).sort((x, y) => x.items[0].i - y.items[0].i);

    // L'ordre dans le lecteur suit l'ordre visuel des lignes
    const ordered = rows.flatMap((r) => r.items.map((it) => it.p));
    workRows.innerHTML = "";
    let k = 0;
    rows.forEach((r) => {
      const row = document.createElement("div");
      row.className = "row row--" + r.type + (r.type === "h" && r.cols === 1 ? " row--single" : "");
      row.style.setProperty("--cols", r.cols);
      r.items.forEach((it) => {
        row.appendChild(createTile(ordered[k], k, ordered));
        k += 1;
      });
      workRows.appendChild(row);
    });
  }

  if (workRows && filterBox && typeof PROJECTS !== "undefined") {
    const filters = [["all", "All"], ["commercial", "Commercial & Brand"], ["narrative", "Narrative"]];
    filters.forEach(([key, label]) => {
      const count = key === "all" ? PROJECTS.length : PROJECTS.filter((p) => catsOf(p).includes(key)).length;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "filter";
      b.dataset.filter = key;
      b.setAttribute("aria-pressed", key === "all" ? "true" : "false");
      b.innerHTML = `${label} <span class="filter__count">${count}</span>`;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        filterBox.querySelectorAll(".filter").forEach((f) => f.setAttribute("aria-pressed", "false"));
        b.setAttribute("aria-pressed", "true");
        renderWork(key);
      });
      filterBox.appendChild(b);
    });
    renderWork("all");
  }

  /* ======================================================================
     4. LECTEUR VIDÉO EN GRAND
     ====================================================================== */
  const ICON_CLOSE = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const ICON_PREV = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_NEXT = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const player = document.createElement("dialog");
  player.className = "player";
  player.setAttribute("aria-label", "Video player");
  player.innerHTML = `
    <div class="player__inner">
      <span class="player__count"></span>
      <button type="button" class="player__close">Close ${ICON_CLOSE}</button>
      <button type="button" class="player__arrow player__arrow--prev" aria-label="Previous project">${ICON_PREV}</button>
      <button type="button" class="player__arrow player__arrow--next" aria-label="Next project">${ICON_NEXT}</button>
      <div class="player__layout">
        <div class="player__frame"></div>
        <div class="player__info">
          <div class="player__meta">
            <span class="player__kicker"></span>
            <h2 class="player__title"></h2>
            <span class="player__kicker player__format"></span>
            <div class="player__versions" role="group" aria-label="Versions"></div>
          </div>
          <p class="player__desc"></p>
        </div>
      </div>
    </div>`;
  document.body.appendChild(player);

  const ui = {
    count: player.querySelector(".player__count"),
    frame: player.querySelector(".player__frame"),
    kicker: player.querySelector(".player__kicker"),
    title: player.querySelector(".player__title"),
    format: player.querySelector(".player__format"),
    desc: player.querySelector(".player__desc"),
    versions: player.querySelector(".player__versions"),
    meta: player.querySelector(".player__meta"),
    layout: player.querySelector(".player__layout"),
    prev: player.querySelector(".player__arrow--prev"),
    next: player.querySelector(".player__arrow--next")
  };
  let current = { list: [], index: 0, v: 0 };

  function embedUrl(id) {
    return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
  }

  function loadVideo() {
    const p = current.list[current.index];
    const vids = videosOf(p);
    const v = vids[current.v] || vids[0];
    ui.frame.innerHTML = "";
    const iframe = document.createElement("iframe");
    iframe.src = embedUrl(v.youtubeId);
    iframe.title = `${p.client} — ${p.title}` + (v.label ? ` (${v.label})` : "");
    iframe.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
    iframe.allowFullscreen = true;
    ui.frame.appendChild(iframe);
    ui.versions.querySelectorAll("button").forEach((b, i) =>
      b.setAttribute("aria-pressed", i === current.v ? "true" : "false"));
  }

  function showProject() {
    const { list, index } = current;
    const p = list[index];
    const vids = videosOf(p);
    player.classList.toggle("player--vertical", p.format === "vertical");
    player.style.setProperty("--glow", colorAt((index % 4) / 3) + "66");
    // Boutons de versions (duo / série)
    ui.versions.innerHTML = "";
    ui.versions.hidden = vids.length < 2;
    player.classList.toggle("player--group", vids.length > 1);
    // Vidéo horizontale : les boutons passent au-dessus de la vidéo (plus visibles) ;
    // vidéo verticale : ils restent dans la colonne de texte à droite
    if (p.format === "vertical") ui.meta.appendChild(ui.versions);
    else ui.layout.insertBefore(ui.versions, ui.frame);
    if (vids.length > 1) {
      const lab = document.createElement("span");
      lab.className = "player__versions-label";
      lab.textContent = vids.length === 2 ? "2 versions" : `${vids.length} films`;
      ui.versions.appendChild(lab);
      vids.forEach((v, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "player__version";
        const num = document.createElement("span");
        num.className = "player__version-num";
        num.textContent = String(i + 1);
        b.append(num, document.createTextNode(v.label || `Part ${i + 1}`));
        b.addEventListener("click", (e) => { e.stopPropagation(); current.v = i; loadVideo(); });
        ui.versions.appendChild(b);
      });
    }
    loadVideo();
    ui.count.textContent = list.length > 1
      ? `${String(index + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")}` : "";
    ui.kicker.textContent = [p.client, p.role].filter(Boolean).join(" — ");
    ui.title.textContent = p.title;
    ui.format.textContent = [catLabel(p), p.year].filter(Boolean).join(" · ");
    ui.desc.textContent = p.description || "";
    ui.prev.hidden = ui.next.hidden = list.length < 2;
  }

  function openPlayer(list, index, v = 0) {
    current = { list, index, v };
    showProject();
    if (!player.open) player.showModal();
  }
  function step(d) {
    const n = current.list.length;
    current.index = (current.index + d + n) % n;
    current.v = 0;
    showProject();
  }
  function closePlayer() {
    player.close();
  }

  player.addEventListener("close", () => { ui.frame.innerHTML = ""; }); // coupe le son
  player.querySelector(".player__close").addEventListener("click", closePlayer);
  ui.prev.addEventListener("click", (e) => { e.stopPropagation(); step(-1); });
  ui.next.addEventListener("click", (e) => { e.stopPropagation(); step(1); });
  // Clic à côté de la vidéo = fermer
  player.addEventListener("click", (e) => {
    e.stopPropagation();
    if (e.target === player || e.target.classList.contains("player__inner")) closePlayer();
  });
  // Flèches du clavier (Échap ferme déjà tout seul)
  player.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  /* ======================================================================
     5. BANDE-DÉMO EN FOND DE LA HOME + bouton "Watch the showreel"
     ====================================================================== */
  const heroVideo = document.getElementById("hero-video");
  const hero = document.querySelector(".hero");

  // Mode du nom sur la vidéo : réglage dans projects.js, ou ?hero=cinema dans l'adresse pour tester
  const urlMode = new URLSearchParams(location.search).get("hero");
  const heroMode = urlMode !== null ? urlMode : (typeof SHOWREEL !== "undefined" && SHOWREEL.heroMode) || "";
  let idleTimer = 0, heroReady = false;
  function goIdle() { if (hero && heroReady) hero.classList.add("is-idle"); }
  function wake() {
    if (!hero || !heroReady) return;
    hero.classList.remove("is-idle");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(goIdle, 2500);
  }
  function heroStarted(delay) {
    if (!hero || !heroMode || heroReady) return;
    heroReady = true;
    idleTimer = setTimeout(goIdle, delay);
  }
  if (hero && heroMode) {
    if (heroMode === "cinema") hero.classList.add("hero--cinema");
    ["pointermove", "pointerdown", "keydown", "scroll"].forEach((ev) =>
      window.addEventListener(ev, wake, { passive: true }));
  }

  if (heroVideo && typeof SHOWREEL !== "undefined") {
    if (SHOWREEL.loopVideo) {
      const v = document.createElement("video");
      // Sur iPhone, la lecture automatique exige "muted" et "playsinline" AVANT la source
      v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
      v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
      v.preload = "auto";
      // Téléphone (écran vertical) : version 9:16 si elle existe
      const portrait = window.matchMedia("(orientation: portrait) and (max-width: 900px)");
      // Petit écran : version allégée de la boucle 16:9 si elle existe
      const small = window.matchMedia("(max-width: 900px)");
      const pick = () => {
        const mobile = portrait.matches && SHOWREEL.loopVideoMobile;
        const wide = (small.matches && SHOWREEL.loopVideoLight) || SHOWREEL.loopVideo;
        return {
          src: mobile ? SHOWREEL.loopVideoMobile : wide,
          poster: (mobile ? SHOWREEL.loopPosterMobile : SHOWREEL.loopPoster) || ""
        };
      };
      const first = pick();
      if (first.poster) v.poster = first.poster;
      v.autoplay = !reduceMotion.matches;
      v.src = first.src;
      // Si on tourne le téléphone ou la tablette, on change de version
      const swap = () => {
        const next = pick();
        if (v.getAttribute("src") === next.src) return;
        v.poster = next.poster;
        v.src = next.src;
        if (!reduceMotion.matches) v.play().catch(() => {});
      };
      portrait.addEventListener("change", swap);
      small.addEventListener("change", swap);
      v.setAttribute("aria-hidden", "true");
      heroVideo.appendChild(v);
      v.addEventListener("playing", () => heroStarted(2000), { once: true });
      if (reduceMotion.matches) v.pause();
    } else {
      const id = SHOWREEL.youtubeId;
      const f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&rel=0&playsinline=1&modestbranding=1&disablekb=1&iv_load_policy=3`;
      f.title = "Showreel (background)";
      f.allow = "autoplay; encrypted-media";
      f.tabIndex = -1;
      f.setAttribute("aria-hidden", "true");
      heroVideo.appendChild(f);
      // Sans l'API YouTube on ne sait pas exactement quand la vidéo démarre :
      // on attend le chargement du lecteur + un petit délai
      // Effacement environ 2 s après l'ouverture de la page (au moins 0,5 s après l'arrivée du lecteur)
      f.addEventListener("load", () => heroStarted(Math.max(500, 2000 - performance.now())), { once: true });
    }
  }
  document.querySelectorAll("[data-showreel]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openPlayer([{
        youtubeId: SHOWREEL.youtubeId, client: "Victoire Chevallier", title: "Showreel",
        role: "Direction · Cinematography · Post-production", category: "", format: "horizontal",
        year: "", description: ""
      }], 0);
    });
  });
})();
