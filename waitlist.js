(function () {
  var params = new URLSearchParams(window.location.search);
  var utm = ["utm_source", "utm_medium", "utm_campaign"].map(function (k) {
    return params.get(k) || "";
  });

  // Prefill the plan picked from a pricing button.
  document.querySelectorAll("[data-plan]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var sel = document.querySelector("form.wl select[name=plan]");
      if (sel) sel.value = btn.getAttribute("data-plan");
    });
  });

  document.querySelectorAll("form.wl").forEach(function (form) {
    var msg = form.querySelector(".form-msg");
    var button = form.querySelector("button[type=submit]");

    function show(kind, text) {
      msg.className = "form-msg " + kind;
      msg.textContent = text;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.querySelector(".hp input").value) return; // bot trap

      var url = window.ROWLINE_WAITLIST_URL;
      if (!url) {
        show("err", "Sign-ups open shortly. Please check back in a few hours.");
        return;
      }

      var data = new URLSearchParams();
      new FormData(form).forEach(function (v, k) {
        if (k !== "website") data.append(k, v);
      });
      data.append("product", form.getAttribute("data-product"));
      data.append("page", window.location.pathname);
      data.append("referrer", document.referrer || "");
      data.append("utm_source", utm[0]);
      data.append("utm_medium", utm[1]);
      data.append("utm_campaign", utm[2]);

      button.disabled = true;
      button.textContent = "Saving…";

      fetch(url, { method: "POST", mode: "no-cors", body: data })
        .then(function () {
          form.reset();
          show("ok", "You're on the list. We'll email you before launch with your founding price.");
          button.textContent = "Reserved";
        })
        .catch(function () {
          show("err", "Something went wrong. Please try again in a minute.");
          button.disabled = false;
          button.textContent = "Reserve my spot";
        });
    });
  });
})();
