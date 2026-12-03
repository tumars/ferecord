import{S as r}from"./index-G1vsU0PJ.js";import{a as t,t as p,e as a}from"./i18n-gIGS6O6Z.js";import{u as l,s as e,b as n}from"./desktop-3f_PeHLK.js";import{a as s}from"./icon-B2CJkcmJ.js";import"./preload-helper-BxaVoaJg.js";import"./analytics-Dj3gtzXO.js";import"./analytics-preference-B-PE0tDz.js";import"./_virtual_app-only-C9mVLob8.js";const d="/assets/app-store-qr-CdcrmmhH.png";function i(o){return`<div class="app-promo-inner">
    <img class="app-promo-icon" src="${s}" alt="" width="64" height="64" loading="lazy">
    <div class="app-promo-copy">
      <div class="app-promo-brand">iOS App</div>
      <h2 id="${o}">${p("画海 iOS App")}</h2>
      <ul class="app-promo-features"><li>${p("细看作品")}</li><li>${p("每日一画小组件")}</li><li>${p("策展分享卡片")}</li><li>${p("离线浏览")}</li></ul>
    </div>
    <div class="app-promo-download">
      <a class="app-store-button ui-btn ui-btn--primary ui-btn--lg" href="${a(r.appStore)}" target="_blank" rel="noopener noreferrer">${p("在 App Store 下载")} <span aria-hidden="true">↗</span></a>
      <a class="app-promo-qr" href="${a(r.appStore)}" target="_blank" rel="noopener noreferrer" aria-labelledby="${o}-qr"><img src="${d}" alt="" width="96" height="96" loading="lazy"><span id="${o}-qr">${p("扫码下载")}</span></a>
    </div>
  </div>`}function h(){const o=document.querySelector("#ios-app");if(o){if(!r.appStore){o.hidden=!0;return}o.innerHTML=i("app-promotion-title")}}function y(){if(!r.appStore)return;let o=document.querySelector("#app-promo-dialog");o||(document.body.insertAdjacentHTML("beforeend",`<dialog class="app-promo-dialog" id="app-promo-dialog" aria-labelledby="app-promo-dialog-title">
      ${l({titleId:"app-promo-dialog-title",titleHtml:p("画海 iOS App"),closeLabel:t("关闭"),closeAttrs:"data-close-app-promo"})}
      ${i("app-promo-dialog-heading")}
    </dialog>`),o=document.querySelector("#app-promo-dialog"),o.querySelector("[data-close-app-promo]").addEventListener("click",()=>o.close()),o.addEventListener("close",e),n(o,()=>o.close())),o.showModal(),e()}export{h as initAppPromotion,y as openAppPromotionDialog};
