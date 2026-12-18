/* HostCostCheck — resilient, client-side calculator. All estimates run locally. */
const PARTNER_LINKS = {
  topPickMain:"https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=hero_calc",
  topPickChoicePlus:"https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=choice_plus_upgrade",
  topPickPro:"https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=pro_tier_upgrade",
  topPickWoo:"https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=ecommerce_calc"
};
const CURRENCY_META = {
  USD:{locale:"en-US"},EUR:{locale:"de-DE"},GBP:{locale:"en-GB"},
  INR:{locale:"en-IN"},CAD:{locale:"en-CA"},AUD:{locale:"en-AU"}
};
/* Fixed reference rates are illustrative only, not live FX. */
const USD_PER_UNIT = {USD:1,EUR:1.087,GBP:1.266,INR:0.01203,CAD:0.735,AUD:0.662};
const DEFAULTS = {promo:2.95,renewal:11.99,introMonths:12,duration:36,setup:0,extras:3,sites:1};
const PRESETS = {
 hosting:{promo:2.95,renewal:11.99,setup:0,extras:3,title:"Compare hosting plans",description:"Enter the rates you’ve been quoted to reveal the long-term cost."},
 agency:{promo:9.99,renewal:15.99,setup:350,extras:5,title:"Agency vs. DIY cost estimate",description:"Compare an outsourced setup with your own hosting and ongoing costs."},
 ecommerce:{promo:12.99,renewal:29.99,setup:49,extras:12,title:"E-commerce hosting estimate",description:"Include the higher costs that can come with an online store."}
};
const state={tab:"hosting",currency:"USD"};
const $=id=>document.getElementById(id);
const moneyFields=["promo","renewal","setup","extras"];
const allFields=[...moneyFields,"introMonths","duration","sites"];
function format(amount){
 const currency=CURRENCY_META[state.currency]?state.currency:"USD";
 return new Intl.NumberFormat(CURRENCY_META[currency].locale,{style:"currency",currency,maximumFractionDigits:2}).format(Number.isFinite(amount)?amount:0);
}
function numeric(id,fallback=0){
 const el=$(id); if(!el)return fallback;
 const raw=el.value.trim(); if(raw==="")return 0;
 const n=Number(raw); if(!Number.isFinite(n))return fallback;
 const min=el.min!==""?Number(el.min):0, max=el.max!==""?Number(el.max):Number.MAX_SAFE_INTEGER;
 return Math.min(max,Math.max(min,n));
}
function setText(id,text){const el=$(id);if(el)el.textContent=text;}
function calculate(){
 const promo=numeric("promo"),renewal=numeric("renewal"),months=Math.max(1,numeric("duration",36));
 const intro=Math.min(numeric("introMonths",12),months),setup=numeric("setup"),extras=numeric("extras"),sites=Math.max(1,numeric("sites",1));
 const introTotal=promo*intro*sites,renewalTotal=renewal*(months-intro)*sites;
 const extrasTotal=(extras*months+setup)*sites,total=introTotal+renewalTotal+extrasTotal;
 const baseline=(renewal*months+extras*months+setup)*sites;
 const savings=baseline-total,average=total/months;
 setText("totalCost",format(total));setText("durationLabel",months+" months");
 setText("introTotal",format(introTotal));setText("renewalTotal",format(renewalTotal));
 setText("extrasTotal",format(extrasTotal));setText("monthlyAvg",format(average));
 setText("sitesValue",sites+(sites===1?" website":" websites"));
 setText("savingsValue",format(savings));setText("savingsCaption",savings>=0?"vs. renewal rate from month one":"intro rate is higher than the baseline");
 setText("baselineValue",format(baseline));
 const max=Math.max(introTotal,renewalTotal,1),ih=Math.max(2,Math.round(68*introTotal/max)),rh=Math.max(2,Math.round(68*renewalTotal/max));
 const ib=$("introBar"),rb=$("renewalBar");
 if(ib){ib.setAttribute("y",99-ih);ib.setAttribute("height",ih);}
 if(rb){rb.setAttribute("y",99-rh);rb.setAttribute("height",rh);}
 const range=$("sites");
 if(range){const pct=((sites-Number(range.min||1))/(Number(range.max||20)-Number(range.min||1)))*100;range.style.background=`linear-gradient(to right,#2563EB 0%,#2563EB ${pct}%,#E2E8F0 ${pct}%,#E2E8F0 100%)`;}
 document.querySelectorAll(".currency-symbol").forEach(el=>{el.textContent=({USD:"$",EUR:"€",GBP:"£",INR:"₹",CAD:"CA$",AUD:"A$"})[state.currency]||"$";});
 const heroSaving=$("heroSaving");if(heroSaving)heroSaving.textContent=format(Math.max(0,savings));
 return {promo,renewal,introMonths:intro,duration:months,setup,extras,sites,introTotal,renewalTotal,extrasTotal,total,baseline,savings,monthlyAverage:average,currency:state.currency};
}
function switchCurrency(next){
 if(!USD_PER_UNIT[next]||next===state.currency)return;
 const factor=USD_PER_UNIT[state.currency]/USD_PER_UNIT[next];
 moneyFields.forEach(id=>{const el=$(id);if(el)el.value=(numeric(id)*factor).toFixed(2);});
 state.currency=next;calculate();
}
function setTab(tab){
 const preset=PRESETS[tab];if(!preset)return;
 state.tab=tab;
 document.querySelectorAll(".calc-tab").forEach(btn=>{
  const active=btn.dataset.tab===tab;btn.classList.toggle("active",active);
  btn.setAttribute("aria-selected",String(active));btn.tabIndex=active?0:-1;
 });
 setText("calc-title",preset.title);setText("calc-description",preset.description);
 ["promo","renewal","setup","extras"].forEach(id=>{const el=$(id);if(el)el.value=preset[id];});
 calculate();
}
function exportEstimate(){
 const d=calculate();
 const rows=[
 ["HostCostCheck estimate",""],["Generated",new Date().toLocaleString()],["Currency",d.currency],
 ["Calculator type",state.tab],["Comparison period (months)",d.duration],["Number of websites",d.sites],
 ["Introductory monthly price",d.promo],["Standard renewal monthly price",d.renewal],
 ["Introductory term (months)",d.introMonths],["One-time setup cost",d.setup],["Monthly add-ons",d.extras],
 ["Introductory charges",d.introTotal.toFixed(2)],["Renewal charges",d.renewalTotal.toFixed(2)],
 ["Add-ons and setup",d.extrasTotal.toFixed(2)],["Estimated total",d.total.toFixed(2)],
 ["Monthly average",d.monthlyAverage.toFixed(2)],["Renewal-only baseline",d.baseline.toFixed(2)],
 ["Difference vs baseline",d.savings.toFixed(2)],["FX note","Display conversion uses fixed illustrative rates, not live exchange rates."],
 ["Disclaimer","Estimate only. Excludes taxes and costs not entered. Verify provider terms."]
 ];
 const csv=rows.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(",")).join("\r\n");
 const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="hostcostcheck-estimate.csv";document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function initialize(){
 const core=["promo","renewal","introMonths","duration","setup","extras","sites","totalCost","introTotal","renewalTotal","extrasTotal","monthlyAvg"];
 const missing=core.filter(id=>!$(id));
 if(missing.length){console.error("HostCostCheck calculator cannot initialize. Missing:",missing);return;}
 const currency=$("currency");
 if(currency)currency.addEventListener("change",e=>switchCurrency(e.target.value));
 allFields.forEach(id=>{const el=$(id);if(el){el.addEventListener("input",calculate);el.addEventListener("change",calculate);}});
 document.querySelectorAll(".calc-tab").forEach(btn=>btn.addEventListener("click",()=>setTab(btn.dataset.tab)));
 const reset=$("resetCalc");
 if(reset)reset.addEventListener("click",()=>{
  allFields.forEach(id=>{const el=$(id);if(el)el.value=DEFAULTS[id];});
  state.currency="USD";if(currency)currency.value="USD";setTab("hosting");
 });
 const exportButton=$("exportBtn");if(exportButton)exportButton.addEventListener("click",exportEstimate);
 const partner=$("partnerCta");
 if(partner){
  const url=PARTNER_LINKS.topPickMain,ready=url&&!url.includes("YOUR_AFFILIATE_ID");
  partner.href=ready?url:"https://www.bluehost.com/";
  partner.textContent=ready?"View partner offer ↗":"Visit provider website ↗";
  partner.rel="nofollow sponsored noopener noreferrer";partner.target="_blank";
 }
 setText("year",new Date().getFullYear());
 if(currency&&CURRENCY_META[state.currency])currency.value=state.currency;
 calculate();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initialize,{once:true});
else initialize();
