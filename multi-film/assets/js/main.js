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

  // De onde veio o contato: vira uma frase natural na mensagem do WhatsApp (sem
  // código), igual à LP principal. Campanha é só Google Ads (decisão de 04/11 e
  // 07/12), então qualquer origem identificada (gclid ou ?o=) é tratada como
  // vinda do Google; "direto" é quem chegou sem nenhum sinal de anúncio.
  var FRASE_BASE = "Vim pela página de Multimídia e Insulfilm";
  var FRASE_ORIGEM = ORIGEM === "direto" ? FRASE_BASE : "Vi o anúncio da Positiva no Google";

  function aplicarOrigemNosLinks() {
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (link) {
      var url;
      try { url = new URL(link.getAttribute("href")); } catch (e) { return; }
      var texto = url.searchParams.get("text");
      if (!texto || texto.indexOf(FRASE_BASE) === -1) return;
      url.searchParams.set("text", texto.replace(FRASE_BASE, FRASE_ORIGEM));
      link.setAttribute("href", url.toString());
    });
  }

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
    aplicarOrigemNosLinks();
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
