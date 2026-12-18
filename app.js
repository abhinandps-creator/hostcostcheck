/* HostCostCheck — client-side calculator. Update partner IDs only after approval. */
const PARTNER_LINKS = {
  topPickMain: "https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=hero_calc",
  topPickChoicePlus: "https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=choice_plus_upgrade",
  topPickPro: "https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=pro_tier_upgrade",
  topPickWoo: "https://www.bluehost.com/track/YOUR_AFFILIATE_ID/?subId1=ecommerce_calc"
};
const CURRENCY_META = {
  USD:{locale:'en-US',symbol:'$',rate:1}, EUR:{locale:'de-DE',symbol:'€',rate:.92}, GBP:{locale:'en-GB',symbol:'£',rate:.79},
  INR:{locale:'en-IN',symbol:'₹',rate:83.1}, CAD:{locale:'en-CA',symbol:'CA$',rate:1.36}, AUD:{locale:'en-AU',symbol:'A$',rate:1.51}
};
const DEFAULTS={promo:2.95,renewal:11.99,introMonths:12,duration:36,setup:0,extras:3,sites:1};
const state={tab:'hosting',currency:'USD'};
const $=id=>document.getElementById(id);
const fields=['promo','renewal','introMonths','duration','setup','extras','sites'];
function number(id){const n=Number($(id).value);return Number.isFinite(n)?Math.max(0,n):0;}
function format(value){const meta=CURRENCY_META[state.currency];return new Intl.NumberFormat(meta.locale,{style:'currency',currency:state.currency,maximumFractionDigits:2}).format(value*meta.rate);}
function calc(){
  const promo=number('promo'),renewal=number('renewal'),intro=Math.min(number('introMonths'),number('duration')),
    months=number('duration'),setup=number('setup'),extras=number('extras'),sites=Math.max(1,number('sites'));
  const regular=Math.max(0,months-intro),introTotal=promo*intro*sites,renewalTotal=renewal*regular*sites,
    extrasTotal=(extras*months+setup)*sites,total=introTotal+renewalTotal+extrasTotal;
  $('totalCost').textContent=format(total);$('durationLabel').textContent=`${months} months`;
  $('introTotal').textContent=format(introTotal);$('renewalTotal').textContent=format(renewalTotal);$('extrasTotal').textContent=format(extrasTotal);
  $('monthlyAvg').textContent=format(total/months);$('sitesValue').textContent=`${sites} ${sites===1?'website':'websites'}`;
  const max=Math.max(introTotal,renewalTotal,1),h1=Math.max(4,Math.round(68*introTotal/max)),h2=Math.max(4,Math.round(68*renewalTotal/max));
  $('introBar').setAttribute('y',99-h1);$('introBar').setAttribute('height',h1);$('renewalBar').setAttribute('y',99-h2);$('renewalBar').setAttribute('height',h2);
  const pct=Math.round((number('sites')-1)/19*100);$('sites').style.background=`linear-gradient(to right,#2563EB 0%,#2563EB ${pct}%,#E2E8F0 ${pct}%,#E2E8F0 100%)`;
  document.querySelectorAll('.currency-symbol').forEach(el=>el.textContent=CURRENCY_META[state.currency].symbol);
  return {promo,renewal,introMonths:intro,duration:months,setup,extras,sites,introTotal,renewalTotal,extrasTotal,total,monthlyAverage:total/months};
}
function setTab(tab){
  state.tab=tab;document.querySelectorAll('.calc-tab').forEach(btn=>{const active=btn.dataset.tab===tab;btn.classList.toggle('active',active);btn.setAttribute('aria-selected',String(active));});
  const titles={hosting:['Compare hosting plans','Enter the rates you’ve been quoted to reveal the long-term cost.'],agency:['Agency vs. DIY cost estimate','Compare an outsourced setup with your own hosting and ongoing costs.'],ecommerce:['E-commerce hosting estimate','Include the higher costs that can come with an online store.']};
  $('calc-title').textContent=titles[tab][0];$('calc-description').textContent=titles[tab][1];
  if(tab==='agency'){$('promo').value=9.99;$('renewal').value=15.99;$('setup').value=350;$('extras').value=5;}
  else if(tab==='ecommerce'){$('promo').value=12.99;$('renewal').value=29.99;$('setup').value=49;$('extras').value=12;}
  else {$('promo').value=DEFAULTS.promo;$('renewal').value=DEFAULTS.renewal;$('setup').value=DEFAULTS.setup;$('extras').value=DEFAULTS.extras;}
  calc();
}
function exportEstimate(){
  const d=calc(),currency=state.currency,lines=[
    ['HostCostCheck estimate',''],['Generated',new Date().toLocaleString()],['Currency',currency],['Calculator type',state.tab],['Comparison period',`${d.duration} months`],['Number of websites',d.sites],
    ['Introductory monthly price',d.promo],['Standard renewal monthly price',d.renewal],['Introductory term (months)',d.introMonths],['One-time setup cost',d.setup],['Monthly add-ons',d.extras],
    ['Introductory charges',d.introTotal.toFixed(2)],['Renewal charges',d.renewalTotal.toFixed(2)],['Add-ons & setup',d.extrasTotal.toFixed(2)],['Estimated total',d.total.toFixed(2)],['Monthly average',d.monthlyAverage.toFixed(2)],
    ['Disclaimer','Estimate only. Excludes taxes and costs not entered by the user. Verify current provider terms.']
  ];
  const csv=lines.map(row=>row.map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const blob=new Blob([ '\uFEFF'+csv ],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='hostcostcheck-estimate.csv';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
}
$('currency').addEventListener('change',e=>{state.currency=e.target.value;calc();});
fields.forEach(id=>$(id).addEventListener('input',calc));
document.querySelectorAll('.calc-tab').forEach(btn=>btn.addEventListener('click',()=>setTab(btn.dataset.tab)));
$('resetCalc').addEventListener('click',()=>{fields.forEach(id=>$(id).value=DEFAULTS[id]);setTab('hosting');});
$('exportBtn').addEventListener('click',exportEstimate);
$('partnerCta').href=PARTNER_LINKS.topPickMain;
$('year').textContent=new Date().getFullYear();
calc();
