(function () {
  const root = document.getElementById("product-root");
  if (!root) return;
  const id = new URLSearchParams(location.search).get("id");
  const p = YA.product(id);
  if (!p) {
    document.title = "Ürün bulunamadı | Yıldırım Arçelik";
    root.innerHTML = '<div class="empty"><h1>Ürün bulunamadı</h1><p>Vitrinde bu koda ait ürün yok.</p><a class="btn btn-red" href="urunler.html">Ürünlere dön</a></div>';
    return;
  }
  document.title = p.name + " | Yıldırım Arçelik";
  const d = YA.discount(p);
  const old = d ? "<s>" + YA.money(p.oldPrice) + "</s>" : "";
  const save = d ? '<p class="save">Vitrin indirimi: ' + YA.money(p.oldPrice - p.price) + " · %" + d + "</p>" : "";
  const specs = p.specs.map(function (row) {
    return "<div><dt>" + YA.esc(row[0]) + "</dt><dd>" + YA.esc(row[1]) + "</dd></div>";
  }).join("");
  const features = p.features.map(function (f) { return "<li>" + YA.esc(f) + "</li>"; }).join("");
  const included = (p.includes || []).map(YA.product).filter(Boolean);
  const includeHtml = included.length ? (
    '<div class="includes"><h2>Paketin içinde</h2><ul>' +
    included.map(function (item) {
      return '<li><a href="urun.html?id=' + encodeURIComponent(item.id) + '">' + YA.esc(item.name) + "</a> · " + YA.money(item.price) + "</li>";
    }).join("") +
    "<li>Ayrı alındığında " + YA.money(included.reduce(function (s, item) { return s + item.price; }, 0)) + "</li></ul></div>"
  ) : "";
  const ask = "Merhaba, " + p.name + " (" + p.model + ") hakkında bilgi almak istiyorum.";

  root.innerHTML =
    '<p class="crumb"><a href="index.html">Ana Sayfa</a><span>/</span><a href="urunler.html">Ürünler</a><span>/</span><a href="urunler.html?kategori=' + encodeURIComponent(p.category) + '">' + YA.esc(YA.catName(p.category)) + "</a></p>" +
    '<div class="detail">' +
      '<div><div class="gallery-main"><span class="ph">' + YA.iconSvg(p.category) + '</span><img id="main-img" src="' + YA.esc(p.image) + '" alt="' + YA.esc(p.name) + '"></div></div>' +
      "<div>" +
        '<p class="model">Vitrin kodu ' + YA.esc(p.model) + " · Orijinal ürün</p>" +
        "<h1>" + YA.esc(p.name) + "</h1>" +
        "<p>" + YA.esc(p.summary) + "</p>" +
        '<p class="price-lg">' + old + "<strong>" + YA.money(p.price) + "</strong></p>" +
        save +
        (d ? '<p><span class="flag flag-red">İndirim %' + d + "</span></p>" : "") +
        '<dl class="spec-grid">' + specs + "</dl>" +
        "<h2>Kısa özellikler</h2><ul class=\"feature-list\">" + features + "</ul>" +
        includeHtml +
        '<div class="buy-row">' +
          '<label class="sr" for="qty">Adet</label>' +
          '<input class="qty-input" id="qty" type="number" min="1" max="9" value="1" inputmode="numeric">' +
          '<button type="button" class="btn btn-red" id="add-detail">Sepete Ekle</button>' +
          '<a class="btn btn-wa" id="wa-ask" href="' + YA.esc(YA.wa(ask)) + '" target="_blank" rel="noopener">WhatsApp ile sor</a>' +
        "</div>" +
        '<p class="fine">Vitrin fiyatıdır. Stok, renk ve güncel fiyat için Türkeli veya Ayancık şubesini arayın. Görseller temsilidir.</p>' +
      "</div></div>";

  document.getElementById("add-detail").addEventListener("click", function () {
    const qty = Number(document.getElementById("qty").value) || 1;
    YA.add(p.id, qty);
    YA.toast(qty > 1 ? qty + " adet sepete eklendi" : "Sepete eklendi");
  });

  const similarRoot = document.getElementById("similar");
  let similar = YA.data.products.filter(function (x) { return x.category === p.category && x.id !== p.id; });
  if (similar.length < 4) {
    YA.data.products.forEach(function (x) {
      if (similar.length >= 4) return;
      if (x.id !== p.id && !similar.some(function (s) { return s.id === x.id; })) similar.push(x);
    });
  }
  similar = similar.slice(0, 4);
  if (similarRoot && similar.length) {
    similarRoot.hidden = false;
    document.getElementById("similar-grid").innerHTML = similar.map(function (item) { return YA.card(item); }).join("");
  }
})();
