(function () {
  const list = document.getElementById("branch-list");
  if (!list) return;
  list.innerHTML = YA.data.branches.map(function (b) { return YA.branchCard(b); }).join("");
  const branchSelect = document.getElementById("c-branch");
  branchSelect.innerHTML = '<option value="farketmez">Fark etmez</option>' + YA.data.branches.map(function (b) {
    return '<option value="' + YA.esc(b.id) + '">' + YA.esc(b.name) + "</option>";
  }).join("");
  const maps = document.getElementById("map-list");
  maps.innerHTML = YA.data.branches.map(function (b) {
    return (
      '<article class="map-card" id="harita-' + YA.esc(b.id) + '">' +
        "<h3>" + YA.esc(b.name) + "</h3>" +
        "<p class=\"fine\">" + YA.esc(b.note) + "</p>" +
        '<iframe class="map-frame" title="' + YA.esc(b.name) + ' haritası" loading="lazy" src="' + YA.esc(b.map) + '"></iframe>' +
        '<p><a href="' + YA.esc(b.mapLink) + '" target="_blank" rel="noopener">Haritayı aç</a></p>' +
      "</article>"
    );
  }).join("");

  const form = document.getElementById("contact-form");
  const ok = document.getElementById("contact-ok");
  function fieldError(input, msg) {
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    let err = input.parentElement.querySelector(".field-error");
    if (!msg) { if (err) err.remove(); return; }
    if (!err) {
      err = document.createElement("span");
      err.className = "field-error";
      input.parentElement.appendChild(err);
    }
    err.textContent = msg;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = document.getElementById("c-name");
    const phone = document.getElementById("c-phone");
    const msg = document.getElementById("c-msg");
    const branch = document.getElementById("c-branch");
    const digits = phone.value.replace(/\D/g, "");
    let valid = true;
    if (name.value.trim().length < 3) { fieldError(name, "Ad soyad yazın."); valid = false; } else fieldError(name, "");
    if (digits.length < 10) { fieldError(phone, "Telefon numarası en az 10 hane olsun."); valid = false; } else fieldError(phone, "");
    if (msg.value.trim().length < 10) { fieldError(msg, "Mesajınızı biraz daha yazın."); valid = false; } else fieldError(msg, "");
    if (!valid) return;
    const branchLabel = branch.options[branch.selectedIndex].text;
    const text = "Merhaba, Yıldırım Arçelik iletişim formu.\nAd: " + name.value.trim() + "\nTelefon: " + phone.value.trim() + "\nŞube: " + branchLabel + "\nMesaj: " + msg.value.trim();
    const href = YA.wa(text);
    ok.hidden = false;
    ok.innerHTML = "<p><strong>WhatsApp taslağı hazır.</strong> Sohbet açıldığında mesajı göndermeyi unutmayın. Form bir sunucuya kaydedilmez.</p>" +
      '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + YA.esc(href) + '">WhatsApp’ta aç</a>';
    window.open(href, "_blank", "noopener");
    form.reset();
  });
})();
