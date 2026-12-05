(function () {
  const grid = document.getElementById("product-grid");
  if (!grid) return;
  const D = window.YA_DATA;
  const filters = document.getElementById("filters");
  const state = { kategori: "all", fiyat: "all", enerji: [], kapasite: "all", q: "", sirala: "popular" };

  function readURL() {
    const p = new URLSearchParams(location.search);
    const kat = p.get("kategori") || "all";
    state.kategori = D.categories.some(function (c) { return c.id === kat; }) ? kat : "all";
    const fiyat = p.get("fiyat") || "all";
    state.fiyat = ["all", "low", "mid", "high"].indexOf(fiyat) >= 0 ? fiyat : "all";
    state.enerji = (p.get("enerji") || "").split(",").filter(function (x) { return ["A", "B", "C", "D"].indexOf(x) >= 0; });
    state.kapasite = p.get("kapasite") || "all";
    state.q = (p.get("q") || "").trim();
    const sirala = p.get("sirala") || "popular";
    state.sirala = ["popular", "new", "price-asc", "price-desc"].indexOf(sirala) >= 0 ? sirala : "popular";
  }

  function writeURL() {
    const p = new URLSearchParams();
    if (state.kategori !== "all") p.set("kategori", state.kategori);
    if (state.fiyat !== "all") p.set("fiyat", state.fiyat);
    if (state.enerji.length) p.set("enerji", state.enerji.join(","));
    if (state.kapasite !== "all") p.set("kapasite", state.kapasite);
    if (state.q) p.set("q", state.q);
    if (state.sirala !== "popular") p.set("sirala", state.sirala);
    const qs = p.toString();
    try {
      history.replaceState(null, "", qs ? location.pathname + "?" + qs : location.pathname);
    } catch (err) { /* file:// */ }
  }

  function capacities() {
    const caps = [];
    D.products.forEach(function (p) {
      if (state.kategori !== "all" && p.category !== state.kategori) return;
      if (caps.indexOf(p.capacity) === -1) caps.push(p.capacity);
    });
    return caps;
  }

  function fillCapacity() {
    const sel = document.getElementById("f-kapasite");
    const caps = capacities();
    if (caps.indexOf(state.kapasite) === -1) state.kapasite = "all";
    sel.innerHTML = '<option value="all">Tümü</option>' + caps.map(function (c) {
      return '<option value="' + YA.esc(c) + '"' + (c === state.kapasite ? " selected" : "") + ">" + YA.esc(c) + "</option>";
    }).join("");
  }

  function buildFilters() {
    const cats = '<label><input type="radio" name="kategori" value="all"' + (state.kategori === "all" ? " checked" : "") + "> Tümü</label>" +
      D.categories.map(function (c) {
        return '<label><input type="radio" name="kategori" value="' + c.id + '"' + (state.kategori === c.id ? " checked" : "") + "> " + YA.esc(c.name) + "</label>";
      }).join("");
    const prices = [
      ["all", "Tümü"],
      ["low", "25.000 – 40.000 TL"],
      ["mid", "40.000 – 60.000 TL"],
      ["high", "60.000 TL ve üzeri"]
    ].map(function (row) {
      return '<label><input type="radio" name="fiyat" value="' + row[0] + '"' + (state.fiyat === row[0] ? " checked" : "") + "> " + row[1] + "</label>";
    }).join("");
    const energy = ["A", "B", "C", "D"].map(function (e) {
      const on = state.enerji.indexOf(e) >= 0 ? " checked" : "";
      return '<label><input type="checkbox" name="enerji" value="' + e + '"' + on + "> " + e + "</label>";
    }).join("");
    filters.innerHTML =
      '<div class="filters-head"><h2>Filtreler</h2><button type="button" class="icon-btn" id="filters-close" aria-label="Filtreyi kapat">×</button></div>' +
      '<div class="filters-scroll">' +
      '<div class="filter-block"><h3>Arama</h3><label class="sr" for="f-q">Ürün ara</label>' +
        '<input id="f-q" type="search" value="' + YA.esc(state.q) + '" placeholder="Ad veya vitrin kodu"></div>' +
      '<div class="filter-block"><h3>Kategori</h3>' + cats + "</div>" +
      '<div class="filter-block"><h3>Fiyat aralığı</h3>' + prices + "</div>" +
      '<div class="filter-block"><h3>Enerji sınıfı</h3>' + energy + "</div>" +
      '<div class="filter-block"><h3>Kapasite</h3><label class="sr" for="f-kapasite">Kapasite</label><select id="f-kapasite"></select></div>' +
      '<button type="button" class="btn btn-ghost btn-block" id="filters-reset">Filtreleri temizle</button>' +
      "</div>" +
      '<button type="button" class="btn btn-red btn-block filters-apply" id="filters-apply">Ürünleri göster</button>';
    fillCapacity();
  }

  function readForm() {
    const kat = filters.querySelector('input[name="kategori"]:checked');
    const fiyat = filters.querySelector('input[name="fiyat"]:checked');
    state.kategori = kat ? kat.value : "all";
    state.fiyat = fiyat ? fiyat.value : "all";
    state.enerji = Array.prototype.map.call(filters.querySelectorAll('input[name="enerji"]:checked'), function (el) { return el.value; });
    state.q = document.getElementById("f-q").value.trim();
    state.kapasite = document.getElementById("f-kapasite").value || "all";
  }

  function matched() {
    const q = state.q.toLocaleLowerCase("tr-TR");
    const list = D.products.filter(function (p) {
      if (state.kategori !== "all" && p.category !== state.kategori) return false;
      if (state.fiyat === "low" && p.price >= 40000) return false;
      if (state.fiyat === "mid" && (p.price < 40000 || p.price >= 60000)) return false;
      if (state.fiyat === "high" && p.price < 60000) return false;
      if (state.enerji.length && state.enerji.indexOf(p.energy) === -1) return false;
      if (state.kapasite !== "all" && p.capacity !== state.kapasite) return false;
      if (q) {
        const hay = (p.name + " " + p.model + " " + YA.catName(p.category) + " " + p.features.join(" ")).toLocaleLowerCase("tr-TR");
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    if (state.sirala === "price-asc") list.sort(function (a, b) { return a.price - b.price; });
    else if (state.sirala === "price-desc") list.sort(function (a, b) { return b.price - a.price; });
    else if (state.sirala === "new") list.sort(function (a, b) { return b.created.localeCompare(a.created); });
    else list.sort(function (a, b) { return b.score - a.score; });
    return list;
  }

  function titleFor() {
    if (state.q) return "Arama: " + state.q;
    if (state.kategori !== "all") return YA.catName(state.kategori);
    return "Ürünler";
  }

  function render() {
    const list = matched();
    const title = document.getElementById("shop-title");
    title.textContent = titleFor();
    document.title = titleFor() + " | Yıldırım Arçelik";
    document.getElementById("result-count").textContent = list.length + " ürün";
    const n = (state.kategori !== "all" ? 1 : 0) + (state.fiyat !== "all" ? 1 : 0) + (state.enerji.length ? 1 : 0) + (state.kapasite !== "all" ? 1 : 0) + (state.q ? 1 : 0);
    document.getElementById("filter-open").textContent = n ? "Filtrele (" + n + ")" : "Filtrele";
    if (!list.length) {
      grid.innerHTML = '<div class="empty"><h2>Bu filtrede ürün yok</h2><p>Aramayı genişletin veya filtreleri temizleyin.</p><button type="button" class="btn btn-black" id="clear-empty">Filtreleri temizle</button></div>';
      return;
    }
    grid.innerHTML = list.map(function (p) { return YA.card(p); }).join("");
  }

  function sync() {
    writeURL();
    render();
  }

  function reset() {
    state.kategori = "all";
    state.fiyat = "all";
    state.enerji = [];
    state.kapasite = "all";
    state.q = "";
    buildFilters();
    sync();
  }

  readURL();
  document.getElementById("sort").value = state.sirala;
  buildFilters();
  sync();

  filters.addEventListener("change", function (e) {
    const prev = state.kategori;
    readForm();
    if (state.kategori !== prev) fillCapacity();
    state.kapasite = document.getElementById("f-kapasite").value || "all";
    sync();
  });
  filters.addEventListener("input", function (e) {
    if (e.target.id !== "f-q") return;
    state.q = e.target.value.trim();
    sync();
  });
  filters.addEventListener("click", function (e) {
    if (e.target.id === "filters-reset") reset();
    if (e.target.id === "filters-apply" || e.target.id === "filters-close") setSheet(false);
  });
  document.getElementById("sort").addEventListener("change", function (e) {
    state.sirala = e.target.value;
    sync();
  });
  grid.addEventListener("click", function (e) {
    if (e.target.id === "clear-empty") reset();
  });

  const backdrop = document.getElementById("filter-backdrop");
  function setSheet(open) {
    filters.classList.toggle("is-open", open);
    backdrop.hidden = !open;
    document.getElementById("filter-open").setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("lock", open);
  }
  document.getElementById("filter-open").addEventListener("click", function () { setSheet(true); });
  backdrop.addEventListener("click", function () { setSheet(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setSheet(false);
  });
})();
