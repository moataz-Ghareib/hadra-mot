/* Wadi Hadramawt: shared behaviour for every page (needs data.js first).
   Each page sets <body data-page="home|menu|signature|feasts|story|visit">. */
(() => {
  const page = document.body.dataset.page || "home";
  let lang = (() => { try { return localStorage.getItem("wh-lang") || "ar"; } catch { return "ar"; } })();
  const t = (k) => T[lang][k] ?? k;
  const nm = (m) => (lang === "ar" ? m.ar : m.en);
  const sub = (m) => (lang === "ar" ? m.en : m.ar);
  const rm = (n) => "RM " + (Number.isInteger(n) ? n : n.toFixed(2));
  const img = (s) => `assets/dishes/${s}.webp`;
  const wa = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const catName = (c) => (lang === "ar" ? c.ar : c.en);
  const ICON = {
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    dish: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 15h18M5 15a7 7 0 0 1 14 0M12 8V6M2 18h20"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15Z"/><path d="M5 19 13 11"/></svg>',
    can: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8l1 3v12l-1 2H8l-1-2V7l1-3Z"/><path d="M7 9h10M7 16h10"/></svg>',
    drink: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12l-2 18H8L6 3Z"/><path d="M7 9h10"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.1-4.7-4-4.8-4.2-.1-.2-1.2-1.6-1.2-3s.8-2.1 1-2.4c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.2.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l2 .9c.3.1.5.2.5.3.1.2.1.7-.1 1.3Z"/></svg>',
    arrow: '<svg class="flip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg>',
  };
  const thumb = (m) => (m.img ? `<img src="${img(m.img)}" alt="" loading="lazy" />` : ["juices", "soft", "hotdrinks"].includes(m.cat) ? ICON.drink : ICON.dish);

  /* ---------- cart (kept across pages) ---------- */
  let cart = (() => { try { return JSON.parse(localStorage.getItem("wh-cart")) || []; } catch { return []; } })();
  cart = cart.filter((l) => MENU.some((m) => m.id === l.id));
  let orderType = "delivery";
  const save = () => { try { localStorage.setItem("wh-cart", JSON.stringify(cart)); } catch {} };
  const keyOf = (id, s) => id + (s == null ? "" : ":" + s);
  const lineItem = (l) => MENU.find((m) => m.id === l.id);
  const linePrice = (l) => { const m = lineItem(l); return m.sizes ? m.sizes[l.size][2] : m.price; };
  const lineName = (l) => { const m = lineItem(l); return nm(m) + (m.sizes ? ` (${lang === "ar" ? m.sizes[l.size][0] : m.sizes[l.size][1]})` : ""); };
  const total = () => cart.reduce((s, l) => s + linePrice(l) * l.qty, 0);
  const count = () => cart.reduce((s, l) => s + l.qty, 0);
  function addToCart(m, sizeIndex) {
    const s = m.sizes ? sizeIndex ?? 0 : null;
    const key = keyOf(m.id, s);
    const found = cart.find((l) => l.key === key);
    if (found) found.qty++;
    else cart.push({ key, id: m.id, size: s, qty: 1 });
    save(); renderCart(); toast(t("addedToast"));
  }
  function renderCart() {
    const n = count();
    $("#count").textContent = n; $("#count").classList.toggle("on", n > 0);
    $("#barCount").textContent = n; $("#barTotal").textContent = rm(total());
    $("#cartBar").classList.toggle("on", n > 0);
    const body = $("#cartBody"), foot = $("#cartFoot");
    if (!cart.length) {
      body.innerHTML = `<div class="dr-empty">${ICON.dish}<p>${t("emptyCart")}</p><a href="menu.html" class="btn btn-line" style="margin-top:16px">${t("browse")}</a></div>`;
      foot.innerHTML = ""; return;
    }
    body.innerHTML = cart.map((l) => { const m = lineItem(l); return `
      <div class="line">${m.img ? `<img src="${img(m.img)}" alt="" />` : `<span class="ph0">${ICON.dish}</span>`}
        <div class="tx"><b>${lineName(l)}</b><small>${rm(linePrice(l))}</small></div>
        <div class="qty"><button type="button" data-dec="${l.key}" aria-label="−">−</button><span>${l.qty}</span><button type="button" data-inc="${l.key}" aria-label="+">+</button></div>
      </div>`; }).join("") + `
      <div class="fld"><label>${t("type")}</label><div class="seg">
        ${["delivery", "pickup", "dinein"].map((k) => `<button type="button" data-type="${k}" aria-pressed="${orderType === k}">${t(k)}</button>`).join("")}</div></div>
      <div class="fld"><label for="cName">${t("yourName")}</label><input id="cName" autocomplete="name" /></div>
      <div class="fld"><label for="cWhere">${orderType === "delivery" ? t("address") : orderType === "dinein" ? t("table") : t("pickupTime")}</label><input id="cWhere" /></div>
      <div class="fld"><label for="cNote">${t("notes")}</label><textarea id="cNote" rows="2" placeholder="${t("notesPh")}"></textarea></div>`;
    foot.innerHTML = `<div class="sum"><span>${t("subtotal")}</span><b>${rm(total())}</b></div><p class="sum-note">${t("taxNote")}</p>
      <button class="btn btn-wa" id="send" type="button">${ICON.wa}${t("send")}</button>`;
    let keep = {};
    try { keep = JSON.parse(sessionStorage.getItem("wh-form") || "{}"); } catch {}
    ["cName", "cWhere", "cNote"].forEach((id) => { const el = $("#" + id); el.value = keep[id] || ""; el.addEventListener("input", () => { keep[id] = el.value; try { sessionStorage.setItem("wh-form", JSON.stringify(keep)); } catch {} }); });
  }
  const openCart = () => { $("#drawer").classList.add("on"); $("#scrim").classList.add("on"); document.body.style.overflow = "hidden"; $("#closeCart").focus(); };
  const closeCart = () => { $("#drawer").classList.remove("on"); $("#scrim").classList.remove("on"); document.body.style.overflow = ""; };
  let toastTimer;
  function toast(text, warn) { const el = $("#toast"); el.textContent = text; el.style.background = warn ? "#b8402f" : "#2f9e5b"; el.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("on"), 1800); }
  const addButton = (m) => `<button class="add-btn" type="button" data-add="${m.id}">${ICON.plus}<span>${t("add")}</span></button>`;

  /* ---------- shared chrome ---------- */
  function renderChrome() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
    $$("[data-ph]").forEach((el) => { el.placeholder = t(el.dataset.ph); });
    $("#lang").textContent = t("lang");
    $$("[data-wa]").forEach((a) => { a.href = wa(t(a.dataset.wa) + " "); });
    $$("[data-map]").forEach((a) => { a.href = PLACE.maps; });
    // footer: menu sections, contact, year
    const fc = $("#footCats");
    if (fc) fc.innerHTML = CATS.slice(0, 6).map((c) => `<li><a href="menu.html?cat=${c.id}">${catName(c)}</a></li>`).join("");
    const fa = $("#footAddr"); if (fa) fa.textContent = PLACE[lang].address;
    const fh = $("#footHours"); if (fh) fh.textContent = PLACE[lang].hours || t("hoursAsk");
    const fp = $("#footPhone"); if (fp) { fp.textContent = PLACE.phone || "WhatsApp"; fp.href = PLACE.phone ? `tel:${PLACE.phone.replace(/[^\d+]/g, "")}` : wa(t("waHi") + " "); }
    const so = $("#social");
    if (so) {
      const links = [["instagram", "Instagram", '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>'],
        ["facebook", "Facebook", '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8a0 0 0 0 1 0 0Z"/>'],
        ["tiktok", "TikTok", '<path d="M15 3c.4 2.6 2 4.2 4.5 4.5V11c-1.7 0-3.2-.5-4.5-1.4V15a6 6 0 1 1-6-6v3.5a2.5 2.5 0 1 0 2.5 2.5V3H15Z"/>']]
        .filter(([k]) => PLACE.social[k]);
      so.innerHTML = links.map(([k, label, path]) => `<a class="icon-btn" href="${PLACE.social[k]}" target="_blank" rel="noopener" aria-label="${label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg></a>`).join("")
        + `<a class="icon-btn" data-wa="waHi" href="${wa(t("waHi") + " ")}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON.wa}</a>`;
    }
    const y = $("#year"); if (y) y.textContent = "2026";
  }

  /* ---------- pages ---------- */
  function sigCards(list) {
    return list.map(([en, dAr, dEn], i) => { const m = MENU.find((x) => x.en === en); return `
      <article class="card rv" style="transition-delay:${(i % 4) * 70}ms"><div class="ph">${i < 2 ? `<span class="tag">${lang === "ar" ? "الأكثر طلبًا" : "Best seller"}</span>` : ""}<img src="${img(m.img)}" alt="${nm(m)}" loading="lazy" /></div>
        <div class="bd"><b>${nm(m)}</b><small>${sub(m)}</small><p>${lang === "ar" ? dAr : dEn}</p><div class="ft"><span class="price">${rm(m.price)}</span>${addButton(m)}</div></div></article>`; }).join("");
  }
  function feastRows() {
    return FEASTS.map((en) => { const m = MENU.find((x) => x.en === en); return `<li><span><b>${nm(m)}</b><small>${sub(m)}</small></span><span class="price">${rm(m.price)}</span></li>`; }).join("");
  }
  const PAGES = {
    home() {
      const h = MENU.find((x) => x.en === "Lamb Haneeth");
      $("#heroCard").innerHTML = `<img src="${img("lamb-haneeth")}" alt="" /><span><small>${t("house")}</small><b>${nm(h)}</b><em>${rm(h.price)}</em></span><button class="add" type="button" data-add="${h.id}" aria-label="${t("add")}">${ICON.plus}</button>`;
      const words = SIGNATURE.map(([en]) => nm(MENU.find((x) => x.en === en))).concat(lang === "ar" ? ["ملوح حار", "شاي عدني", "مضغوط"] : ["Hot mulawwah", "Adani tea", "Madghout"]);
      const once = words.map((w) => `<span>${w}</span>`).join("");
      $("#band").innerHTML = once + once + once + once;
      $("#cats").innerHTML = CATS.map((c) => `<a class="cat rv" href="menu.html?cat=${c.id}"><span class="ph">${c.img ? `<img src="${img(c.img)}" alt="" loading="lazy" />` : ICON[c.icon]}</span><b>${catName(c)}</b><small>${MENU.filter((m) => m.cat === c.id).length} ${t("items")}</small></a>`).join("");
      $("#sig").innerHTML = sigCards(SIGNATURE.slice(0, 4));
      $("#feastList").innerHTML = feastRows();
      renderKitchen(); renderShow(); renderSweets();
      makeMap("miniMap", true);
    },
    menu() { renderMenu(); },
    signature() { $("#sig").innerHTML = sigCards(SIGNATURE); },
    feasts() {
      $("#feastList").innerHTML = feastRows();
      const sel = $("#bType");
      const keepType = sel.value;
      sel.innerHTML = FEASTS.map((en) => { const m = MENU.find((x) => x.en === en); return `<option value="${m.id}">${nm(m)} · ${rm(m.price)}</option>`; }).join("");
      if (keepType) sel.value = keepType;
    },
    story() {
      const shots = MENU.filter((m) => m.img && !["juices", "soft"].includes(m.cat)).slice(0, 12);
      $("#gallery").innerHTML = shots.map((m, i) => `<figure class="shot rv" style="transition-delay:${(i % 4) * 60}ms"><span><img src="${img(m.img)}" alt="${nm(m)}" loading="lazy" /></span><figcaption>${nm(m)}</figcaption></figure>`).join("");
    },
    visit() {
      $("#vAddr").textContent = PLACE[lang].address;
      $("#vHours").textContent = PLACE[lang].hours || t("hoursAsk");
      $("#vPhone").textContent = PLACE.phone || "WhatsApp";
      initMap();
    },
  };


  /* ---------- home: the Yemeni kitchen, grill & sea, sweet endings ---------- */
  let dishIndex = 0, dishTouched = false, dishHover = false, dishVisible = false, dishTimer = 0;
  // the stage turns by itself while on screen, until the visitor picks a dish
  function queueDish() {
    clearTimeout(dishTimer);
    const k = $(".kitchen"); if (!k) return;
    const run = !dishTouched && !dishHover && dishVisible && !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    k.classList.toggle("auto", run);
    if (run) dishTimer = setTimeout(() => { showDish((dishIndex + 1) % KITCHEN.length); queueDish(); }, 7000);
  }
  const kName = (k) => (lang === "ar" ? k.tAr : k.tEn);
  function renderKitchen() {
    const picks = $("#dishPicks"); if (!picks) return;
    picks.innerHTML = KITCHEN.map((k, i) => `<button type="button" class="dish-pick" role="tab" aria-selected="${i === dishIndex}" data-dish="${i}"><span class="dp-img"><img src="${img(k.img)}" alt="" loading="lazy" /></span><span class="dp-name">${kName(k)}</span></button>`).join("");
    showDish(dishIndex, false);
    queueDish();
  }
  function showDish(i, animate = true) {
    dishIndex = i;
    const k = KITCHEN[i], m = MENU.find((x) => x.en === k.en), stage = $("#dishStage");
    $$(".dish-pick").forEach((b, j) => b.setAttribute("aria-selected", j === i));
    stage.innerHTML = `<div class="ds-art"><span class="ds-ring"></span><img src="${img(k.img)}" alt="${kName(k)}" /></div>
      <div class="ds-text"><span class="ds-n" dir="ltr">0${i + 1} / 0${KITCHEN.length}</span><h3>${kName(k)}</h3><p>${lang === "ar" ? k.dAr : k.dEn}</p>
      <div class="ft"><span class="ds-price"><small>${nm(m)}</small><span class="price">${rm(m.price)}</span></span>${addButton(m)}</div></div>`;
    if (animate) { stage.classList.remove("swap"); void stage.offsetWidth; stage.classList.add("swap"); }
  }
  function renderShow() {
    const el = $("#show"); if (!el) return;
    el.innerHTML = SHOWCASE.map((c) => { const m = MENU.find((x) => x.en === c.en); return `
      <article class="show-card"><div class="sc-art"><img src="${img(c.img)}" alt="${nm(m)}" loading="lazy" /></div>
        <div class="sc-body"><span class="kicker">${lang === "ar" ? c.kAr : c.kEn}</span><h3>${nm(m)}</h3><p>${lang === "ar" ? c.dAr : c.dEn}</p>
          <div class="ft"><span class="price">${rm(m.price)}</span>${addButton(m)}</div>
          <ul class="sc-more">${c.more.map((en) => { const x = MENU.find((y) => y.en === en); return `<li><span>${nm(x)}</span><i></i><b>${rm(x.price)}</b><button type="button" class="mini-add" data-add="${x.id}" aria-label="${t("add")}: ${nm(x)}">${ICON.plus}</button></li>`; }).join("")}</ul>
        </div></article>`; }).join("");
  }
  function renderSweets() {
    const el = $("#sweets"); if (!el) return;
    el.innerHTML = SWEETS.map((en) => { const m = MENU.find((x) => x.en === en); return `
      <article class="sweet"><span class="sw-art"><img src="${img(m.img)}" alt="${nm(m)}" loading="lazy" /></span><b>${nm(m)}</b><small>${sub(m)}</small>
        <div class="ft"><span class="price">${m.sizes ? rm(m.sizes[0][2]) : rm(m.price)}</span>${addButton(m)}</div></article>`; }).join("");
  }
  const kit = document.querySelector(".kitchen");
  if (kit) {
    new IntersectionObserver(([en]) => { dishVisible = en.isIntersecting; queueDish(); }, { threshold: 0.35 }).observe(kit);
    kit.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { dishHover = true; queueDish(); } });
    kit.addEventListener("pointerleave", () => { dishHover = false; queueDish(); });
    document.addEventListener("visibilitychange", queueDish);
    // arrow keys move between the dishes, like tabs
    $("#dishPicks").addEventListener("keydown", (e) => {
      const keys = { ArrowDown: 1, ArrowUp: -1, ArrowLeft: lang === "ar" ? 1 : -1, ArrowRight: lang === "ar" ? -1 : 1 };
      if (!(e.key in keys)) return;
      e.preventDefault(); dishTouched = true;
      const i = (dishIndex + keys[e.key] + KITCHEN.length) % KITCHEN.length;
      showDish(i); queueDish(); $$(".dish-pick")[i].focus();
    });
  }

  /* ---------- menu page ---------- */
  const params = new URLSearchParams(location.search);
  let activeCat = CATS.some((c) => c.id === params.get("cat")) ? params.get("cat") : "all";
  const pickedSize = {};
  function renderMenu() {
    const tabs = [{ id: "all", ar: t("all"), en: t("all") }, ...CATS];
    $("#tabs").innerHTML = tabs.map((c) => `<button class="tab" role="tab" type="button" data-tab="${c.id}" aria-selected="${activeCat === c.id}">${catName(c)}</button>`).join("");
    $("#groups").innerHTML = CATS.map((c) => { const list = MENU.filter((m) => m.cat === c.id); return `
      <div class="group" data-group="${c.id}" id="cat-${c.id}">
        <div class="group-head">${c.img ? `<img src="${img(c.img)}" alt="" loading="lazy" />` : ""}<h2>${catName(c)}<small>${lang === "ar" ? c.en : c.ar}</small></h2></div>
        <div class="items">${list.map((m) => { const s = pickedSize[m.id] ?? 0; return `
          <div class="item" data-item="${m.id}" data-s="${(m.ar + " " + m.en).toLowerCase()}">
            <span class="th">${thumb(m)}</span>
            <div class="tx"><b>${nm(m)}</b><small>${sub(m)}</small>
              ${m.sizes ? `<div class="sizes">${m.sizes.map((z, i) => `<button type="button" class="size" data-size="${m.id}:${i}" aria-pressed="${i === s}">${lang === "ar" ? z[0] : z[1]} · ${z[2]}</button>`).join("")}</div>` : ""}
              <div class="row"><span class="price">${m.sizes ? rm(m.sizes[s][2]) : rm(m.price)}</span>${addButton(m)}</div></div>
          </div>`; }).join("")}</div>
      </div>`; }).join("");
    const q = params.get("q");
    if (q && !$("#menuQ").value) $$(".q").forEach((i) => { i.value = q; });
    filterMenu();
    const active = $(`[data-tab="${activeCat}"]`); active?.scrollIntoView({ inline: "center", block: "nearest" });
  }
  function filterMenu() {
    if (!$("#groups")) return;
    const q = ($("#menuQ").value || "").trim().toLowerCase();
    let shown = 0;
    $$("[data-group]").forEach((g) => {
      const okCat = activeCat === "all" || g.dataset.group === activeCat;
      let any = 0;
      $$("[data-item]", g).forEach((it) => { const ok = okCat && (!q || it.dataset.s.includes(q)); it.classList.toggle("hide", !ok); if (ok) any++; });
      g.classList.toggle("hide", !any); shown += any;
    });
    $("#empty").classList.toggle("hide", shown > 0);
  }

  /* ---------- real maps (Esri dark grey, no key needed) with a glowing pin ---------- */
  const maps = {};
  function makeMap(id, interactive) {
    const box = document.getElementById(id);
    if (!box || !window.L) return; // offline or Leaflet blocked: the styled fallback stays
    maps[id]?.remove();
    box.innerHTML = "";
    box.classList.add("live");
    const touch = L.Browser.mobile;
    const map = L.map(box, {
      center: [PLACE.lat, PLACE.lng], zoom: PLACE.zoom, zoomControl: interactive, attributionControl: true,
      scrollWheelZoom: false, dragging: interactive && !touch, touchZoom: interactive, doubleClickZoom: interactive, boxZoom: false, keyboard: interactive,
    });
    const esri = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/";
    L.tileLayer(esri + "World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
      maxNativeZoom: 16, maxZoom: 18,
      attribution: 'Tiles &copy; <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a> &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors',
    }).addTo(map);
    L.tileLayer(esri + "World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}", { maxNativeZoom: 16, maxZoom: 18, pane: "overlayPane" }).addTo(map);
    const pin = L.divIcon({ className: "", html: '<span class="glow-pin"><i></i></span>', iconSize: [28, 28], iconAnchor: [14, 14] });
    L.marker([PLACE.lat, PLACE.lng], { icon: pin, keyboard: false, interactive: false })
      .addTo(map)
      .bindTooltip(`<b>${t("name")}</b><span>${t("here")}</span>`, { permanent: true, direction: "top", offset: [0, -18], className: "wh-tip" });
    if (interactive) box.addEventListener("click", () => map.scrollWheelZoom.enable(), { once: true });
    maps[id] = map;
  }
  function initMap() { makeMap("map", true); }

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) { const m = MENU.find((x) => x.id === add.dataset.add); addToCart(m, pickedSize[m.id]); add.classList.add("done"); setTimeout(() => add.classList.remove("done"), 900); }
    const pick = e.target.closest("[data-dish]");
    if (pick) { dishTouched = true; showDish(Number(pick.dataset.dish)); queueDish(); }
    const size = e.target.closest("[data-size]");
    if (size) {
      const [id, i] = size.dataset.size.split(":"); pickedSize[id] = Number(i); const m = MENU.find((x) => x.id === id);
      const card = size.closest(".item"); $$(".size", card).forEach((b, k) => b.setAttribute("aria-pressed", k === Number(i))); $(".price", card).textContent = rm(m.sizes[i][2]);
    }
    const tab = e.target.closest("[data-tab]");
    if (tab) { activeCat = tab.dataset.tab; $$("[data-tab]").forEach((b) => b.setAttribute("aria-selected", b === tab)); filterMenu(); tab.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }
    const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]"), type = e.target.closest("[data-type]");
    if (inc) { cart.find((l) => l.key === inc.dataset.inc).qty++; save(); renderCart(); }
    if (dec) { const l = cart.find((x) => x.key === dec.dataset.dec); l.qty--; if (l.qty <= 0) cart = cart.filter((x) => x !== l); save(); renderCart(); }
    if (type) { orderType = type.dataset.type; renderCart(); }
    if (e.target.closest("#send")) {
      const name = $("#cName").value.trim();
      if (!name) { $("#cName").focus(); toast(t("nameErr"), true); return; }
      const where = $("#cWhere").value.trim(), note = $("#cNote").value.trim();
      const label = orderType === "delivery" ? t("address") : orderType === "dinein" ? t("table") : t("pickupTime");
      const msg = [t("msgHi"), "", ...cart.map((l) => `• ${l.qty} × ${lineName(l)} = ${rm(linePrice(l) * l.qty)}`), "",
        `${t("msgTotal")}: ${rm(total())}`, `${t("msgName")}: ${name}`, `${t("msgType")}: ${t(orderType)}`, where ? `${label}: ${where}` : "", note ? `${t("msgNote")}: ${note}` : ""].filter(Boolean).join("\n");
      window.open(wa(msg), "_blank", "noopener");
    }
    if (e.target.closest("#backTop")) { e.preventDefault(); scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  });
  $("#openCart").onclick = openCart; $("#cartBar").onclick = openCart; $("#closeCart").onclick = closeCart; $("#scrim").onclick = closeCart;
  addEventListener("keydown", (e) => { if (e.key === "Escape") { closeCart(); toggleNav(false); } });

  // the booking request on the feasts page
  $("#bookForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const name = f.bName.value.trim();
    if (!name) { f.bName.focus(); toast(t("nameErr"), true); return; }
    const feast = MENU.find((m) => m.id === f.bType.value);
    const msg = [t("feastMsg"), "", `${t("fType")}: ${nm(feast)} (${rm(feast.price)})`, f.bDate.value ? `${t("fDate")}: ${f.bDate.value}` : "", f.bGuests.value ? `${t("fGuests")}: ${f.bGuests.value}` : "", `${t("msgName")}: ${name}`, f.bNote.value.trim() ? `${t("msgNote")}: ${f.bNote.value.trim()}` : ""].filter(Boolean).join("\n");
    window.open(wa(msg), "_blank", "noopener");
  });

  // search: live on the menu page, from any other page it opens the menu with the words
  $$(".q").forEach((input) => {
    input.addEventListener("input", () => {
      $$(".q").forEach((o) => { if (o !== input) o.value = input.value; });
      if (page === "menu") {
        if (input.value && activeCat !== "all") { activeCat = "all"; $$("[data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === "all")); }
        filterMenu();
      }
    });
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      if (page !== "menu") location.href = "menu.html?q=" + encodeURIComponent(input.value.trim());
      else { toggleNav(false); $("#groups").scrollIntoView({ behavior: "smooth" }); }
    });
  });
  $("#lang").onclick = () => { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem("wh-lang", lang); } catch {} render(); };

  /* ---------- header, mobile menu, reveal ---------- */
  const hdr = $("header.site");
  const onScroll = () => hdr.classList.toggle("solid", scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function toggleNav(force) { const open = force ?? !$("#mnav").classList.contains("open"); $("#mnav").classList.toggle("open", open); $("#burger").setAttribute("aria-expanded", open); document.body.style.overflow = open ? "hidden" : ""; }
  $("#burger").onclick = () => toggleNav();
  /* ---------- motion: reveals, words, tilt, magnet, depth, counters, progress ---------- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  // what enters how; siblings of one kind enter one after another (--i)
  const REVEALS = [
    [".cat", "zoom"], [".card", "tilt"], [".item", "up"], [".shot", "zoom"], [".step", "tilt"], [".info .box", "up"],
    [".stat", "zoom"], [".feast li", "start"], [".story-art", "zoom"], [".mini-map", "clip"], [".mapbox", "clip"],
    [".form-card", "tilt"], [".foot-cta", "up"], [".foot-brand", "up"], [".foot-col", "up"], [".dish-pick", "start"],
    [".show-card", "tilt"], [".sweet", "zoom"], [".order-step", "up"], [".award-years span", "zoom"], [".feast", "clip"],
  ];
  const WORDS = "h2.title, .ptop h1, .foot-cta h2, .dish-stage h3";
  function splitWords(el) {
    const text = el.textContent.trim();
    if (!text || el.dataset.split === text) return;
    el.dataset.split = text;
    el.classList.add("words");
    el.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w"><span style="--wi:${i}">${w}</span></span>`).join(" ");
  }
  let io;
  function initMotion() {
    for (const [sel, type] of REVEALS) {
      $$(sel).forEach((el) => {
        if (!el.dataset.rv) el.dataset.rv = type;
        const kin = [...(el.parentElement?.children || [])].filter((c) => c.matches(sel));
        el.style.setProperty("--i", Math.min(kin.indexOf(el), 7));
      });
    }
    $$(".card, .cat, .shot, .show-card").forEach((el) => { el.dataset.tilt = ""; });
    $$(WORDS).forEach(splitWords);
    io?.disconnect();
    io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("in"); io.unobserve(en.target);
      en.target.querySelectorAll?.(".count:not(.counted)").forEach(countUp);
      if (en.target.matches?.(".count:not(.counted)")) countUp(en.target);
    }), { rootMargin: "0px 0px -8% 0px" });
    const start = () => $$(".rv:not(.in), [data-rv]:not(.in), .words:not(.in), .count:not(.counted)").forEach((el) => io.observe(el));
    if (document.documentElement.classList.contains("loading")) addEventListener("wh:loaded", start, { once: true });
    else start();
  }
  function countUp(el) {
    el.classList.add("counted");
    const target = Number(el.dataset.to), from = Number(el.dataset.from || 0), suffix = el.dataset.suffix || "";
    if (reduce) { el.textContent = target + suffix; return; }
    const start = performance.now(), dur = 1600;
    const tick = (now) => {
      const k = Math.min(1, (now - start) / dur), eased = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(from + (target - from) * eased) + suffix;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  // scroll progress
  const bar = document.createElement("div"); bar.className = "progress"; bar.setAttribute("aria-hidden", "true"); document.body.prepend(bar);
  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; ticking = false;
    });
  }, { passive: true });
  if (!reduce && finePointer) {
    // cards lean toward the pointer, with a glow where it is
    let raf = 0, last = null;
    document.addEventListener("pointermove", (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = e.target.closest?.("[data-tilt]");
        if (last && last !== el) last.classList.remove("tilting");
        last = el;
        if (el) {
          const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          el.style.setProperty("--rx", ((0.5 - y) * 9).toFixed(2) + "deg");
          el.style.setProperty("--ry", ((x - 0.5) * 11).toFixed(2) + "deg");
          el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
          el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
          el.classList.add("tilting");
        }
        // gold buttons are pulled toward the pointer
        const mag = e.target.closest?.(".hero .btn, .foot-cta .btn, .ptop .btn");
        $$(".magnet").forEach((b) => { if (b !== mag) { b.style.translate = ""; b.classList.remove("magnet"); } });
        if (mag) { const r = mag.getBoundingClientRect(); mag.classList.add("magnet"); mag.style.translate = `${((e.clientX - r.left - r.width / 2) / 6).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) / 5).toFixed(1)}px`; }
        // the hero plate, glow, seal and card move at different depths
        const stage = $(".stage"), hero = $(".hero");
        if (stage && hero) {
          const r = hero.getBoundingClientRect();
          if (e.clientY >= r.top && e.clientY <= r.bottom) {
            stage.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
            stage.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
          }
        }
      });
    });
    document.addEventListener("pointerleave", () => { last?.classList.remove("tilting"); });
  }

  function render() { renderChrome(); PAGES[page]?.(); renderCart(); initMotion(); }
  render();
  const loader = $("#loader");
  if (loader && !document.documentElement.classList.contains("loading")) loader.remove();
  else if (loader) {
    const done = () => {
      if (loader.classList.contains("out")) return;
      loader.classList.add("out");
      document.documentElement.classList.remove("loading");
      dispatchEvent(new Event("wh:loaded"));
      try { sessionStorage.setItem("wh-loaded", "1"); } catch {}
      setTimeout(() => loader.remove(), 1100);
    };
    const min = reduce ? 200 : 1700;
    const t0 = performance.now();
    const ready = () => setTimeout(done, Math.max(0, min - (performance.now() - t0)));
    if (document.readyState === "complete") ready(); else addEventListener("load", ready, { once: true });
    setTimeout(done, 2600);
  }
})();
