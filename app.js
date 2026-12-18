/* HostCostCheck: client-side calculator. No network requests are made. */
(() => {
  "use strict";
  const PARTNER_URL = "https://www.bluehost.com/";
  const CURRENCY = {
    USD:{locale:"en-US",symbol:"$"}, EUR:{locale:"de-DE",symbol:"€"},
    GBP:{locale:"en-GB",symbol:"£"}, INR:{locale:"en-IN",symbol:"₹"},
    CAD:{locale:"en-CA",symbol:"CA$"}, AUD:{locale:"en-AU",symbol:"A$"}
  };
  // Illustrative fixed conversion rates only; these are not live FX rates.
  const USD_PER_UNIT = {USD:1,EUR:1.087,GBP:1.266,INR:0.01203,CAD:0.735,AUD:0.662};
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
  const read = (id, fallback=0) => {
    const el=$(id); if(!el) return fallback;
    const n=Number(el.value);
    if(!Number.isFinite(n)) return fallback;
    const min=el.min!=="" ? Number(el.min) : 0;
    const max=el.max!=="" ? Number(el.max) : Number.MAX_SAFE_INTEGER;
    return Math.min(max,Math.max(min,n));
  };
  const write = (id,value) => { const el=$(id); if(el) el.textContent=String(value); };
  const format = amount => new Intl.NumberFormat(CURRENCY[state.currency].locale,{
    style:"currency",currency:state.currency,minimumFractionDigits:2,maximumFractionDigits:2
  }).format(Number.isFinite(amount)?amount:0);

  function calculate() {
    const promo=read("promo"), renewal=read("renewal");
    const months=Math.max(1,Math.round(read("duration",36)));
    const intro=Math.min(Math.max(0,Math.round(read("introMonths",12))),months);
    const setup=read("setup"), extras=read("extras"), sites=Math.max(1,Math.round(read("sites",1)));
    const introTotal=promo*intro*sites;
    const renewalTotal=renewal*(months-intro)*sites;
    const extrasTotal=(extras*months+setup)*sites;
    const total=introTotal+renewalTotal+extrasTotal;
    const baseline=(renewal*months+extras*months+setup)*sites;
    const savings=baseline-total;
    const average=total/months;
    write("totalCost",format(total));
    write("durationLabel",months+" months");
    write("introTotal",format(introTotal));
    write("renewalTotal",format(renewalTotal));
    write("extrasTotal",format(extrasTotal));
    write("monthlyAvg",format(average));
    write("baselineValue",format(baseline));
    write("savingsValue",format(savings));
    write("savingsCaption",savings>=0 ? "Compared with paying the renewal rate from month one." : "The introductory pricing entered is higher than the renewal-only baseline.");
    write("sitesValue",sites+(sites===1?" website":" websites"));
    const max=Math.max(introTotal,renewalTotal,1);
    const introHeight=Math.round(68*introTotal/max), renewalHeight=Math.round(68*renewalTotal/max);
    const introBar=$("introBar"), renewalBar=$("renewalBar");
    if(introBar){introBar.setAttribute("y",String(99-introHeight));introBar.setAttribute("height",String(introHeight));}
    if(renewalBar){renewalBar.setAttribute("y",String(99-renewalHeight));renewalBar.setAttribute("height",String(renewalHeight));}
    const range=$("sites");
    if(range){
      const min=Number(range.min||1),maxValue=Number(range.max||20);
      const pct=maxValue===min?0:((sites-min)/(maxValue-min))*100;
      range.style.background=`linear-gradient(to right,#2563EB 0%,#2563EB ${pct}%,#E2E8F0 ${pct}%,#E2E8F0 100%)`;
    }
    document.querySelectorAll(".currency-symbol").forEach(el=>el.textContent=CURRENCY[state.currency].symbol);
    const heroSaving=$("heroSaving"); if(heroSaving) heroSaving.textContent=format(Math.max(0,savings));
    return {promo,renewal,introMonths:intro,duration:months,setup,extras,sites,introTotal,renewalTotal,extrasTotal,total,baseline,savings,monthlyAverage:average,currency:state.currency};
  }
  function switchCurrency(next) {
    if(!CURRENCY[next] || next===state.currency) return;
    // Convert the entered values from the old display currency to the new one.
    const factor=USD_PER_UNIT[state.currency]/USD_PER_UNIT[next];
    moneyFields.forEach(id=>{const el=$(id);if(el)el.value=(read(id)*factor).toFixed(2);});
    state.currency=next;
    calculate();
  }
  function setTab(tab) {
    const preset=PRESETS[tab]; if(!preset) return;
    state.tab=tab;
    document.querySelectorAll(".calc-tab").forEach(btn=>{
      const active=btn.dataset.tab===tab;
      btn.classList.toggle("active",active);
      btn.setAttribute("aria-selected",String(active));
      btn.tabIndex=active?0:-1;
    });
    write("calc-title",preset.title);
    write("calc-description",preset.description);
    moneyFields.forEach(id=>{const el=$(id);if(el)el.value=preset[id];});
    calculate();
  }
  function exportEstimate() {
    const d=calculate();
    const rows=[
      ["HostCostCheck estimate",""],["Generated",new Date().toLocaleString()],["Currency",d.currency],
      ["Calculator type",state.tab],["Comparison period (months)",d.duration],["Number of websites",d.sites],
      ["Introductory monthly price",d.promo],["Standard renewal monthly price",d.renewal],
      ["Introductory term (months)",d.introMonths],["One-time setup cost",d.setup],["Monthly add-ons",d.extras],
      ["Introductory charges",d.introTotal.toFixed(2)],["Renewal charges",d.renewalTotal.toFixed(2)],
      ["Add-ons and setup",d.extrasTotal.toFixed(2)],["Estimated total",d.total.toFixed(2)],
      ["Monthly average",d.monthlyAverage.toFixed(2)],["Renewal-only baseline",d.baseline.toFixed(2)],
      ["Difference vs baseline",d.savings.toFixed(2)],["FX note","Fixed illustrative rates; not live exchange rates."],
      ["Disclaimer","Estimate only. Taxes and costs not entered are excluded."]
    ];
    const csv=rows.map(row=>row.map(cell=>'"'+String(cell).replace(/"/g,'""')+'"').join(",")).join("\r\n");
    const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="hostcostcheck-estimate.csv";document.body.appendChild(a);a.click();a.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function previewResults() {
    calculate();
    const panel=$("resultsPanel") || document.querySelector(".results-panel");
    if(panel){panel.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});panel.setAttribute("tabindex","-1");panel.focus({preventScroll:true});}
  }
  function initialize() {
    const currency=$("currency");
    if(currency) currency.addEventListener("change",()=>switchCurrency(currency.value));
    allFields.forEach(id=>{
      const el=$(id); if(!el) return;
      el.addEventListener("input",calculate);
      el.addEventListener("change",calculate);
    });
    document.querySelectorAll(".calc-tab").forEach(btn=>btn.addEventListener("click",()=>setTab(btn.dataset.tab)));
    const reset=$("resetCalc");
    if(reset) reset.addEventListener("click",()=>{
      allFields.forEach(id=>{const el=$(id);if(el)el.value=DEFAULTS[id];});
      state.currency="USD"; if(currency)currency.value="USD";
      setTab("hosting"); calculate();
    });
    const exportButton=$("exportBtn"); if(exportButton) exportButton.addEventListener("click",exportEstimate);
    const previewButton=$("previewBtn"); if(previewButton) previewButton.addEventListener("click",previewResults);
    const partner=$("partnerCta");
    if(partner){partner.href=PARTNER_URL;partner.target="_blank";partner.rel="nofollow sponsored noopener noreferrer";}
    write("year",new Date().getFullYear());
    if(currency) currency.value=state.currency;
    calculate();
    document.documentElement.classList.add("calculator-ready");
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",initialize,{once:true});
  else initialize();
})();
