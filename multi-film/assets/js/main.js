(function () {
  "use strict";

  // Preencher com o Measurement ID de GA4 dedicado desta campanha (criar um Fluxo de
  // Dados próprio na propriedade 565623483 para multi-film.positivasom.com.br) e com o
  // label da conversão dedicada no Google Ads — enquanto ficam vazios, o evento GA4
  // ainda é enviado, só a conversão de Ads não dispara.
  var CONVERSAO_ADS_WHATSAPP = ""; // {{CONVERSION_LABEL_WPP_MULTIFILM}}
  var ADS_ACCOUNT_ID = "AW-18591927015";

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
    if (CONVERSAO_ADS_WHATSAPP) {
      gtag("event", "conversion", {
        send_to: ADS_ACCOUNT_ID + "/" + CONVERSAO_ADS_WHATSAPP
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-botao]").forEach(function (link) {
      link.addEventListener("click", function () {
        trackClick(link.getAttribute("data-botao"));
      });
    });
  });
})();
