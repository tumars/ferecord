import{S as i}from"./index-7FT9KFc8.js";import{e as a,a as s,t as e}from"./i18n-BBsZpNLI.js";import{n as c}from"./_virtual_app-only-BqPrJ83d.js";import{b as d}from"./work-download-Cn1rqdzy.js";function m(o){const r=o.closeId?` id="${a(o.closeId)}"`:"",t=o.closeAttrs?` ${o.closeAttrs}`:"";return`<div class="ui-dialog-head search-head"><h2 id="${a(o.titleId)}">${o.titleHtml}</h2><button type="button" class="icon-btn ui-icon-btn"${r}${t} aria-label="${a(o.closeLabel)}">${c("close")}</button></div>`}function u(o,r){o.addEventListener("click",t=>{if(t.target!==o)return;const p=o.getBoundingClientRect();(t.clientX<p.left||t.clientX>p.right||t.clientY<p.top||t.clientY>p.bottom)&&r()})}function l(){document.body.style.overflow=document.querySelector("dialog[open]")?"hidden":""}const b="/assets/app-store-qr-CEQOKcW9.png";function n(o){return`<div class="app-promo-inner">
    <img class="app-promo-icon" src="${d}" alt="" width="64" height="64" loading="lazy">
    <div class="app-promo-copy">
      <div class="app-promo-brand">iOS App</div>
      <h2 id="${o}">${e("画海 iOS App")}</h2>
      <ul class="app-promo-features"><li>${e("细看作品")}</li><li>${e("每日一画小组件")}</li><li>${e("策展分享卡片")}</li><li>${e("离线浏览")}</li></ul>
      <p class="app-promo-access">${e("部分内容需在 App 内解锁")}</p>
    </div>
    <div class="app-promo-download">
      <a class="app-store-button ui-btn ui-btn--primary ui-btn--lg" href="${a(i.appStore)}" target="_blank" rel="noopener noreferrer">${e("在 App Store 下载")} <span aria-hidden="true">↗</span></a>
      <a class="app-promo-qr" href="${a(i.appStore)}" target="_blank" rel="noopener noreferrer" aria-labelledby="${o}-qr"><img src="${b}" alt="" width="96" height="96" loading="lazy"><span id="${o}-qr">${e("扫码下载")}</span></a>
    </div>
  </div>`}function g(){const o=document.querySelector("#ios-app");if(o){if(!i.appStore){o.hidden=!0;return}o.innerHTML=n("app-promotion-title")}}function f(){if(!i.appStore)return;let o=document.querySelector("#app-promo-dialog");o||((document.getElementById("mobile-app")??document.body).insertAdjacentHTML("beforeend",`<dialog class="app-promo-dialog" id="app-promo-dialog" aria-labelledby="app-promo-dialog-title">
      ${m({titleId:"app-promo-dialog-title",titleHtml:e("画海 iOS App"),closeLabel:s("关闭"),closeAttrs:"data-close-app-promo"})}
      ${n("app-promo-dialog-heading")}
    </dialog>`),o=document.querySelector("#app-promo-dialog"),o.querySelector("[data-close-app-promo]").addEventListener("click",()=>o.close()),o.addEventListener("close",l),u(o,()=>o.close()));for(const r of o.querySelectorAll(".app-store-button,.app-promo-qr"))r.href=document.body.dataset.store||i.appStore;o.showModal(),l()}const v=Object.freeze(Object.defineProperty({__proto__:null,initAppPromotion:g,openAppPromotionDialog:f},Symbol.toStringTag,{value:"Module"}));export{v as a,u as b,g as i,f as o,l as s,m as u};
