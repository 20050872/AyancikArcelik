(function () {
  const app = document.getElementById("cart-app");
  if (!app) return;
  const list = document.getElementById("cart-list");
  const form = document.getElementById("checkout-form");
  const done = document.getElementById("order-done");
  const branchOptions = YA.data.branches.map(function (b) {
    return '<option value="' + YA.esc(b.id) + '">' + YA.esc(b.name) + "</option>";
  }).join("");
  document.getElementById("o-branch").innerHTML = branchOptions;

  function row(line) {
    const p = line.product;
    return (
      '<article class="cart-row">' +
        '<a class="cart-media" href="urun.html?id=' + encodeURIComponent(p.id) + '">' +
          '<span class="ph">' + YA.iconSvg(p.category) + '</span><img src="' + YA.esc(p.image) + '" alt=""></a>' +
        "<div><h3><a href=\"urun.html?id=" + encodeURIComponent(p.id) + "\">" + YA.esc(p.name) + "</a></h3>" +
          '<p class="fine">' + YA.esc(p.model) + "</p>" +
          "<p><strong>" + YA.money(p.price) + "</strong></p>" +
          '<div class="cart-actions"><div class="qty">' +
            '<button type="button" data-dec="' + YA.esc(p.id) + '" aria-label="Adedi azalt">−</button>' +
            "<span>" + line.qty + "</span>" +
            '<button type="button" data-inc="' + YA.esc(p.id) + '" aria-label="Adedi artır">+</button>' +
          '</div><button type="button" class="linkish" data-remove="' + YA.esc(p.id) + '">Kaldır</button></div>' +
          "<p>Ara toplam <strong>" + YA.money(line.line) + "</strong></p></div></article>"
    );
  }

  function render() {
    if (!done.hidden) return;
    const lines = YA.lines();
    if (!lines.length) {
      list.hidden = false;
      form.hidden = true;
      list.innerHTML = '<div class="empty"><h2>Sepetiniz boş</h2><p>Ürünlere göz atın. Uygun paketi şubede birlikte netleştiririz.</p><a class="btn btn-red" href="urunler.html">Ürünlere git</a></div>';
      return;
    }
    list.hidden = false;
    list.innerHTML =
      '<div class="cart-layout"><div class="cart-list">' + lines.map(row).join("") + "</div>" +
      '<aside class="summary"><h2>Özet</h2>' +
        '<p class="sum-row"><span>Toplam</span><strong>' + YA.money(YA.total()) + "</strong></p>" +
        '<p class="fine">Bu bir ön taleptir. Ödeme alınmaz. Şube stok ve fiyatı teyit etmek için sizi arar.</p>' +
        '<button type="button" class="btn btn-red btn-block" id="checkout">Siparişi Tamamla</button>' +
      "</aside></div>";
  }

  function qtyOf(id) {
    const line = YA.lines().find(function (x) { return x.id === id; });
    return line ? line.qty : 0;
  }

  app.addEventListener("click", function (e) {
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    const rm = e.target.closest("[data-remove]");
    if (inc) YA.setQty(inc.getAttribute("data-inc"), qtyOf(inc.getAttribute("data-inc")) + 1);
    if (dec) YA.setQty(dec.getAttribute("data-dec"), qtyOf(dec.getAttribute("data-dec")) - 1);
    if (rm) YA.setQty(rm.getAttribute("data-remove"), 0);
    if (inc || dec || rm) render();
    if (e.target.id === "checkout") {
      form.hidden = false;
      form.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      document.getElementById("o-name").focus();
    }
  });

  function fieldError(input, msg) {
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    let err = input.parentElement.querySelector(".field-error");
    if (!msg) {
      if (err) err.remove();
      return;
    }
    if (!err) {
      err = document.createElement("span");
      err.className = "field-error";
      input.parentElement.appendChild(err);
    }
    err.textContent = msg;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = document.getElementById("o-name");
    const phone = document.getElementById("o-phone");
    const branch = document.getElementById("o-branch");
    const note = document.getElementById("o-note");
    const digits = phone.value.replace(/\D/g, "");
    let ok = true;
    if (name.value.trim().length < 3) { fieldError(name, "Ad soyad yazın."); ok = false; } else fieldError(name, "");
    if (digits.length < 10) { fieldError(phone, "Telefon numarası en az 10 hane olsun."); ok = false; } else fieldError(phone, "");
    if (!ok) return;
    const lines = YA.lines();
    if (!lines.length) return;
    const code = "YA-" + Math.floor(100000 + Math.random() * 900000);
    const branchName = YA.data.branches.find(function (b) { return b.id === branch.value; });
    const text = [
      "Merhaba, Yıldırım Arçelik web sitesinden sipariş talebi.",
      "Talep no: " + code,
      "Şube: " + (branchName ? branchName.name : branch.value),
      "Ad: " + name.value.trim(),
      "Telefon: " + phone.value.trim(),
      note.value.trim() ? "Not: " + note.value.trim() : "",
      ""
    ].concat(lines.map(function (line) {
      return "- " + line.product.name + " x" + line.qty + " — " + YA.money(line.line);
    })).concat(["", "Toplam: " + YA.money(YA.total()), "Ödeme alınmadı. Stok ve fiyat teyidi rica ederim."]).filter(function (x) { return x !== ""; }).join("\n");

    done.innerHTML =
      '<p class="eyebrow">Talep hazır</p><h2>Talebiniz oluşturuldu</h2>' +
      "<p>Talep numaranız <strong>" + code + "</strong>. Ödeme alınmadı. Mesajı WhatsApp’tan gönderin; şube sizi arayarak fiyat ve stoku onaylar.</p>" +
      '<div class="order-lines">' + lines.map(function (line) {
        return "<p>" + YA.esc(line.product.name) + " × " + line.qty + " — " + YA.money(line.line) + "</p>";
      }).join("") + "<p><strong>Toplam " + YA.money(YA.total()) + "</strong></p></div>" +
      '<a class="btn btn-wa" id="send-wa" target="_blank" rel="noopener" href="' + YA.esc(YA.wa(text)) + '">Talebi WhatsApp ile gönder</a>' +
      '<a class="btn btn-ghost" href="urunler.html">Alışverişe devam et</a>';
    list.hidden = true;
    form.hidden = true;
    done.hidden = false;
    // Sepeti hemen temizleme — kullanıcı WhatsApp’a geçince temizlenecek
    const sendBtn = document.getElementById("send-wa");
    if (sendBtn) {
      sendBtn.addEventListener("click", function () {
        YA.clearCart();
      }, { once: true });
    }
    done.scrollIntoView({ block: "start" });
  });

  render();
})();
