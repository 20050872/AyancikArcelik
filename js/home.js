(function () {
  const D = window.YA_DATA;
  const cats = document.getElementById("cat-grid");
  if (cats) {
    cats.innerHTML = D.categories.map(function (c) {
      return (
        '<a class="cat-tile" href="urunler.html?kategori=' + encodeURIComponent(c.id) + '">' +
          '<span class="cat-ico">' + YA.iconSvg(c.id) + "</span>" +
          "<span><strong>" + YA.esc(c.name) + "</strong><small>" + YA.esc(c.blurb) + "</small></span>" +
        "</a>"
      );
    }).join("");
  }

  const camps = document.getElementById("campaigns");
  if (camps) {
    const list = D.products.filter(function (p) { return p.category === "paket"; })
      .sort(function (a, b) { return b.score - a.score; });
    camps.innerHTML = list.map(function (p) {
      const d = YA.discount(p);
      return (
        '<article class="ccard">' +
          '<div class="ccard-copy">' +
            '<p class="eyebrow">Paket kampanya</p>' +
            '<h3><a href="urun.html?id=' + encodeURIComponent(p.id) + '">' + YA.esc(p.name) + "</a></h3>" +
            "<p>" + YA.esc(p.summary) + "</p>" +
            '<p class="ccard-price"><s>' + YA.money(p.oldPrice) + "</s><strong>" + YA.money(p.price) + '</strong><span class="flag flag-red">İndirim %' + d + "</span></p>" +
            '<div class="ccard-actions">' +
              '<a class="btn btn-red" href="urun.html?id=' + encodeURIComponent(p.id) + '">İncele</a>' +
              '<button type="button" class="btn btn-ghost" data-add="' + YA.esc(p.id) + '">Sepete Ekle</button>' +
            "</div></div>" +
          '<a class="ccard-media" href="urun.html?id=' + encodeURIComponent(p.id) + '" tabindex="-1" aria-hidden="true">' +
            '<img src="' + YA.esc(p.image) + '" alt=""></a>' +
        "</article>"
      );
    }).join("");
  }

  const pop = document.getElementById("popular");
  if (pop) {
    const list = D.products.filter(function (p) { return p.popular && p.category !== "paket"; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 8);
    pop.innerHTML = list.map(function (p) { return YA.card(p); }).join("");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior = reduce ? "auto" : "smooth";
    const root = document.getElementById("popular-wrap");
    root.querySelector("[data-prev]").addEventListener("click", function () {
      pop.scrollBy({ left: -pop.clientWidth * 0.8, behavior: behavior });
    });
    root.querySelector("[data-next]").addEventListener("click", function () {
      pop.scrollBy({ left: pop.clientWidth * 0.8, behavior: behavior });
    });
  }

  const branches = document.getElementById("home-branches");
  if (branches) {
    branches.innerHTML = D.branches.map(function (b) { return YA.branchCard(b); }).join("");
  }
})();
