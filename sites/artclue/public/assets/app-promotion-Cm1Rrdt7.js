import{S as p}from"./index-JhzVd0GT.js";import{a as t,t as a,e as r}from"./i18n-B2WUnZDZ.js";import{u as l,s as e,b as n}from"./dialog-7L4B9s1f.js";import{aH as s}from"./_virtual_app-only-H7RuNrC8.js";import"./preload-helper-BxaVoaJg.js";const d="/assets/app-store-qr-CEQOKcW9.png";function i(o){return`<div class="app-promo-inner">
    <img class="app-promo-icon" src="${s}" alt="" width="64" height="64" loading="lazy">
    <div class="app-promo-copy">
      <div class="app-promo-brand">iOS App</div>
      <h2 id="${o}">${a("画海 iOS App")}</h2>
      <ul class="app-promo-features"><li>${a("细看作品")}</li><li>${a("每日一画小组件")}</li><li>${a("策展分享卡片")}</li><li>${a("离线浏览")}</li></ul>
    </div>
    <div class="app-promo-download">
      <a class="app-store-button ui-btn ui-btn--primary ui-btn--lg" href="${r(p.appStore)}" target="_blank" rel="noopener noreferrer">${a("在 App Store 下载")} <span aria-hidden="true">↗</span></a>
      <a class="app-promo-qr" href="${r(p.appStore)}" target="_blank" rel="noopener noreferrer" aria-labelledby="${o}-qr"><img src="${d}" alt="" width="96" height="96" loading="lazy"><span id="${o}-qr">${a("扫码下载")}</span></a>
    </div>
  </div>`}function h(){const o=document.querySelector("#ios-app");if(o){if(!p.appStore){o.hidden=!0;return}o.innerHTML=i("app-promotion-title")}}function S(){if(!p.appStore)return;let o=document.querySelector("#app-promo-dialog");o||((document.getElementById("mobile-app")??document.body).insertAdjacentHTML("beforeend",`<dialog class="app-promo-dialog" id="app-promo-dialog" aria-labelledby="app-promo-dialog-title">
      ${l({titleId:"app-promo-dialog-title",titleHtml:a("画海 iOS App"),closeLabel:t("关闭"),closeAttrs:"data-close-app-promo"})}
      ${i("app-promo-dialog-heading")}
    </dialog>`),o=document.querySelector("#app-promo-dialog"),o.querySelector("[data-close-app-promo]").addEventListener("click",()=>o.close()),o.addEventListener("close",e),n(o,()=>o.close())),o.showModal(),e()}export{h as initAppPromotion,S as openAppPromotionDialog};
