(async function () {
    const D = window.YA_DATA;
    const KEY = "ya-cart";

    // Ürünleri PostgreSQL API üzerinden yükle
    D.products = [];

    const ready = fetch("http://localhost:3000/api/products")
        .then(function(response) {
            if (!response.ok) {
                throw new Error("Ürün API hatası: " + response.status);
            }
            return response.json();
        })
        .then(function(result) {
            if (result.status !== "success") {
                throw new Error("Ürün verisi alınamadı.");
            }

            if (!Array.isArray(result.data)) {
                throw new Error("Ürün listesi geçerli formatta değil.");
            }

            D.products = result.data.map(function(p) {
                return {
                    id: p.id,
                    model: p.model,
                    name: p.name,
                    category: p.category_id,
                    price: Number(p.price || 0),
                    oldPrice: p.old_price == null ? null : Number(p.old_price),
                    energy: p.energy,
                    capacity: p.capacity,
                    wifi: p.wifi,
                    score: p.score || 0,
                    created: p.created_at || "",
                    popular: p.popular,
                    isNew: p.is_new,
                    image: p.image,
                    summary: p.summary,
                    features: p.features || [],
                    specs: p.specs || [],
                    productCode: p.product_code,
                    officialUrl: p.official_url,
                    isOfficial: p.is_official,
                    stockQuantity: p.stock_quantity || 0,
                    includes: []
                };
            });

            console.log("API ürünleri yüklendi:", D.products.length);
            return D.products;
        })
        .catch(function(error) {
            console.error("Ürün yükleme hatası:", error);
            D.products = [];
            throw error;
        });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function money(n) {
    return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(n) + " TL";
  }

  function discount(p) {
    if (!p.oldPrice || p.oldPrice <= p.price) return 0;
    return Math.round((1 - p.price / p.oldPrice) * 100);
  }

  function product(id) {
    return D.products.find(function (p) { return p.id === id; }) || null;
  }

  function catName(id) {
    const c = D.categories.find(function (x) { return x.id === id; });
    return c ? c.name : "";
  }

  function wa(text) {
    return "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(text || D.waGreeting);
  }

  function readCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (x) { return x && x.id && x.qty > 0; });
    } catch (err) {
      return [];
    }
  }

  function writeCart(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (err) { /* gizli pencere */ }
    window.dispatchEvent(new CustomEvent("ya-cart"));
  }

  function add(id, qty) {
    qty = Math.max(1, Math.min(9, qty | 0 || 1));
    const items = readCart();
    const row = items.find(function (x) { return x.id === id; });
    if (row) row.qty = Math.min(9, row.qty + qty);
    else items.push({ id: id, qty: qty });
    writeCart(items);
  }

  function setQty(id, qty) {
    let items = readCart();
    if (qty <= 0) items = items.filter(function (x) { return x.id !== id; });
    else {
      const row = items.find(function (x) { return x.id === id; });
      if (row) row.qty = Math.min(9, qty);
    }
    writeCart(items);
  }

  function clearCart() {
    writeCart([]);
  }

  function lines() {
    return readCart().map(function (x) {
      const p = product(x.id);
      if (!p) return null;
      return { id: x.id, qty: x.qty, product: p, line: p.price * x.qty };
    }).filter(Boolean);
  }

  function total() {
    return lines().reduce(function (s, x) { return s + x.line; }, 0);
  }

  function count() {
    return readCart().reduce(function (s, x) { return s + x.qty; }, 0);
  }

  function meta(p) {
    if (p.category === "paket") {
      const n = (p.includes && p.includes.length) || 0;
      return "Paket kampanya · " + n + " ürün";
    }
    const bits = [];
    if (p.energy) bits.push(p.energy + " enerji");
    if (p.capacity) bits.push(p.capacity);
    if (p.wifi) bits.push("Wi-Fi");
    return bits.join(" · ");
  }

  function svg(inner) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  }

  const ICONS = {
    camasir: svg('<rect x="3.5" y="3" width="17" height="18" rx="2"/><circle cx="12" cy="13" r="4.2"/><path d="M8 6.5h.01M11 6.5h2"/>'),
    kurutma: svg('<rect x="3.5" y="3" width="17" height="18" rx="2"/><circle cx="12" cy="13" r="4.2"/><path d="M10 12.2c.8.8 1.4.8 2.2 0s1.4-.8 2.2 0"/>'),
    buzdolabi: svg('<rect x="7" y="2.5" width="10" height="19" rx="1.4"/><path d="M7 11.5h10M16 6.5v2M16 14.5v3"/>'),
    bulasik: svg('<rect x="4" y="3.5" width="16" height="17" rx="1.6"/><path d="M7 8h10M8 18h8"/>'),
    klima: svg('<rect x="2.5" y="6" width="19" height="8" rx="2"/><path d="M7 17.5c1-1.2 2-1.2 3 0M14 17.5c1-1.2 2-1.2 3 0"/>'),
    ankastre: svg('<rect x="4" y="3" width="16" height="18" rx="1.5"/><rect x="7" y="6.5" width="10" height="8" rx="1"/><path d="M8 17.5h8"/>'),
    kucuk: svg('<path d="M9 20.5l4-16"/><path d="M8 20.5h6"/><circle cx="13.5" cy="5.2" r="1.3"/>'),
    paket: svg('<rect x="3" y="8" width="8" height="11" rx="1.2"/><rect x="13" y="4" width="8" height="11" rx="1.2"/>'),
    cart: svg('<path d="M5 6h15l-1.4 8.2a2 2 0 0 1-2 1.6H9.2a2 2 0 0 1-2-1.5L5 6z"/><path d="M5 6 4.2 3.5H2.5"/><circle cx="9" cy="19.2" r="1.2"/><circle cx="17" cy="19.2" r="1.2"/>'),
    search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M16 16.5 20.5 21"/>'),
    pin: svg('<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.2"/>'),
    shield: svg('<path d="M12 3.5 19 6v6.2c0 4.2-2.9 6.8-7 8.3-4.1-1.5-7-4.1-7-8.3V6l7-2.5z"/><path d="M8.8 12.1l2.2 2.2 4.2-4.4"/>'),
    star: svg('<path d="M12 3.8 14.2 9l5.5.5-4.2 3.6 1.3 5.3L12 15.8 7.2 18.4 8.5 13 4.3 9.5 9.8 9 12 3.8z"/>'),
    phone: svg('<path d="M8 3.8h2.2l1.2 3-1.6 1a12 12 0 0 0 5.4 5.4l1-1.6 3 1.2V19a1.6 1.6 0 0 1-1.7 1.6A14.6 14.6 0 0 1 3.8 6.5 1.6 1.6 0 0 1 5.4 4.8"/>'),
    ig: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="3.4"/><circle cx="17.2" cy="6.8" r=".8" fill="currentColor" stroke="none"/>')
  };

  const WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 4C7.61 4 4 7.55 4 11.92c0 1.4.37 2.76 1.08 3.96L4 20l4.25-1.11a8.1 8.1 0 0 0 3.79.93h.01c4.43 0 8.04-3.55 8.04-7.92C20.09 7.55 16.47 4 12.04 4zm4.52 11.17c-.19.53-1.1 1.01-1.53 1.07-.39.06-.89.08-1.44-.09-.33-.1-.76-.25-1.31-.48-2.3-1-3.8-3.3-3.91-3.46-.12-.16-.95-1.26-.95-2.4 0-1.15.6-1.71.81-1.94.21-.23.46-.29.61-.29h.44c.14 0 .33-.05.52.4.19.46.65 1.6.71 1.72.06.12.1.26.02.42-.08.16-.12.26-.23.4-.12.14-.25.31-.35.42-.12.12-.24.24-.1.47.14.23.62 1.02 1.33 1.65.91.81 1.68 1.07 1.92 1.19.24.12.38.1.52-.06.14-.16.6-.7.76-.94.16-.23.32-.19.54-.12.22.08 1.4.66 1.64.78.24.12.4.18.46.27.06.1.06.56-.13 1.09z"/></svg>';

  function iconSvg(cat) {
    return ICONS[cat] || ICONS.paket;
  }

  function card(p) {
    const d = discount(p);
    const flags = [];
    if (d > 0) flags.push('<span class="flag flag-red">İndirim %' + d + "</span>");
    if (p.category === "paket") flags.push('<span class="flag flag-dark">Paket</span>');
    else if (p.isNew) flags.push('<span class="flag flag-line">Yeni</span>');
    const old = d > 0 ? "<s>" + money(p.oldPrice) + "</s>" : "";
    return (
      '<article class="pcard">' +
        '<a class="pcard-hit" href="urun.html?id=' + encodeURIComponent(p.id) + '">' +
          '<div class="pcard-media"><span class="ph">' + iconSvg(p.category) + '</span><img src="' + esc(p.image) + '" alt="">' +
            '<div class="flags">' + flags.join("") + "</div></div>" +
          '<p class="pcard-cat">' + esc(catName(p.category)) + "</p>" +
          "<h3>" + esc(p.name) + "</h3>" +
          '<p class="pcard-meta">' + esc(meta(p)) + "</p>" +
          '<p class="pcard-price">' + old + "<strong>" + money(p.price) + "</strong></p>" +
        "</a>" +
        '<button type="button" class="btn btn-black btn-block" data-add="' + esc(p.id) + '">Sepete Ekle</button>' +
      "</article>"
    );
  }

  function branchCard(b) {
    const phones = b.phones.map(function (phone, i) {
      if (i === 0) return '<a href="tel:' + esc(b.tel) + '">' + esc(phone) + "</a>";
      return "<span>" + esc(phone) + "</span>";
    }).join("<br>");
    return (
      '<article class="bcard" id="' + esc(b.id) + '">' +
        '<p class="eyebrow">' + esc(b.district) + "</p>" +
        "<h3>" + esc(b.name) + "</h3>" +
        "<p>" + esc(b.address) + "</p>" +
        "<p>" + esc(b.note) + "</p>" +
        '<p class="bcard-phone">' + phones + "</p>" +
        '<div class="bcard-actions">' +
          '<a class="btn btn-red" href="tel:' + esc(b.tel) + '">Ara</a>' +
          '<a class="btn btn-ghost" href="iletisim.html#' + esc(b.id) + '">İletişim</a>' +
        "</div>" +
      "</article>"
    );
  }

    function logo() {
        return (
            '<a class="logo" href="index.html" aria-label="Yıldırım Arçelik ana sayfa">' +
            '<span class="logo-badge">' +
            '<span class="lb-top">' +
            '<img src="assets/arcelik-logo.png" alt="" onerror="this.remove()">' +
            "<span>Arçelik</span>" +
            "</span>" +
            '<span class="lb-line"></span>' +
            '<span class="lb-name">Yıldırım Arçelik</span>' +
            "</span>" +
            "</a>"
        );
    }

  let toastTimer;
  function toast(msg) {
    let el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-on"); }, 2200);
  }

  function updateBadge() {
    const n = count();
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = String(n);
      el.hidden = n === 0;
    });
  }

  function bindWa() {
    document.querySelectorAll("[data-wa]").forEach(function (a) {
      const text = a.getAttribute("data-wa-text") || D.waGreeting;
      a.href = wa(text);
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  function mount() {
    const header = document.getElementById("site-header");
    const footer = document.getElementById("site-footer");
    if (!header || header.dataset.ready === "1") {
      updateBadge();
      bindWa();
      return;
    }
    const page = document.body.dataset.page || "";
    const paket = new URLSearchParams(location.search).get("kategori") === "paket";
    function on(key) {
      if (key === "home") return page === "home";
      if (key === "shop") return (page === "shop" && !paket) || page === "product";
      if (key === "kampanya") return page === "shop" && paket;
      if (key === "about") return page === "about";
      if (key === "contact") return page === "contact";
      return false;
    }
    function link(key, href, label) {
      const current = on(key) ? ' aria-current="page" class="is-active"' : "";
      return '<a href="' + href + '"' + current + ">" + label + "</a>";
    }
    const phones = D.branches.map(function (b) {
      return '<a href="tel:' + esc(b.tel) + '">' + esc(b.name.replace(" Şube", "")) + " " + esc(b.phones[0]) + "</a>";
    }).join("");

    header.innerHTML =
      '<div class="topbar"><div class="wrap topbar-row">' +
        '<span class="topbar-brand">Arçelik yetkili satıcısı · 55 yıllık güven</span>' +
        '<span class="topbar-links">' + phones +
          '<a href="' + esc(D.instagram) + '" target="_blank" rel="noopener">Instagram</a>' +
        "</span></div></div>" +
      '<div class="header"><div class="wrap header-row">' +
        logo() +
        '<nav id="site-nav" class="nav" aria-label="Ana menü">' +
          '<button type="button" class="icon-btn nav-close" id="nav-close" aria-label="Menüyü kapat">×</button>' +
          '<form class="search search-mobile" action="urunler.html" method="get" role="search">' +
            '<label class="sr" for="q-mobile">Ürün ara</label>' +
            '<input id="q-mobile" type="search" name="q" placeholder="Ürün ara">' +
            '<button type="submit" aria-label="Ara">' + ICONS.search + "</button></form>" +
          link("home", "index.html", "Ana Sayfa") +
          link("shop", "urunler.html", "Ürünler") +
          link("kampanya", "urunler.html?kategori=paket", "Kampanyalar") +
          link("about", "hakkimizda.html", "Hakkımızda") +
          link("contact", "iletisim.html", "İletişim") +
          '<div class="nav-phones">' + phones +
            '<a class="btn btn-wa" data-wa>WhatsApp ile yaz</a></div>' +
        "</nav>" +
        '<div class="header-tools">' +
          '<form class="search search-desktop" action="urunler.html" method="get" role="search">' +
            '<label class="sr" for="q-desk">Ürün ara</label>' +
            '<input id="q-desk" type="search" name="q" placeholder="Ürün ara">' +
            '<button type="submit" aria-label="Ara">' + ICONS.search + "</button></form>" +
          '<a class="icon-btn" href="sepet.html" aria-label="Sepet">' + ICONS.cart +
            '<span class="cart-count" data-cart-count hidden>0</span></a>' +
          '<button type="button" class="icon-btn nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="Menüyü aç">' +
            '<span class="burger"></span></button>' +
        "</div></div></div>" +
      '<div id="nav-backdrop" class="backdrop" hidden></div>';

    const footPhones = D.branches.map(function (b) {
      return "<li><a href=\"tel:" + esc(b.tel) + "\">" + esc(b.name) + "<br>" + esc(b.phones.join(" / ")) + "</a></li>";
    }).join("");

    if (footer) {
      footer.innerHTML =
        '<footer class="footer"><div class="wrap footer-grid">' +
          "<div>" + logo() +
            "<p class=\"footer-lead\">Sinop Türkeli ve Ayancık’ta orijinal ürün, yetkili satıcı güvencesi ve 55 yıllık tecrübe.</p>" +
          "</div>" +
          "<div><h2>Mağaza</h2><ul>" +
            "<li><a href=\"urunler.html\">Tüm ürünler</a></li>" +
            "<li><a href=\"urunler.html?kategori=paket\">Paket kampanyalar</a></li>" +
            "<li><a href=\"sepet.html\">Sepet</a></li>" +
        "<li><a href=\"hakkimizda.html\">Hakkımızda</a></li>" +
        "<li><a href=\"kvkk.html\">KVKK Aydınlatma</a></li>" +
          "</ul></div>" +
          "<div><h2>Şubeler</h2><ul>" + footPhones + "</ul></div>" +
          "<div><h2>İletişim</h2><ul>" +
            "<li><a data-wa>WhatsApp</a></li>" +
            "<li><a href=\"" + esc(D.instagram) + "\" target=\"_blank\" rel=\"noopener\">@" + esc(D.instagramHandle) + "</a></li>" +
            "<li><a href=\"iletisim.html\">İletişim formu</a></li>" +
          "</ul></div>" +
        "</div>" +
        '<div class="wrap legal"><p>Vitrin fiyatları örnektir. Güncel kampanya, stok ve teslimat için şubelerimizi arayın. Siteden ödeme alınmaz.</p>' +
        "<p>Arçelik, Arçelik A.Ş.’nin tescilli markasıdır. Yıldırım Arçelik, yetkili satıcı olarak satış yapar.</p>" +
          "<p>© " + new Date().getFullYear() + " Yıldırım Arçelik · İşletme sahibi: Emir Burak Yıldırım · Tasarım: Vektör Yazılım &amp; Tasarım</p></div></footer>";    }

    if (!document.querySelector(".wa-float")) {
      const a = document.createElement("a");
      a.className = "wa-float";
      a.setAttribute("data-wa", "");
      a.setAttribute("aria-label", "WhatsApp ile yaz");
      a.innerHTML = WA_ICON + "<span>WhatsApp</span>";
      document.body.appendChild(a);
    }

    header.dataset.ready = "1";
    bindMenu();
    bindWa();
    updateBadge();
  }

  function bindMenu() {
    const btn = document.getElementById("nav-toggle");
    const nav = document.getElementById("site-nav");
    const backdrop = document.getElementById("nav-backdrop");
    if (!btn || !nav) return;
    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      backdrop.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
      document.body.classList.toggle("lock", open);
    }
    btn.addEventListener("click", function () {
      setOpen(btn.getAttribute("aria-expanded") !== "true");
    });
    const closeBtn = document.getElementById("nav-close");
    if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); });
    backdrop.addEventListener("click", function () { setOpen(false); });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
  }

  document.addEventListener("click", function (e) {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const id = btn.getAttribute("data-add");
    if (!product(id)) return;
    add(id, 1);
    toast("Sepete eklendi");
  });

  document.addEventListener("error", function (e) {
    if (e.target && e.target.tagName === "IMG" && e.target.closest(".pcard-media, .gallery-main, .ccard-media, .cart-media")) {
      e.target.remove();
    }
  }, true);

  window.addEventListener("ya-cart", updateBadge);
  window.addEventListener("storage", function (e) {
    if (e.key === KEY) updateBadge();
  });

  window.YA = {
    data: D,
    esc: esc,
    ready: ready,
    money: money,
    discount: discount,
    product: product,
    catName: catName,
    wa: wa,
    add: add,
    setQty: setQty,
    clearCart: clearCart,
    lines: lines,
    total: total,
    count: count,
    meta: meta,
    card: card,
    branchCard: branchCard,
    iconSvg: iconSvg,
    toast: toast,
    updateBadge: updateBadge,
    mount: mount
  };

  if (document.getElementById("site-header")) mount();
})();
