(function () {
  const mount = document.getElementById("about-branches");
  if (!mount) return;
  mount.innerHTML = YA.data.branches.map(function (b) { return YA.branchCard(b); }).join("");
})();
