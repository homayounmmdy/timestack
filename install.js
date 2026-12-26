// Install button: shown only when the app can be installed and is not installed yet.
(function () {
  const btn = document.getElementById("installBtn");
  const hint = document.getElementById("iosHint");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (standalone || !btn) return;
  let deferred = null;
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
    btn.hidden = false;
  });
  addEventListener("appinstalled", () => {
    deferred = null;
    btn.hidden = true;
  });
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios) btn.hidden = false;
  btn.addEventListener("click", async () => {
    if (deferred) {
      deferred.prompt();
      const { outcome } = await deferred.userChoice;
      deferred = null;
      if (outcome === "accepted") btn.hidden = true;
    } else if (ios) {
      hint.hidden = false;
    }
  });
  document.getElementById("iosClose")?.addEventListener("click", () => (hint.hidden = true));
})();
