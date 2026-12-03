// REBATI ABD — portfolio: menu, reveal on scroll, local clock, contact form, floating card.
(function () {
  "use strict";

  var EMAIL = "rebatiabderrahmane@gmail.com";
  var WHATSAPP = "213555344665";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header: darker background once the page scrolls.
  var header = document.querySelector(".site-header");
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu.
  var toggle = document.querySelector(".nav__toggle");
  var links = document.getElementById("nav-links");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    links.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  links.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && links.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", function (event) {
    if (links.classList.contains("is-open") && !event.target.closest(".nav")) setMenu(false);
  });

  // Reveal on scroll.
  var revealed = document.querySelectorAll("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealed.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealed.forEach(function (el) { observer.observe(el); });
  }

  // Stack strip: the list is shown twice so it scrolls without a gap; the copy is hidden from screen readers.
  var track = document.querySelector(".marquee__track");
  if (track && !reduceMotion) {
    Array.prototype.slice.call(track.children).forEach(function (item) {
      var copy = item.cloneNode(true);
      copy.setAttribute("aria-hidden", "true");
      copy.removeAttribute("tabindex");
      track.appendChild(copy);
    });
  }

  // Local time in Algeria.
  var clocks = document.querySelectorAll("[data-clock]");
  var format;
  try {
    format = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Algiers" });
  } catch (error) {
    format = null;
  }
  function tick() {
    if (!format) return;
    var time = format.format(new Date());
    clocks.forEach(function (el) { el.textContent = time; });
  }
  tick();
  setInterval(tick, 15000);

  // Copy the email address.
  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy");
      var done = function () {
        button.textContent = "Copié";
        setTimeout(function () { button.textContent = "Copier"; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, function () { window.location.href = "mailto:" + value; });
      } else {
        window.location.href = "mailto:" + value;
      }
    });
  });

  // Contact form: no server, the message opens in the visitor's email app or in WhatsApp, already written.
  var form = document.getElementById("contact-form");
  var status = form.querySelector(".form__status");
  function message() {
    var data = new FormData(form);
    return {
      type: data.get("type") || "Autre",
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      need: String(data.get("need") || "").trim()
    };
  }
  function valid() {
    var fields = form.querySelectorAll("[required]");
    for (var i = 0; i < fields.length; i++) {
      if (!fields[i].checkValidity()) {
        fields[i].focus();
        status.textContent = fields[i].type === "email" && fields[i].value
          ? "Cette adresse email ne semble pas valide."
          : "Merci de remplir ce champ : " + form.querySelector('label[for="' + fields[i].id + '"]').textContent + ".";
        return false;
      }
    }
    return true;
  }
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!valid()) return;
    var m = message();
    var subject = "Nouveau projet — " + m.type;
    var body = "Bonjour REBATI ABD,\n\n" + m.need + "\n\n—\nNom : " + m.name + "\nEmail : " + m.email + "\nType de projet : " + m.type;
    window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    status.textContent = "Votre application mail s'ouvre avec le message prêt à envoyer.";
  });
  form.querySelector("[data-whatsapp]").addEventListener("click", function () {
    if (!valid()) return;
    var m = message();
    var text = "Bonjour REBATI ABD, je suis " + m.name + " (" + m.email + "). Projet : " + m.type + ".\n\n" + m.need;
    window.open("https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    status.textContent = "WhatsApp s'ouvre avec le message prêt à envoyer.";
  });

  // Floating card: shown once the hero is out of view, until it is closed.
  var card = document.querySelector(".float-card");
  var hero = document.getElementById("hero");
  var contact = document.getElementById("contact");
  var closed = false;
  try { closed = sessionStorage.getItem("float-card-closed") === "1"; } catch (error) {}
  if (card && !closed && "IntersectionObserver" in window) {
    card.hidden = false;
    var heroVisible = true;
    var contactVisible = false;
    var update = function () {
      card.classList.toggle("is-visible", !closed && !heroVisible && !contactVisible);
    };
    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      update();
    }, { threshold: 0.15 }).observe(hero);
    new IntersectionObserver(function (entries) {
      contactVisible = entries[0].isIntersecting;
      update();
    }, { threshold: 0.1 }).observe(contact);
    card.querySelector(".float-card__close").addEventListener("click", function () {
      closed = true;
      update();
      try { sessionStorage.setItem("float-card-closed", "1"); } catch (error) {}
    });
  }
})();
