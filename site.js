// getorza.app: the launch-list form and the Monthly/Yearly price switch. No cookies, no trackers, no libraries.
(function () {
  "use strict";

  // Launch list: posts the email to the waitlist-signup Edge Function and shows the answer in place.
  var started = Date.now();
  document.querySelectorAll("form[data-join]").forEach(function (form) {
    var ok = form.nextElementSibling;
    var err = ok && ok.nextElementSibling;
    var email = form.querySelector('input[type="email"]');
    var button = form.querySelector('button[type="submit"]');
    function showError(text) {
      err.querySelector("span").textContent = text;
      err.hidden = false;
      email.setAttribute("aria-invalid", "true");
      email.focus();
    }
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      err.hidden = true;
      email.removeAttribute("aria-invalid");
      var value = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        showError("Please enter a valid email address.");
        return;
      }
      button.disabled = true;
      button.textContent = "Joining…";
      fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, list: form.getAttribute("data-list") || undefined, company: form.querySelector('[name="company"]').value,
                               elapsedMs: Date.now() - started })
      }).then(function (response) {
        if (response.ok) {
          form.hidden = true;
          ok.hidden = false;
          return;
        }
        throw response.status === 429 ? "busy" : "failed";
      }).catch(function (why) {
        button.disabled = false;
        button.textContent = "Get early access";
        showError(why === "busy" ? "Too many tries. Please wait a few minutes and try again."
                                 : "Something went wrong. Please try again, or email support@getorza.app.");
      });
    });
  });

  // "Join the launch list" buttons on the home page move focus to the email field.
  document.querySelectorAll("[data-focus-join]").forEach(function (link) {
    link.addEventListener("click", function () {
      var field = document.getElementById("join-email");
      if (field) setTimeout(function () { field.focus({ preventScroll: true }); }, 400);
    });
  });

  // Pricing: Monthly / Yearly.
  document.querySelectorAll("[data-billing]").forEach(function (group) {
    var section = group.parentElement;
    group.querySelectorAll("button[data-period]").forEach(function (button) {
      button.addEventListener("click", function () {
        var period = button.getAttribute("data-period");
        group.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
        section.querySelectorAll("[data-price]").forEach(function (price) { price.textContent = price.getAttribute("data-" + period); });
        section.querySelectorAll("[data-per]").forEach(function (per) { per.textContent = period === "yearly" ? "/ year" : "/ month"; });
      });
    });
  });
})();
