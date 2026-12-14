(function () {
  "use strict";

  // GA4: propriedade dedicada "Positiva Multimídia e Insulfilm" (conta Positiva Som,
  // 417307557), Measurement ID G-P24QW04LLQ já aplicado no index.html.
  // Conversão do Ads "Clique WhatsApp - Multimídia Insulfilm" criada em 14/12/2026
  // direto em cima do evento clique_whatsapp do GA4 (propriedade já vinculada à
  // conta de Ads) — não usa label de conversão, não precisa de nenhum código extra
  // aqui além do evento GA4 abaixo.

  function getOrigem() {
    var params = new URLSearchParams(window.location.search);
    if (params.get("o")) return params.get("o");
    if (params.get("gclid")) return "google-ads";
    return "direto";
  }
  var ORIGEM = getOrigem();

  function trackClick(botao) {
    if (typeof gtag !== "function") return;
    gtag("event", "clique_whatsapp", {
      botao: botao,
      origem: ORIGEM,
      pagina: "multi-film"
    });
  }

  // Clique no endereço/Maps: evento GA4 apenas para entender interesse, nunca uma
  // conversão de Ads (decisão de 11/12/2026, ver 05-campanha-multimidia-regional.md).
  function trackEndereco(local) {
    if (typeof gtag !== "function") return;
    gtag("event", "clique_endereco", {
      local: local,
      origem: ORIGEM,
      pagina: "multi-film"
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-botao]").forEach(function (link) {
      link.addEventListener("click", function () {
        trackClick(link.getAttribute("data-botao"));
      });
    });
    document.querySelectorAll("[data-endereco]").forEach(function (link) {
      link.addEventListener("click", function () {
        trackEndereco(link.getAttribute("data-endereco"));
      });
    });
  });

  // Carrosséis de foto no celular: as setas continuam funcionando junto com o
  // arrastar o dedo (scroll nativo com encaixe). No computador isto não roda —
  // o carrossel por clique nas setas (CSS puro) continua como estava.
  function setupTouchCarousel(opts) {
    var wrap = document.querySelector(opts.wrap);
    if (!wrap) return;
    var track = wrap.querySelector(opts.track);
    var slides = Array.prototype.slice.call(wrap.querySelectorAll(opts.slide));
    var radios = Array.prototype.slice.call(wrap.querySelectorAll('input[name="' + opts.radioName + '"]'));
    if (!track || !slides.length) return;

    function clampIndex(i) {
      return Math.max(0, Math.min(slides.length - 1, i));
    }
    function nearestIndex() {
      var best = 0, bestDist = Infinity;
      slides.forEach(function (el, i) {
        var dist = Math.abs(el.offsetLeft - track.scrollLeft);
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      return best;
    }
    function goTo(i) {
      i = clampIndex(i);
      track.scrollTo({ left: slides[i].offsetLeft, behavior: "smooth" });
      if (radios[i]) radios[i].checked = true;
    }

    wrap.querySelectorAll(opts.arrowLeft).forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        goTo(nearestIndex() - 1);
      });
    });
    wrap.querySelectorAll(opts.arrowRight).forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        goTo(nearestIndex() + 1);
      });
    });

    var scrollTimer;
    track.addEventListener("scroll", function () {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        var i = nearestIndex();
        if (radios[i] && !radios[i].checked) radios[i].checked = true;
      }, 120);
    }, { passive: true });
  }

  function initMobileCarousels() {
    if (!(window.matchMedia && window.matchMedia("(max-width:680px)").matches)) return;
    setupTouchCarousel({
      wrap: ".m-carousel", track: ".m-slides", slide: ".m-slide",
      radioName: "mslide", arrowLeft: ".m-arrow-l", arrowRight: ".m-arrow-r"
    });
    setupTouchCarousel({
      wrap: ".i-carousel", track: ".i-slides", slide: ".i-slide",
      radioName: "islide", arrowLeft: ".i-arrow-l", arrowRight: ".i-arrow-r"
    });
  }
  document.addEventListener("DOMContentLoaded", initMobileCarousels);
})();
