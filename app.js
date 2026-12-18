/* HostCostCheck — lightweight, client-side calculator. No network requests or runtime dependencies. */
const PARTNER_LINKS = {
  topPickMain: "https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=hero_calc",
  topPickChoicePlus: "https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=choice_plus_upgrade",
  topPickPro: "https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=pro_tier_upgrade",
  topPickWoo: "https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=ecommerce_calc"
};
const CURRENCY_META = {
  USD:{locale:"en-US",symbol:"$"}, EUR:{locale:"de-DE",symbol:"€"}, GBP:{locale:"en-GB",symbol:"£"},
  INR:{locale:"en-IN",symbol:"₹"}, CAD:{locale:"en-CA",symbol:"CA$"}, AUD:{locale:"en-AU",symbol:"A$"}
};
const DEFAULTS = {promo:2.95,renewal:11.99,introMonths:12,duration:36,setup:0,extras:3,sites:1};
const PRESETS = {
  hosting:{promo:2.95,renewal:11.99,setup:0,extras:3,title:"Compare hosting plans",description:"Enter the rates you’ve been quoted to reveal the long-term cost."},
  agency:{promo:9.99,renewal:15.99,setup:350,extras:5,title:"Agency vs. DIY cost estimate",description:"Compare an outsourced setup with your own hosting and ongoing costs."},
  ecommerce:{promo:12.99,renewal:29.99,setup:49,extras:12,title:"E-commerce hosting estimate",description:"Include the higher costs that can come with an online store."}
};
const state = {tab:"hosting",currency:"USD"};
const $ = id => document.getElementById(id);
const moneyFields = ["promo","renewal","setup","extras"];
const allFields = [...moneyFields,"introMonths","duration","sites"];
const requiredIds = ["currency",...allFields,"totalCost","durationLabel","introTotal","renewalTotal","extrasTotal","monthlyAvg","sitesValue","introBar","renewalBar","resetCalc","exportBtn","partnerCta","year","calc-title","calc-description"];
function format(value) {
  return new Intl.NumberFormat(CURRENCY_META[state.currency].locale,{style:"currency",currency:state.currency,maximumFractionDigits:2}).format(value);
}
function value(id) {
  const el = $(id), parsed = Number(el.value);
  if (!Number.isFinite(parsed)) return 0;
  const min = el.min === "" ? 0 : Number(el.min);
  const max = el.max === "" ? Number.MAX_SAFE_INTEGER : Number(el.max);
  return Math.min(max,Math.max(min,parsed));
}
function calculate() {
  const promo=value("promo"), renewal=value("renewal"), months=Math.max(1,value("duration"));
  const intro=Math.min(value("introMonths"),months), setup=value("setup"), extras=value("extras"), sites=Math.max(1,value("sites"));
  const introTotal=promo*intro*sites, renewalTotal=renewal*(months-intro)*sites;
  const extrasTotal=(extras*months+setup)*sites, total=introTotal+renewalTotal+extrasTotal;
  $("totalCost").textContent=format(total);
  $("durationLabel").textContent=months+" months";
  $("introTotal").textContent=format(introTotal);
  $("renewalTotal").textContent=format(renewalTotal);
  $("extrasTotal").textContent=format(extrasTotal);
  $("monthlyAvg").textContent=format(total/months);
  $("sitesValue").textContent=sites+(sites===1?" website":" websites");
  const max=Math.max(introTotal,renewalTotal,1);
  const introHeight=Math.max(4,Math.round(68*introTotal/max));
  const renewalHeight=Math.max(4,Math.round(68*renewalTotal/max));
  $("introBar").setAttribute("y",99-introHeight);
  $("introBar").setAttribute("height",introHeight);
  $("renewalBar").setAttribute("y",99-renewalHeight);
  $("renewalBar").setAttribute("height",renewalHeight);
  const range=$("sites"),pct=((sites-Number(range.min))/(Number(range.max)-Number(range.min)))*100;
  range.style.background=`linear-gradient(to right,#2563EB 0%,#2563EB ${pct}%,#E2E8F0 ${pct}%,#E2E8F0 100%)`;
  document.querySelectorAll(".currency-symbol").forEach(el=>{el.textContent=CURRENCY_META[state.currency].symbol;});
  return {promo,renewal,introMonths:intro,duration:months,setup,extras,sites,introTotal,renewalTotal,extrasTotal,total,monthlyAverage:total/months};
}
function switchCurrency(nextCurrency) {
  if (!CURRENCY_META[nextCurrency] || nextCurrency===state.currency) return;
  // Keep the user's entered monetary amounts equivalent when changing display currency.
  const toUSD={USD:1,EUR:1/0.92,GBP:1/0.79,INR:1/83.1,CAD:1/1.36,AUD:1/1.51};
  const factor=toUSD[state.currency]/toUSD[nextCurrency];
  moneyFields.forEach(id=>{const el=$(id);el.value=(Number(el.value||0)*factor).toFixed(2);});
  state.currency=nextCurrency;
  calculate();
}
function setTab(tab) {
  if (!PRESETS[tab]) return;
  state.tab=tab;
  document.querySelectorAll(".calc-tab").forEach(btn=>{
    const active=btn.dataset.tab===tab;
    btn.classList.toggle("active",active);
    btn.setAttribute("aria-selected",String(active));
    btn.tabIndex=active?0:-1;
  });
  const preset=PRESETS[tab];
  $("calc-title").textContent=preset.title;
  $("calc-description").textContent=preset.description;
  moneyFields.forEach(id=>{if (Object.hasOwn(preset,id)) $(id).value=preset[id];});
  calculate();
}
function exportEstimate() {
  const d=calculate(), rows=[
    ["HostCostCheck estimate",""],["Generated",new Date().toLocaleString()],["Currency",state.currency],
    ["Calculator type",state.tab],["Comparison period (months)",d.duration],["Number of websites",d.sites],
    ["Introductory monthly price",d.promo],["Standard renewal monthly price",d.renewal],
    ["Introductory term (months)",d.introMonths],["One-time setup cost",d.setup],["Monthly add-ons",d.extras],
    ["Introductory charges",d.introTotal.toFixed(2)],["Renewal charges",d.renewalTotal.toFixed(2)],
    ["Add-ons and setup",d.extrasTotal.toFixed(2)],["Estimated total",d.total.toFixed(2)],
    ["Monthly average",d.monthlyAverage.toFixed(2)],
    ["Disclaimer","Estimate only. Excludes taxes and costs not entered by the user. Verify current provider terms."]
  ];
  const csv=rows.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(",")).join("\r\n");
  const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
  const url=URL.createObjectURL(blob),anchor=document.createElement("a");
  anchor.href=url;anchor.download="hostcostcheck-estimate.csv";
  document.body.appendChild(anchor);anchor.click();anchor.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function initialize() {
  const missing=requiredIds.filter(id=>!$(id));
  if (missing.length) { console.error("HostCostCheck: missing required elements:",missing); return; }
  $("currency").addEventListener("change",event=>switchCurrency(event.target.value));
  allFields.forEach(id=>$(id).addEventListener("input",calculate));
  document.querySelectorAll(".calc-tab").forEach(btn=>btn.addEventListener("click",()=>setTab(btn.dataset.tab)));
  $("resetCalc").addEventListener("click",()=>{
    allFields.forEach(id=>{$(id).value=DEFAULTS[id];});
    state.currency="USD";$("currency").value="USD";setTab("hosting");
  });
  $("exportBtn").addEventListener("click",exportEstimate);
  const partner=$("partnerCta"),configured=!PARTNER_LINKS.topPickMain.includes("YOUR_AFFILIATE_ID");
  partner.href=configured?PARTNER_LINKS.topPickMain:"https://www.bluehost.com/";
  partner.textContent=configured?"View partner offer ↗":"Visit provider website ↗";
  partner.setAttribute("rel","nofollow sponsored noopener noreferrer");
  partner.setAttribute("target","_blank");
  $("year").textContent=new Date().getFullYear();
  calculate();
}
if (document.readyState==="loading") document.addEventListener("DOMContentLoaded",initialize,{once:true});
else initialize();
