(() => {
  const D = window.PCD;
  const view = document.getElementById("view");
  const APP_VERSION = "1.2";
  const native = !!window.Capacitor?.isNativePlatform?.();
  let deferredInstall = null; // invite d'installation (Chrome / Edge)
  const euro = n => n.toLocaleString("fr-FR") + " €";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const siteUrl = p => D.site + p;
  const amazon = q => "https://www.amazon.fr/s?k=" + encodeURIComponent(q);
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("pcd." + k)) ?? d; } catch { return d; } },
    set(k, v) { localStorage.setItem("pcd." + k, JSON.stringify(v)); }
  };

  /* ---------- Thème : automatique (suit l'appareil), clair ou sombre ---------- */
  const darkMedia = matchMedia("(prefers-color-scheme: dark)");
  const THEMES = { auto: ["◐", "Thème automatique"], light: ["☀", "Thème clair"], dark: ["☾", "Thème sombre"] };
  const themeBtn = document.getElementById("themeBtn");
  const applyTheme = pref => {
    const light = pref === "light" || (pref === "auto" && !darkMedia.matches);
    document.documentElement.classList.toggle("light", light);
    document.querySelector('meta[name="theme-color"]').content = light ? "#f5f5f7" : "#000000";
    themeBtn.textContent = THEMES[pref][0];
    themeBtn.setAttribute("aria-label", THEMES[pref][1] + " (toucher pour changer)");
    themeBtn.title = THEMES[pref][1];
    // Dans l'app iPhone/Android : texte de la barre d'état clair sur fond noir, foncé sur fond clair.
    window.Capacitor?.Plugins?.StatusBar?.setStyle({ style: light ? "LIGHT" : "DARK" }).catch(() => {});
  };
  const themePref = () => { const t = store.get("theme", "auto"); return THEMES[t] ? t : "auto"; };
  applyTheme(themePref());
  darkMedia.addEventListener?.("change", () => applyTheme(themePref()));
  themeBtn.addEventListener("click", () => {
    const order = ["auto", "light", "dark"];
    const t = order[(order.indexOf(themePref()) + 1) % order.length];
    store.set("theme", t); applyTheme(t);
    toast(THEMES[t][1]);
  });

  /* ---------- Petit message temporaire ---------- */
  let toastTimer;
  function toast(msg, action) {
    let el = document.getElementById("toast");
    if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.innerHTML = esc(msg) + (action ? ` <button class="toast-btn" type="button">${esc(action.label)}</button>` : "");
    if (action) el.querySelector("button").addEventListener("click", action.run);
    el.hidden = false;
    clearTimeout(toastTimer);
    if (!action) toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
  }
  async function shareOrCopy(data, btn) {
    if (navigator.share) { try { await navigator.share(data); } catch {} return; }
    try { await navigator.clipboard.writeText(data.text ? data.text + "\n" + data.url : data.url); toast("Copié ✓"); }
    catch { toast("Copie impossible sur cet appareil"); }
  }

  /* ---------- Favoris ---------- */
  const favs = () => store.get("favs", []);
  const isFav = s => favs().includes(s);
  const toggleFav = s => { const f = favs(); store.set("favs", f.includes(s) ? f.filter(x => x !== s) : [...f, s]); };
  const favBtn = c => `<button class="fav" data-fav="${c.slug}" aria-pressed="${isFav(c.slug)}" aria-label="Favori ${esc(c.name)}">${isFav(c.slug) ? "♥" : "♡"}</button>`;

  const configCard = c => `
    <div class="card">
      <a class="card-link" href="#/config/${c.slug}">
        <div class="card-head"><h3>${esc(c.name)}</h3><span class="price">≈ ${euro(c.price)}</span></div>
        <p>${esc(c.tagline)}</p>
        ${c.res ? `<span class="tag">${c.res}</span>` : `<span class="tag">Sans GPU dédié</span>`}
        ${c.usage.map(u => `<span class="tag">${usageLabel[u]}</span>`).join("")}
      </a>
      ${favBtn(c)}
    </div>`;
  const usageLabel = { gaming: "Gaming", streaming: "Streaming", creation: "Création", bureau: "Bureautique" };

  /* ---------- Écrans ---------- */
  const screens = {
    home() {
      const top = D.configs.filter(c => ["essentiel", "equilibre", "ultime-4k"].includes(c.slug));
      return `
      <section class="hero">
        <div class="eyebrow">Ton guide pour choisir sans te tromper</div>
        <h1>Le bon PC commence par <em>les bonnes questions.</em></h1>
        <p class="lead">Gaming, création ou quotidien : trouve une configuration adaptée et comprends les composants.</p>
        <div class="btn-row">
          <a class="btn" href="#/conseiller">Trouver ma configuration →</a>
          <a class="btn secondary" href="#/configs">Voir les configurations</a>
        </div>
        <ul class="pills">
          <li>Prix vérifiés le ${D.priceDate}</li>
          <li>Compatibilité contrôlée</li>
          <li>Gratuit, sans inscription</li>
        </ul>
        <div class="stats">
          <div class="stat"><b>${D.stats.composants}</b><span>composants</span></div>
          <div class="stat"><b>${D.stats.configs}</b><span>configs prêtes</span></div>
          <div class="stat"><b>${D.stats.jeux}</b><span>jeux analysés</span></div>
        </div>
      </section>
      <h2 class="section-title">Configurations populaires</h2>
      <div class="list">${top.map(configCard).join("")}</div>
      <h2 class="section-title">Aller plus loin</h2>
      <div class="list">
        <a class="card row-link" href="#/jeux"><span class="ico">🎮</span><div><h3>Quel PC pour mon jeu ?</h3><p>${D.stats.jeux} jeux, de Valorant à Cyberpunk 2077.</p></div><span class="chev">›</span></a>
        <a class="card row-link" href="#/comparer"><span class="ico">⚖</span><div><h3>Comparer deux configurations</h3><p>Pièce par pièce, avec la différence de prix.</p></div><span class="chev">›</span></a>
        <a class="card row-link" href="${siteUrl("/configurateur")}" target="_blank" rel="noopener"><span class="ico">🛠</span><div><h3>Configurateur</h3><p>Monte ton PC pièce par pièce.</p></div><span class="chev">↗</span></a>
        ${native ? "" : `<a class="card row-link" href="#/installer"><span class="ico">📲</span><div><h3>Installer l'app</h3><p>Gratuite, sur iPhone, Android et PC.</p></div><span class="chev">›</span></a>`}
        <a class="card row-link" href="#/checklist"><span class="ico">✅</span><div><h3>Checklist compatibilité</h3><p>À vérifier avant de commander.</p></div><span class="chev">›</span></a>
      </div>`;
    },

    configs(params) {
      const f = params.get("f") || "all";
      const tri = params.get("tri") || store.get("tri", "asc");
      store.set("tri", tri);
      const filters = { all: "Toutes", "1080p": "1080p", "1440p": "1440p", "4K": "4K", creation: "Création", bureau: "Bureautique" };
      const list = D.configs.filter(c => f === "all" || c.res === f || c.usage.includes(f))
        .sort((a, b) => tri === "desc" ? b.price - a.price : a.price - b.price);
      const q = (k, v) => `#/configs?f=${encodeURIComponent(k === "f" ? v : f)}&tri=${k === "tri" ? v : tri}`;
      return `
      <h1>Configurations</h1>
      <p class="muted small">Prix indicatifs, tour seule, relevés le ${D.priceDate}.</p>
      <div class="filters" role="toolbar" aria-label="Filtrer">
        ${Object.entries(filters).map(([k, v]) => `<a class="chip" href="${q("f", k)}" aria-pressed="${k === f}">${v}</a>`).join("")}
      </div>
      <div class="filters sort" role="toolbar" aria-label="Trier par prix">
        <a class="chip" href="${q("tri", "asc")}" aria-pressed="${tri === "asc"}">Prix croissant ↑</a>
        <a class="chip" href="${q("tri", "desc")}" aria-pressed="${tri === "desc"}">Prix décroissant ↓</a>
        <a class="chip" href="#/comparer">⚖ Comparer</a>
      </div>
      <div class="list">${list.map(configCard).join("") || `<div class="empty">Aucune configuration.</div>`}</div>`;
    },

    config(params, slug) {
      const c = D.configs.find(x => x.slug === slug);
      if (!c) return `<div class="empty"><b>?</b>Configuration introuvable.</div>`;
      return `
      <a class="back" href="#/configs">‹ Configurations</a>
      <div class="detail-head">
        <div><div class="eyebrow">${c.res || "Bureautique"}</div><h1>${esc(c.name)}</h1></div>
        ${favBtn(c)}
      </div>
      <div class="big-price">≈ ${euro(c.price)}</div>
      <p class="muted">${esc(c.tagline)}</p>
      <ul class="parts">
        ${c.parts.map(p => `<li>
          <div class="part-main"><span class="k">${esc(p.kind)}</span><span class="v">${esc(p.name)}</span></div>
          <div class="part-side"><span class="part-price">${euro(p.price)}</span>
            <span class="part-links">
              ${p.fiche ? `<a href="${siteUrl(p.fiche)}" target="_blank" rel="noopener">Fiche</a>` : ""}
              ${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">Prix</a>` : ""}
              <a href="${amazon(p.name)}" target="_blank" rel="noopener sponsored">Amazon</a>
            </span></div>
        </li>`).join("")}
        <li class="parts-total"><span>Total (${c.parts.length} pièces)</span><span class="part-price">≈ ${euro(c.price)}</span></li>
      </ul>
      <p class="note">Prix relevés le ${D.priceDate} sur idealo.fr (meilleure offre du jour, hors livraison). « Fiche » ouvre la page de la pièce sur pcdeclic.fr.</p>
      <div class="btn-row mt-16">
        <button class="btn" type="button" data-copy="${c.slug}">Copier la liste</button>
        <button class="btn secondary" type="button" data-share="${c.slug}">Partager</button>
      </div>
      <div class="btn-row mt-16">
        <a class="btn secondary" href="#/comparer?a=${c.slug}">⚖ Comparer avec…</a>
        <a class="btn secondary" href="${siteUrl("/configuration/" + c.slug)}" target="_blank" rel="noopener">Voir sur le site ↗</a>
      </div>`;
    },

    jeux() {
      return `
      <a class="back" href="#/">‹ Accueil</a>
      <h1>Quel PC pour mon jeu ?</h1>
      <p class="muted">Configurations officielles des éditeurs (relevées le ${esc(D.gamesDate)}), comparées à nos PC.</p>
      <div class="list mt-14">
        ${D.jeux.map(j => {
          const c = D.configs.find(x => x.slug === j.pick[0].id);
          return `<a class="card row-link" href="#/jeu/${j.id}"><span class="ico">🎮</span><div><h3>${esc(j.name)}</h3><p>${esc(j.genre)} · conseillé : ${esc(c.name)} (≈ ${euro(c.price)})</p></div><span class="chev">›</span></a>`;
        }).join("")}
      </div>`;
    },

    jeu(params, id) {
      const j = D.jeux.find(x => x.id === id);
      if (!j) return `<div class="empty"><b>?</b>Jeu introuvable.</div>`;
      return `
      <a class="back" href="#/jeux">‹ Jeux</a>
      <div class="eyebrow">${esc(j.genre)}</div>
      <h1>${esc(j.name)}</h1>
      <p class="muted">${esc(j.intro)}</p>
      ${j.pick.map((p, i) => {
        const c = D.configs.find(x => x.slug === p.id);
        return `<h2 class="section-title">${i === 0 ? "Notre conseil" : "Autre possibilité"}</h2>
          <p>${esc(p.why)}</p><div class="list">${configCard(c)}</div>`;
      }).join("")}
      <div class="btn-row mt-20">
        <a class="btn secondary" href="${siteUrl("/jeu/" + j.id)}" target="_blank" rel="noopener">Configurations officielles ↗</a>
        <button class="btn secondary" type="button" data-share-game="${j.id}">Partager</button>
      </div>`;
    },

    comparer(params) {
      const ids = D.configs.map(c => c.slug);
      const a = ids.includes(params.get("a")) ? params.get("a") : "essentiel";
      let b = ids.includes(params.get("b")) ? params.get("b") : "equilibre";
      if (b === a) b = ids.find(x => x !== a);
      const A = D.configs.find(c => c.slug === a), B = D.configs.find(c => c.slug === b);
      const kinds = [...new Set([...A.parts, ...B.parts].map(p => p.kind))];
      const opt = sel => D.configs.map(c => `<option value="${c.slug}" ${c.slug === sel ? "selected" : ""}>${esc(c.name)} (≈ ${euro(c.price)})</option>`).join("");
      const diff = B.price - A.price;
      return `
      <a class="back" href="#/configs">‹ Configurations</a>
      <h1>Comparer</h1>
      <form class="compare-pick" id="compare">
        <label><span>Première</span><select name="a">${opt(a)}</select></label>
        <label><span>Deuxième</span><select name="b">${opt(b)}</select></label>
      </form>
      <div class="compare-total"><b>${esc(B.name)}</b> coûte ${diff === 0 ? "le même prix que" : `<b>${euro(Math.abs(diff))} ${diff > 0 ? "de plus" : "de moins"}</b> que`} <b>${esc(A.name)}</b>.</div>
      <div class="compare">
        <div class="cmp-row cmp-head"><span></span><span>${esc(A.name)}</span><span>${esc(B.name)}</span></div>
        ${kinds.map(k => {
          const pa = A.parts.find(p => p.kind === k), pb = B.parts.find(p => p.kind === k);
          const same = pa && pb && pa.name === pb.name;
          const cell = p => p ? `${esc(p.name)}<small>${euro(p.price)}</small>` : "<small>—</small>";
          return `<div class="cmp-row${same ? " same" : ""}"><span class="k">${esc(k)}</span><span>${cell(pa)}</span><span>${cell(pb)}</span></div>`;
        }).join("")}
        <div class="cmp-row cmp-foot"><span class="k">Total</span><span>≈ ${euro(A.price)}</span><span>≈ ${euro(B.price)}</span></div>
      </div>
      <p class="note">Les lignes grisées sont identiques dans les deux configurations.</p>`;
    },

    conseiller() {
      const s = store.get("advisor", { budget: 1500, usage: "gaming", res: "1080p" });
      const radio = (name, val, label) => `<input type="radio" id="${name}-${val}" name="${name}" value="${val}" ${s[name] === val ? "checked" : ""}><label for="${name}-${val}">${label}</label>`;
      return `
      <h1>Conseiller</h1>
      <p class="muted">Trois questions, une configuration adaptée.</p>
      <form class="advisor" id="advisor">
        <fieldset class="range-wrap">
          <legend>Budget maximum (tour seule)</legend>
          <output id="budgetOut">${euro(s.budget)}</output>
          <input type="range" name="budget" min="600" max="3000" step="50" value="${s.budget}" aria-label="Budget">
        </fieldset>
        <fieldset><legend>Usage principal</legend><div class="seg">
          ${radio("usage", "gaming", "Gaming")}${radio("usage", "streaming", "Gaming + streaming")}${radio("usage", "creation", "Création")}${radio("usage", "bureau", "Bureautique")}
        </div></fieldset>
        <fieldset><legend>Définition de l'écran</legend><div class="seg">
          ${radio("res", "1080p", "1080p")}${radio("res", "1440p", "1440p")}${radio("res", "4K", "4K")}${radio("res", "?", "Je ne sais pas")}
        </div></fieldset>
      </form>
      <div class="result" id="result" aria-live="polite"></div>
      <a class="card row-link mt-20" href="${siteUrl("/conseiller")}" target="_blank" rel="noopener"><span class="ico">💬</span><div><h3>Conseiller IA</h3><p>Décris ton projet librement sur le site (version test).</p></div><span class="chev">↗</span></a>`;
    },

    favoris() {
      const list = D.configs.filter(c => isFav(c.slug));
      return `<h1>Favoris</h1>` + (list.length
        ? `<div class="list mt-14">${list.map(configCard).join("")}</div>`
        : `<div class="empty"><b>♡</b>Aucun favori pour l'instant.<br>Touche le cœur d'une configuration pour la garder ici.</div>`);
    },

    checklist() {
      const done = store.get("check", []);
      return `
      <a class="back" href="#/plus">‹ Plus</a>
      <h1>Checklist compatibilité</h1>
      <p class="muted small">${done.length}/${D.checklist.length} vérifiés</p>
      <div class="progress"><div data-progress="${done.length / D.checklist.length * 100}"></div></div>
      <ul class="checklist">
        ${D.checklist.map((t, i) => `<li><label><input type="checkbox" data-check="${i}" ${done.includes(i) ? "checked" : ""}><span>${esc(t)}</span></label></li>`).join("")}
      </ul>
      <button class="btn secondary mt-16" data-reset-check>Tout décocher</button>`;
    },

    plus() {
      return `
      <h1>Plus</h1>
      ${native ? "" : `<a class="card row-link mt-14" href="#/installer"><span class="ico">📲</span><div><h3>Installer l'app</h3><p>Sur ton iPhone, ton Android ou ton PC. Gratuit.</p></div><span class="chev">›</span></a>`}
      <a class="card row-link mt-14" href="#/checklist"><span class="ico">✅</span><div><h3>Checklist compatibilité</h3><p>À vérifier avant de commander.</p></div><span class="chev">›</span></a>
      <a class="card row-link mt-14" href="#/jeux"><span class="ico">🎮</span><div><h3>Quel PC pour mon jeu ?</h3><p>${D.stats.jeux} jeux analysés.</p></div><span class="chev">›</span></a>
      <a class="card row-link mt-14 mb-10" href="#/comparer"><span class="ico">⚖</span><div><h3>Comparer deux configurations</h3><p>Pièce par pièce.</p></div><span class="chev">›</span></a>
      <h2 class="section-title">Sur pcdeclic.fr</h2>
      <div class="list">
        ${D.links.map(l => `<a class="card row-link" href="${siteUrl(l.path)}" target="_blank" rel="noopener"><span class="ico">${l.icon}</span><div><h3>${esc(l.title)}</h3>${l.desc ? `<p>${esc(l.desc)}</p>` : ""}</div><span class="chev">↗</span></a>`).join("")}
      </div>
      <p class="footer-note">Version ${APP_VERSION}<br>PC Déclic ne vend rien. Les liens Amazon sont des liens partenaires : ils ne changent pas le prix payé.<br>Prix indicatifs relevés le ${D.priceDate}, non garantis.</p>`;
    }
  };

  /* ---------- Installer l'app ---------- */
  screens.installer = () => {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    const android = /Android/.test(ua);
    const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    const iosBlock = `
      <div class="card mt-14"><h3>📱 iPhone / iPad</h3>
        <ol class="steps">
          <li>Ouvre cette page dans <b>Safari</b>.</li>
          <li>Touche le bouton <b>Partager</b> (carré avec une flèche ↑).</li>
          <li>Choisis <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>.</li>
        </ol></div>`;
    const androidBlock = `
      <div class="card mt-14"><h3>🤖 Android</h3>
        <p>Deux possibilités :</p>
        <ol class="steps">
          <li><b>Le plus simple :</b> dans Chrome, menu <b>⋮</b> puis <b>Installer l'application</b> (ou le bouton ci-dessus).</li>
          <li><b>App Android :</b> télécharge le fichier, ouvre-le et autorise l'installation quand Android le demande.</li>
        </ol>
        <a class="btn secondary mt-14" href="PC-Declic.apk" download>Télécharger l'app Android (APK)</a>
      </div>`;
    const pcBlock = `
      <div class="card mt-14"><h3>💻 Ordinateur</h3>
        <p>Dans Chrome ou Edge, clique sur l'icône d'installation à droite de la barre d'adresse (ou le bouton ci-dessus).</p></div>`;
    return `
      <a class="back" href="#/plus">‹ Plus</a>
      <h1>Installer l'app</h1>
      <p class="muted">Gratuite, sans pub, sans inscription. Elle marche même sans connexion.</p>
      ${installed ? `<div class="ok-banner">✓ L'app est déjà installée sur cet appareil.</div>` : ""}
      <button class="btn mt-16" id="installBtn" ${deferredInstall && !installed ? "" : "hidden"}>Installer PC Déclic</button>
      ${ios ? iosBlock + androidBlock + pcBlock : android ? androidBlock + iosBlock + pcBlock : pcBlock + iosBlock + androidBlock}`;
  };

  /* ---------- Conseiller : logique ---------- */
  function recommend({ budget, usage, res }) {
    const affordable = D.configs.filter(c => c.price <= budget);
    if (usage === "bureau") {
      const c = D.configs.find(x => x.slug === "bureautique");
      return { pick: c, why: "Pour la bureautique, une puce graphique intégrée suffit : inutile de payer une carte graphique.", ok: c.price <= budget };
    }
    const target = res === "?" ? (budget >= 2400 ? "4K" : budget >= 1850 ? "1440p" : "1080p") : res;
    let pool = affordable.filter(c => c.usage.includes(usage) && c.res === target);
    if (usage === "creation" && !pool.length) pool = affordable.filter(c => c.usage.includes("creation"));
    if (!pool.length) pool = affordable.filter(c => c.slug !== "bureautique" && c.usage.includes(usage === "creation" ? "gaming" : usage));
    if (!pool.length) {
      const cheapest = D.configs.filter(c => c.slug !== "bureautique").sort((a, b) => a.price - b.price)[0];
      return { pick: cheapest, why: `Ton budget est un peu juste pour jouer : la configuration la plus accessible demande environ ${euro(cheapest.price)}.`, ok: false };
    }
    const pick = pool.sort((a, b) => b.level - a.level || b.price - a.price)[0];
    let why = `La meilleure option dans ton budget pour ${usage === "creation" ? "la création" : "jouer"} en ${pick.res}.`;
    if (pick.res !== target) why = `Pour du ${target}, il faudrait un budget plus élevé. Voici la meilleure option dans ton budget (${pick.res}).`;
    return { pick, why, ok: true, rest: budget - pick.price };
  }

  function renderResult() {
    const form = document.getElementById("advisor");
    if (!form) return;
    const fd = new FormData(form);
    const s = { budget: +fd.get("budget"), usage: fd.get("usage"), res: fd.get("res") };
    store.set("advisor", s);
    document.getElementById("budgetOut").textContent = euro(s.budget);
    const r = recommend(s);
    document.getElementById("result").innerHTML = `
      <div class="eyebrow">${r.ok ? "Notre recommandation" : "À savoir"}</div>
      <p>${esc(r.why)}</p>
      <div class="list">${configCard(r.pick)}</div>
      ${r.ok && r.rest >= 150 ? `<p class="note">Il te reste environ ${euro(r.rest)} : de quoi prévoir l'écran, le clavier ou un SSD plus grand.</p>` : ""}
      <button class="btn secondary mt-14" type="button" data-share-advice>Partager ce conseil</button>`;
    lastAdvice = { s, r };
  }
  let lastAdvice = null;
  const usageText = { gaming: "jouer", streaming: "jouer et streamer", creation: "la création", bureau: "la bureautique" };

  /* ---------- Routeur ---------- */
  function route() {
    const hash = location.hash.slice(1) || "/";
    const [path, qs] = hash.split("?");
    const parts = path.split("/").filter(Boolean);
    const name = parts[0] || "home";
    const fn = screens[name] || screens.home;
    view.innerHTML = fn(new URLSearchParams(qs), parts[1]);
    view.classList.remove("view-enter"); void view.offsetWidth; view.classList.add("view-enter");
    // Largeur des barres de progression (via le DOM, compatible avec une CSP stricte).
    view.querySelectorAll("[data-progress]").forEach(el => { el.style.width = el.dataset.progress + "%"; });
    const tab = { config: "configs", comparer: "configs", jeux: "home", jeu: "home", checklist: "plus", installer: "plus" }[name] || name;
    document.querySelectorAll(".tabbar a").forEach(a => a.dataset.tab === tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    document.title = name === "home" ? "PC Déclic" : "PC Déclic · " + (view.querySelector("h1")?.textContent || "");
    window.scrollTo(0, 0);
    if (name === "conseiller") renderResult();
  }

  /* ---------- Événements ---------- */
  view.addEventListener("input", e => { if (e.target.closest("#advisor")) renderResult(); });
  view.addEventListener("change", e => {
    const form = e.target.closest("#compare");
    if (form) { const fd = new FormData(form); location.hash = `#/comparer?a=${fd.get("a")}&b=${fd.get("b")}`; }
  });
  view.addEventListener("change", e => {
    const i = e.target.dataset.check;
    if (i !== undefined) {
      const set = new Set(store.get("check", []));
      e.target.checked ? set.add(+i) : set.delete(+i);
      store.set("check", [...set]);
      const n = set.size;
      view.querySelector(".progress div").style.width = n / D.checklist.length * 100 + "%";
      view.querySelector(".progress").previousElementSibling.textContent = `${n}/${D.checklist.length} vérifiés`;
    }
  });
  view.addEventListener("click", async e => {
    const f = e.target.closest("[data-fav]");
    if (f) {
      e.preventDefault(); toggleFav(f.dataset.fav);
      if (location.hash.startsWith("#/favoris")) return route();
      const on = isFav(f.dataset.fav);
      document.querySelectorAll(`[data-fav="${f.dataset.fav}"]`).forEach(b => { b.setAttribute("aria-pressed", on); b.textContent = on ? "♥" : "♡"; });
      return;
    }
    const sh = e.target.closest("[data-share]");
    if (sh) {
      const c = D.configs.find(x => x.slug === sh.dataset.share);
      return shareOrCopy({ title: "PC Déclic · " + c.name, text: `Config ${c.name} ≈ ${euro(c.price)}`, url: siteUrl("/configuration/" + c.slug) });
    }
    const cp = e.target.closest("[data-copy]");
    if (cp) {
      // Liste prête à coller sur Discord ou un forum.
      const c = D.configs.find(x => x.slug === cp.dataset.copy);
      const txt = [`PC ${c.name} ≈ ${euro(c.price)} (prix du ${D.priceDate})`, ...c.parts.map(p => `- ${p.kind} : ${p.name} (${euro(p.price)})`), siteUrl("/configuration/" + c.slug)].join("\n");
      try { await navigator.clipboard.writeText(txt); toast("Liste copiée ✓ Colle-la où tu veux."); }
      catch { toast("Copie impossible sur cet appareil"); }
      return;
    }
    const sg = e.target.closest("[data-share-game]");
    if (sg) {
      const j = D.jeux.find(x => x.id === sg.dataset.shareGame), c = D.configs.find(x => x.slug === j.pick[0].id);
      return shareOrCopy({ title: `Quel PC pour ${j.name} ?`, text: `Pour ${j.name}, PC Déclic conseille la config ${c.name} (≈ ${euro(c.price)}).`, url: siteUrl("/jeu/" + j.id) });
    }
    if (e.target.closest("[data-share-advice]") && lastAdvice) {
      const { s, r } = lastAdvice;
      return shareOrCopy({ title: "Mon conseil PC Déclic", text: `Budget ${euro(s.budget)} pour ${usageText[s.usage]}${s.res !== "?" && s.usage !== "bureau" ? " en " + s.res : ""} : PC Déclic conseille la config ${r.pick.name} (≈ ${euro(r.pick.price)}).`, url: siteUrl("/configuration/" + r.pick.slug) });
    }
    if (e.target.closest("[data-reset-check]")) { store.set("check", []); route(); return; }
    if (e.target.closest("#installBtn") && deferredInstall) {
      deferredInstall.prompt();
      await deferredInstall.userChoice;
      deferredInstall = null;
      e.target.closest("#installBtn").hidden = true;
    }
  });

  window.addEventListener("hashchange", route);
  route();

  /* ---------- Hors ligne / PWA ---------- */
  const offline = document.getElementById("offline");
  const net = () => { offline.hidden = navigator.onLine; };
  addEventListener("online", net); addEventListener("offline", net); net();
  addEventListener("beforeinstallprompt", e => {
    e.preventDefault(); deferredInstall = e;
    document.getElementById("installBtn")?.removeAttribute("hidden");
  });
  addEventListener("appinstalled", () => { deferredInstall = null; if (location.hash.startsWith("#/installer")) route(); });
  if (!native && "serviceWorker" in navigator && location.protocol.startsWith("http")) {
    // Une nouvelle version s'installe toute seule en arrière-plan : on propose de recharger.
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (hadController) toast("Nouvelle version de l'app installée.", { label: "Recharger", run: () => location.reload() });
    });
    navigator.serviceWorker.register("sw.js").then(reg => {
      // Vérifie les mises à jour quand on revient sur l'app.
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
    }).catch(() => {});
  }

  /* ---------- Application Android (Capacitor) ---------- */
  if (native) {
    const App = window.Capacitor.Plugins.App;
    // Bouton retour : revient à l'écran précédent, ou quitte depuis l'accueil.
    App?.addListener("backButton", () => {
      const h = location.hash;
      if (h && h !== "#/" && h !== "#") history.length > 1 ? history.back() : (location.hash = "#/");
      else App.exitApp();
    });
    // Les liens vers le site et Amazon s'ouvrent dans le navigateur du téléphone.
    document.addEventListener("click", e => {
      const a = e.target.closest('a[target="_blank"]');
      if (a) { e.preventDefault(); window.open(a.href, "_system"); }
    });
  }
})();
