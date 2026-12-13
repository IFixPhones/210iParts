(function(){
  'use strict';
  var FB_CONFIG = {apiKey:"AIzaSyADty-4Af9uDsTSY5MDUr0pfDlSF3HS9DI", authDomain:"ifixphones-ca10e.firebaseapp.com", projectId:"ifixphones-ca10e", storageBucket:"ifixphones-ca10e.firebasestorage.app", messagingSenderId:"230387153893", appId:"1:230387153893:web:ddbdac71ff0b1c56284d0c"};
  var RECAPTCHA_KEY = '6LdHexcuAAAAADCVpbaYhNkujz-cz2o-S3rcdp7C';
  var PO_TOKEN = 'a5kkcfdzh96mzd9vvq56cof48ncp38', PO_USER = 'uku53twtd8174esng6mszeyofke9kh';
  var DEF = {name:'210 iParts', phone:'(210) 773-3548', pickup:'9055 Marbach Rd, Suite 105, San Antonio, TX 78245', hours:'Mon–Sat 10am–8pm · Sun 12–6pm', brand:'', warrantyDays:30,
    warranty:'30-day warranty on every screen for defects: no image, no touch, dead pixels or flicker that shows up in normal use. Not covered: cracks, pressure marks, lines or spots from damage, water damage, bent or torn flex cables, or a screen damaged during or after install. A covered screen gets store credit for what you paid. No swaps, no cash or card refunds. Test every screen before you install it.',
    tiers:[], cardPct:3, taxRate:8.25, seller:'UBRINGIFIX INC'};
  var S = {st:'loading', view:'home', grade:'all', series:'all', model:'', stockOnly:false, sort:'model', layout:'grid', q:'', cart:{}, items:[], pub:[], pubSet:{}, set:{}, photos:{g:{}, i:{}}, orders:[], claims:[], me:null, cert:null, user:null, dlv:'pickup', shipTo:null, rates:null, rateSvc:'', ratesKey:'', ratesBusy:false};
  var unsubs = [], shopUnsubs = [];

  /* ---------- helpers ---------- */
  function $(s, r){ return (r || document).querySelector(s); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function num(v){ return Number(v) || 0; }
  function r2(n){ return Math.round((Number(n) || 0) * 100 + 1e-9) / 100; }
  function rHE(n){ var c = n * 100, f = Math.floor(c), d = c - f; if (Math.abs(d - 0.5) < 1e-7) return (f % 2 === 0 ? f : f + 1) / 100; return Math.round(c) / 100; }
  function money(n){ n = r2(n); var a = Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (n < 0 ? '−$' : '$') + a; }
  function digits(s){ return String(s || '').replace(/\D/g, ''); }
  function fmtPhone(s){ var d = digits(s).slice(-10); return d.length === 10 ? '(' + d.slice(0,3) + ') ' + d.slice(3,6) + '-' + d.slice(6) : String(s || ''); }
  function telHref(s){ return 'tel:+1' + digits(s).slice(-10); }
  function toast(m){ var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function(){ t.classList.remove('on'); }, 2600); }
  function push(title, msg){ try { fetch('https://api.pushover.net/1/messages.json', {method:'POST', mode:'no-cors', body:new URLSearchParams({token:PO_TOKEN, user:PO_USER, title:title, message:msg, priority:'1', url:'https://ifixphones.net/tickets.html#wholesale', url_title:'Open Wholesale'})}).catch(function(){}); } catch(e) {} }
  function stop(){ unsubs.forEach(function(u){ try { u(); } catch(e) {} }); unsubs = []; }
  function stopShop(){ shopUnsubs.forEach(function(u){ try { u(); } catch(e) {} }); shopUnsubs = []; }
  function cfg(){ var o = {}, k; for (k in DEF) o[k] = DEF[k]; for (k in S.pubSet) if (S.pubSet[k] != null && S.pubSet[k] !== '') o[k] = S.pubSet[k]; for (k in S.set) if (S.set[k] != null && S.set[k] !== '') o[k] = S.set[k]; return o; }
  function dateStr(t){ return new Date(t).toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'}); }
  function authMsg(e){
    var c = (e && e.code) || '';
    if (/wrong-password|invalid-credential|user-not-found|invalid-login/.test(c)) return 'That email and password don’t match. Try again or reset your password.';
    if (/email-already-in-use/.test(c)) return 'That email already has an account. Sign in instead.';
    if (/weak-password/.test(c)) return 'Use a password with at least 8 characters.';
    if (/invalid-email/.test(c)) return 'Check the email address.';
    if (/too-many-requests/.test(c)) return 'Too many tries. Wait a few minutes and try again.';
    if (/network/.test(c)) return 'No internet connection. Check it and try again.';
    if (/operation-not-allowed/.test(c)) return 'Sign-up isn’t open yet. Call us at ' + cfg().phone + '.';
    return 'Something went wrong. Try again, or call ' + cfg().phone + '.';
  }
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- catalog data ---------- */
  function approved(){ return !!(S.me && S.me.status === 'approved'); }
  function list(){ return approved() ? S.items : S.pub; }
  function kind(i){ return i.grade === 'oled' ? 'oled' : i.grade === 'hard' ? 'hard' : 'incell'; }
  function QUAL(k){ return k === 'oled' ? 'Soft OLED' : k === 'hard' ? 'Hard OLED' : 'Incell LCD'; }
  function KIND(k){ return (k === 'oled' ? 'Soft OLED' : k === 'hard' ? 'Hard OLED' : 'Incell'); }
  function title(i){ return QUAL(kind(i)) + ' Assembly for ' + i.model; }
  var KORDER = {oled:0, hard:1, incell:2};
  function seriesOf(m){ var x = /iPhone (\d+)/.exec(m); if (x) return x[1]; if (/Air/.test(m)) return '17'; if (/iPhone X/.test(m)) return 'X'; return 'Other'; }
  var MODEL_ORDER = ['iPhone 18 Pro Max','iPhone 18 Pro','iPhone 17 Pro Max','iPhone 17 Pro','iPhone Air','iPhone 17','iPhone 17e','iPhone 16 Pro Max','iPhone 16 Pro','iPhone 16 Plus','iPhone 16','iPhone 16e','iPhone 15 Pro Max','iPhone 15 Pro','iPhone 15 Plus','iPhone 15','iPhone 14 Pro Max','iPhone 14 Pro','iPhone 14 Plus','iPhone 14','iPhone 13 Pro Max','iPhone 13 Pro','iPhone 13','iPhone 13 mini','iPhone 12 Pro Max','iPhone 12 Pro','iPhone 12','iPhone 12 mini','iPhone 11 Pro Max','iPhone 11 Pro','iPhone 11','iPhone XS Max','iPhone XS','iPhone XR','iPhone X'];
  function mrank(m){ var i = MODEL_ORDER.indexOf(m); return i < 0 ? 999 : i; }
  function shortModel(m){ return String(m || '').replace(/^iPhone\s*/, ''); }
  function sku(i){ var m = shortModel(i.model).replace(/ Pro Max/,'PM').replace(/ Plus/,'PL').replace(/ Pro/,'P').replace(/ mini/,'MN').replace(/Air/,'AIR').replace(/[^0-9A-Za-z]/g,'').toUpperCase(); return '210-' + m + '-' + (kind(i) === 'oled' ? 'OLED' : kind(i) === 'hard' ? 'HOLED' : 'INC'); }
  function itemById(id){ return list().filter(function(i){ return i.id === id; })[0]; }
  function liveItem(id){ return S.items.filter(function(x){ return x.id === id; })[0]; }
  function models(){ var o = {}; list().forEach(function(i){ o[i.model] = (o[i.model] || 0) + 1; }); return o; }
  function seriesList(){ var by = models(), g = {}; Object.keys(by).sort(function(a, b){ return mrank(a) - mrank(b); }).forEach(function(m){ var s = seriesOf(m); (g[s] = g[s] || []).push(m); }); return Object.keys(g).sort(function(a, b){ return (+b || 0) - (+a || 0); }).map(function(s){ return {s:s, models:g[s], by:by}; }); }
  function loadCart(){ try { S.cart = JSON.parse(localStorage.getItem('w210_cart_' + S.user.uid) || '{}') || {}; } catch(e) { S.cart = {}; } }
  function saveCart(){ try { localStorage.setItem('w210_cart_' + S.user.uid, JSON.stringify(S.cart)); } catch(e) {} }
  function cartLines(){ return Object.keys(S.cart).map(function(id){ var i = liveItem(id); return i && S.cart[id] > 0 ? {item:i, qty:Math.min(S.cart[id], Math.max(0, i.avail))} : null; }).filter(function(x){ return x && x.qty > 0; }); }
  function cartCount(){ return cartLines().reduce(function(a, l){ return a + l.qty; }, 0); }
  function exempt(){ return !!(S.me && S.me.taxExempt); }
  function credit(){ return r2(num(S.me && S.me.credit)); }
  function tiers(){ return (cfg().tiers || []).filter(function(t){ return t && t.n > 0 && t.pct > 0; }).sort(function(a, b){ return a.n - b.n; }); }
  function tierFor(n){ var p = 0; tiers().forEach(function(t){ if (n >= t.n) p = t.pct; }); return p; }
  function nextTier(n){ return tiers().filter(function(t){ return t.n > n; })[0]; }
  /* order math (any bulk deal applies to Soft OLED only, and only if one is set in Tickets) */
  /* sh = {fee, state} when shipping. Texas tax only on orders picked up or shipped to Texas; shipping is taxed with the screens. */
  function totals(lines, ex, sh){
    var sub = 0, oledSub = 0, oledQty = 0;
    lines.forEach(function(l){ var a = l.qty * l.price; sub += a; if (l.grade === 'oled') { oledSub += a; oledQty += l.qty; } });
    sub = r2(sub); oledSub = r2(oledSub);
    var pct = tierFor(oledQty), disc = pct ? rHE(oledSub * pct / 100) : 0, net = r2(sub - disc), fee = sh ? r2(Math.max(0, num(sh.fee))) : 0;
    var rate = (ex || (sh && sh.state && sh.state !== 'TX')) ? 0 : num(cfg().taxRate), tax = rate ? rHE((net + fee) * rate / 100) : 0, total = r2(net + fee + tax);
    return {sub:sub, oledQty:oledQty, oledSub:oledSub, pct:pct, disc:disc, net:net, shipFee:fee, rate:rate, tax:tax, total:total};
  }
  /* card price: same math as the shop's Square checkout */
  function cardExtra(T){ var p = num(cfg().cardPct); if (!p || !T.total) return 0; var fee = rHE(T.total * p / 100); if (!T.rate) return fee; return r2(fee + rHE((T.net + num(T.shipFee) + fee) * T.rate / 100) - T.tax); }
  function cardUnit(v){ var p = num(cfg().cardPct); if (!p) return v; var rate = exempt() ? 0 : num(cfg().taxRate); return r2(v + rHE((v + (rate ? rHE(v * rate / 100) : 0)) * p / 100)); }
  /* ---------- shipping and online payment (both off until they're set up in Tickets) ---------- */
  function fnLink(){ var u = String(cfg().fn || ''); return /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.twil\.io\/[A-Za-z0-9\/_-]*$/i.test(u) ? u : ''; }
  function shipOn(){ return cfg().shipOn === true && !!fnLink(); }
  function payOn(){ var c = cfg(); return c.payOn === true && !!fnLink() && /^[A-Za-z0-9_-]{6,80}$/.test(String(c.sqApp || '')) && /^[A-Za-z0-9_-]{6,40}$/.test(String(c.sqLoc || '')); }
  function acTok(){ try { return firebase.appCheck ? firebase.appCheck().getToken().then(function(r){ return (r && r.token) || ''; }, function(){ return ''; }) : Promise.resolve(''); } catch(e) { return Promise.resolve(''); } }
  function callFn(action, data){
    if (!fnLink() || !S.user) return Promise.reject(new Error('This isn’t available right now. Call ' + cfg().phone + '.'));
    return Promise.all([S.user.getIdToken(), acTok()]).then(function(r){
      return fetch(fnLink(), {method:'POST', body:new URLSearchParams({token:r[0], ac:r[1], action:action, data:JSON.stringify(data || {})})}).catch(function(){ var e = new Error('Couldn’t connect. Check your internet and try again.'); e.net = true; throw e; });
    }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if (!r.ok) { var e = new Error(j.error || 'Something went wrong. Try again.'); e.status = r.status; e.unsure = !!j.unsure; throw e; } return j; }); });
  }
  var SHIPF = [['name', 'Name', 60, 'name'], ['company', 'Shop name', 60, 'organization'], ['street1', 'Street address', 80, 'address-line1'], ['street2', 'Suite or unit (optional)', 60, 'address-line2'], ['city', 'City', 50, 'address-level2'], ['state', 'State', 2, 'address-level1'], ['zip', 'ZIP', 10, 'postal-code'], ['phone', 'Phone', 20, 'tel']];
  function shipTo(){
    if (!S.shipTo) {
      var saved = null; try { saved = JSON.parse(localStorage.getItem('w210_ship_' + S.user.uid) || 'null'); } catch(e) {}
      var me = S.me || {};
      S.shipTo = saved || {name:me.name || '', company:me.shop || '', street1:me.address || '', street2:'', city:me.city || '', state:'TX', zip:me.zip || '', phone:me.phone || ''};
    }
    return S.shipTo;
  }
  function shipState(){ return String(shipTo().state || '').trim().toUpperCase(); }
  function ratesKey(){ return cartCount() + '|' + SHIPF.map(function(f){ return String(shipTo()[f[0]] || '').trim().toLowerCase(); }).join('|'); }
  function pickedRate(){ if (S.dlv !== 'ship' || !S.rates || S.ratesKey !== ratesKey()) return null; return S.rates.filter(function(r){ return r.svc === S.rateSvc; })[0] || null; }
  function cartShip(){ if (!shipOn() || S.dlv !== 'ship') return null; var r = pickedRate(); return {fee:r ? r.price : 0, state:shipState()}; }
  function daysTxt(d){ d = num(d); return d ? (d === 1 ? '1 business day' : d + ' business days') : ''; }
  function getRates(){
    var t = shipTo(), err = drawer && $('#sh-err', drawer), miss = !t.name.trim() || !t.street1.trim() || !t.city.trim();
    var say = function(m){ if (err) err.textContent = m; };
    if (miss) return say('Fill in the name, street and city.');
    if (!/^[A-Za-z]{2}$/.test(String(t.state).trim())) return say('Use the 2-letter state, like TX.');
    if (!/^\d{5}(-\d{4})?$/.test(String(t.zip).trim())) return say('Use a 5-digit ZIP code.');
    var key = ratesKey(); S.ratesBusy = true; S.rates = null; S.rateSvc = ''; openCart(true);
    callFn('rates', {to:t, qty:cartCount()}).then(function(j){
      S.ratesBusy = false; S.rates = j.rates || []; S.ratesKey = key; S.rateSvc = S.rates.length ? S.rates[0].svc : '';
      try { localStorage.setItem('w210_ship_' + S.user.uid, JSON.stringify(t)); } catch(e) {}
      openCart(true); var r0 = drawer && $('#rates', drawer); if (r0) r0.scrollIntoView({block:'nearest'});
    }, function(e){ S.ratesBusy = false; openCart(true); var er = drawer && $('#sh-err', drawer); if (er) er.textContent = e.message; });
  }
  function shipHtml(){
    var t = shipTo(), busy = S.ratesBusy, fresh = S.rates && S.ratesKey === ratesKey();
    return '<div class="shipf"><p class="lbl">Ship to</p>' + SHIPF.map(function(f){ return '<div class="field' + (f[0] === 'state' ? ' half' : f[0] === 'zip' ? ' half r' : '') + '"><label for="sh-' + f[0] + '">' + f[1] + '</label><input id="sh-' + f[0] + '" data-sh="' + f[0] + '" maxlength="' + f[2] + '" autocomplete="shipping ' + f[3] + '"' + (f[0] === 'zip' || f[0] === 'phone' ? ' inputmode="' + (f[0] === 'zip' ? 'numeric' : 'tel') + '"' : '') + (f[0] === 'state' ? ' autocapitalize="characters"' : '') + ' value="' + esc(t[f[0]] || '') + '"></div>'; }).join('') +
      '<button class="btn ghost full" data-a="rates" style="margin-top:12px"' + (busy ? ' disabled' : '') + '>' + (busy ? 'Getting prices…' : fresh ? 'Update shipping options' : 'See shipping options') + '</button><div class="err" id="sh-err" role="alert"></div><div id="shiprates" aria-live="polite">' + ratesHtml() + '</div></div>';
  }
  function ratesHtml(){
    var fresh = S.rates && S.ratesKey === ratesKey();
    if (fresh) return S.rates.length ? '<div class="rates" id="rates" role="radiogroup" aria-label="Shipping options">' + S.rates.map(function(r){ return '<label class="ropt"><input type="radio" name="rate" data-a2="rate" value="' + esc(r.svc) + '"' + (r.svc === S.rateSvc ? ' checked' : '') + '><span><b>' + esc(r.carrier) + ' ' + esc(r.name) + '</b>' + (r.days ? '<small>About ' + daysTxt(r.days) + '</small>' : '') + '</span><em>' + money(r.price) + '</em></label>'; }).join('') + '</div><p class="hint">Ships after you pay. Shipping is charged once per order.</p>' : '';
    return S.rates ? '<p class="hint">You changed the address or cart. Get shipping options again.</p>' : '';
  }
  /* what's left to pay on a confirmed order */
  function dueOf(o){ var f = o.final || {}; return {due:num(f.due != null ? f.due : f.total), card:num(f.cardDue), credit:num(f.credit)}; }
  function isShip(o){ return !!(o.ship && o.ship.m === 'ship'); }
  function safeUrl(u){ u = String(u || ''); return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : ''; }
  var sqLoad = null;
  function loadSquare(){
    if (window.Square) return Promise.resolve();
    if (sqLoad) return sqLoad;
    sqLoad = new Promise(function(ok, no){ var sc = document.createElement('script'); sc.src = cfg().sqEnv === 'sandbox' ? 'https://sandbox.web.squarecdn.com/v1/square.js' : 'https://web.squarecdn.com/v1/square.js'; sc.onload = function(){ ok(); }; sc.onerror = function(){ sqLoad = null; no(new Error('Couldn’t load the card form. Check your internet and try again.')); }; document.head.appendChild(sc); });
    return sqLoad;
  }
  var LOCK = '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3H9z"/></svg>';
  var SQ_STYLE = {
    '.input-container': {borderColor:'#cfd3d8', borderRadius:'10px', borderWidth:'1.5px'},
    '.input-container.is-focus': {borderColor:'#0a66d8'},
    '.input-container.is-error': {borderColor:'#c9302c'},
    '.message-text': {color:'#6e6e73'}, '.message-icon': {color:'#6e6e73'},
    '.message-text.is-error': {color:'#c9302c'}, '.message-icon.is-error': {color:'#c9302c'},
    input: {fontSize:'16px', color:'#1d1d1f'}, 'input::placeholder': {color:'#8e8e93'}
  };
  function payBox(o){
    closeDlg();
    var c = cfg(), d = dueOf(o), f = o.final || {}, me = S.me || {}, el = document.createElement('div'), card = null, wallets = [], busy = false; dlg = el; el.className = 'scrim center';
    var items = (f.items || []).map(function(l){ return '<div><span>' + num(l.qty) + ' × ' + esc(l.model) + ' · ' + esc(l.label || '') + '</span></div>'; }).join('');
    el.innerHTML = '<div class="dlg paydlg" role="dialog" aria-modal="true" aria-labelledby="pay-h">' +
      '<div class="payhd"><div><div class="paysec">' + LOCK + ' Secure checkout</div><h2 id="pay-h">Order ' + esc(o.code) + '</h2></div><button class="x" data-close aria-label="Close">×</button></div>' +
      '<div class="paysum">' + items + (num(f.shipFee) ? '<div><span>Shipping' + (isShip(o) ? ' · ' + esc(o.ship.carrier) + ' ' + esc(o.ship.svcName) : '') + '</span></div>' : '') + (d.credit ? '<div class="ok"><span>Store credit used</span><span>' + money(-d.credit) + '</span></div>' : '') +
        '<div class="paytot"><span>Total<small>Card price, credit or debit. Tax included.</small></span><b>' + money(d.card) + '</b></div></div>' +
      '<div id="sq-wal" class="paywal" hidden><div id="sq-apay" class="apay" role="button" tabindex="0" aria-label="Pay with Apple Pay" hidden></div><div id="sq-gpay" hidden></div><div class="payor"><span>or pay with card</span></div></div>' +
      '<div id="sq-card" class="sqcard" aria-busy="true"><p class="hint">Loading secure card form…</p></div>' +
      '<button class="btn full paygo" id="pay-go" disabled>' + LOCK + ' Pay ' + money(d.card) + '</button><div class="err" id="pay-err" role="alert"></div>' +
      '<div class="paysq">' + LOCK + '<span>Payments are processed by <b>Square</b>. Your card details go straight to Square, never to 210 iParts.</span></div>' +
      (c.zelle ? '<p class="hint" style="text-align:center;margin-top:10px">Rather pay the cash price? Zelle <b>' + money(d.due) + '</b> to ' + esc(c.zelle) + ' with <b>' + esc(o.code) + '</b> in the memo.</p>' : '') + '</div>';
    document.body.appendChild(el);
    var err = $('#pay-err', el), go = $('#pay-go', el), goTxt = go.innerHTML;
    function cleanup(){ try { if (card) card.destroy(); } catch(x) {} wallets.forEach(function(w){ try { w.destroy(); } catch(x) {} }); }
    el.addEventListener('click', function(e){ if (!busy && (e.target === el || e.target.closest('[data-close]'))) { closeDlg(); cleanup(); } });
    // one path for card, Apple Pay and Google Pay: token → our server → Square
    function pay(getToken, label){
      if (busy) return;
      busy = true; go.disabled = true; go.textContent = 'Paying…'; err.textContent = '';
      getToken().then(function(r){
        if (!r || r.status !== 'OK') { if (r && r.status === 'Cancel') { var x = new Error(''); x.cancel = true; throw x; } var m = r && r.errors && r.errors[0] && r.errors[0].message; throw new Error(m ? 'Check your card details. ' + m : 'Check your card details and try again.'); }
        return callFn('pay', {orderId:o.id, method:'card', source:r.token});
      }).then(function(j){
        if (j.saved === false) firebase.firestore().doc('wsorders/' + o.id).update({payClaim:{id:String(j.paymentId), m:'card', at:Date.now()}}).catch(function(){});
        busy = false; closeDlg(); cleanup();
        toast('Paid ' + money(j.amount) + '. Thank you!');
        push('210 iParts paid online ' + o.code, ((S.me || {}).shop || '') + ' · ' + money(j.amount) + ' · ' + label);
      }).catch(function(e){
        busy = false; go.innerHTML = goTxt;
        if (e && e.cancel) { go.disabled = !card; return; }
        var unsure = e && (e.unsure || e.net || e.status >= 500) && !/card details/.test(e.message || '');
        if (unsure) { go.disabled = true; err.textContent = 'We couldn’t confirm the payment. Please don’t pay again yet. Check My orders in a minute, or call ' + c.phone + '.'; return; }
        go.disabled = !card; err.textContent = (e && e.message) || 'The payment didn’t go through. Try again.';
      });
    }
    loadSquare().then(function(){
      var sq = window.Square.payments(c.sqApp, c.sqLoc);
      // wallets show only where the phone or browser supports them; nothing breaks if they don't
      try { var req = sq.paymentRequest({countryCode:'US', currencyCode:'USD', total:{amount:d.card.toFixed(2), label:'210 iParts'}});
      sq.applePay(req).then(function(ap){ wallets.push(ap); var b = $('#sq-apay', el); b.hidden = false; $('#sq-wal', el).hidden = false;
        var go2 = function(){ pay(function(){ return ap.tokenize(); }, 'Apple Pay'); }; b.addEventListener('click', go2); b.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go2(); } }); }).catch(function(){});
      sq.googlePay(req).then(function(gp){ wallets.push(gp); var b = $('#sq-gpay', el); b.hidden = false; $('#sq-wal', el).hidden = false;
        return gp.attach('#sq-gpay', {buttonColor:'black', buttonSizeMode:'fill', buttonType:'pay'}).then(function(){ b.addEventListener('click', function(){ pay(function(){ return gp.tokenize(); }, 'Google Pay'); }); }); }).catch(function(){ var b = $('#sq-gpay', el); if (b) b.hidden = true; }); } catch(x) {}
      return sq.card({style:SQ_STYLE}).then(function(cd){ card = cd; $('#sq-card', el).innerHTML = ''; return cd.attach('#sq-card'); });
    }).then(function(){ $('#sq-card', el).removeAttribute('aria-busy'); go.disabled = false; }, function(e){ $('#sq-card', el).innerHTML = ''; err.textContent = (e && e.message && /internet/.test(e.message)) ? e.message : 'The card form didn’t load. Try again, or call ' + c.phone + '.'; });
    go.addEventListener('click', function(){
      if (!card) return;
      var nm = String(me.name || '').trim().split(/\s+/);
      pay(function(){ return card.tokenize({amount:d.card.toFixed(2), currencyCode:'USD', intent:'CHARGE', customerInitiated:true, sellerKeyedIn:false, billingContact:{givenName:nm[0] || '', familyName:nm.slice(1).join(' '), email:String(S.user.email || ''), countryCode:'US'}}); }, 'card');
    });
  }
  function priceHtml(v){ return '<div class="price">' + money(v) + '<small>cash / Zelle</small></div><div class="cprice">Card price ' + money(cardUnit(v)) + '</div>'; }
  function stockOf(i, locked){ var av = locked ? (i.inStock ? 5 : 0) : i.avail; return {av:av, html: av <= 0 ? '<span class="stock out">Out of stock</span>' : (!locked && av <= 3) ? '<span class="stock low">Low stock · ' + av + ' left</span>' : '<span class="stock">In stock</span>'}; }
  function count(fn){ return list().filter(fn).length; }

  /* product image: real photo if one was added in Tickets, else a clean render of a screen assembly */
  function safeImg(u){ u = String(u || ''); return /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(u) ? u : ''; }
  function photo(i){ var p = S.photos || {}; return safeImg((p.i && p.i[i.id]) || (p.g && p.g[kind(i)])); }
  function photoBack(i){ var p = S.photos || {}; return safeImg(p.g && p.g[kind(i) + '_b']); }
  function island(m){ return /iPhone (1[5-9]|2\d)|iPhone Air|14 Pro/.test(m) && !/1[67]e/.test(m); }
  function partArt(m){
    var big = /Pro Max|Plus/.test(m), mini = /mini/.test(m), w = big ? 100 : mini ? 80 : 92, h = big ? 182 : mini ? 160 : 174, x = 100 - w / 2, y = (196 - h) / 2, rx = mini ? 13 : 16, cx = x + w / 2;
    var cut = island(m) ? '<rect x="' + (cx - 14) + '" y="' + (y + 8) + '" width="28" height="9" rx="4.5" fill="#000" stroke="#33363d" stroke-width=".7"/>'
      : '<path d="M' + (cx - 23) + ' ' + (y + 2.5) + 'h46v4.5a6 6 0 0 1-6 6h-34a6 6 0 0 1-6-6z" fill="#000"/><circle cx="' + (cx + 10) + '" cy="' + (y + 7.5) + '" r="1.6" fill="#1b2a3d"/>';
    return '<svg viewBox="0 0 200 200" role="img" aria-label="' + esc(m) + ' screen assembly"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2e35"/><stop offset=".42" stop-color="#101114"/><stop offset="1" stop-color="#050506"/></linearGradient></defs>' +
      '<ellipse cx="' + cx + '" cy="' + (y + h + 3) + '" rx="' + (w * 0.55) + '" ry="3.5" fill="#000" opacity=".1"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="#1a1b1f"/>' +
      '<rect x="' + (x + 1.6) + '" y="' + (y + 1.6) + '" width="' + (w - 3.2) + '" height="' + (h - 3.2) + '" rx="' + (rx - 1.5) + '" fill="url(#pg)"/>' +
      '<path d="M' + (x + 2) + ' ' + (y + h * 0.42) + 'L' + (x + w * 0.72) + ' ' + (y + 2) + 'H' + (x + w - 2) + 'V' + (y + 16) + 'L' + (x + 2) + ' ' + (y + h * 0.62) + 'z" fill="#fff" opacity=".045"/>' + cut + '</svg>';
  }
  function pic(i){ var p = photo(i); return p ? '<img src="' + esc(p) + '" alt="' + esc(title(i)) + '" loading="lazy">' : partArt(i.model); }

  /* ---------- header ---------- */
  var ICON = {
    user:'<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="11" cy="7.5" r="3.6"/><path d="M3.8 19c1-3.6 3.8-5.4 7.2-5.4s6.2 1.8 7.2 5.4"/></svg>',
    box:'<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3.5 7.5L11 3.5l7.5 4v8L11 19.5l-7.5-4z"/><path d="M3.5 7.5L11 11.5l7.5-4M11 11.5v8"/></svg>',
    cart:'<svg width="24" height="22" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h9.4a1.5 1.5 0 0 0 1.5-1.1L22 7H6.2"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="18" cy="19" r="1.4"/></svg>',
    pick:'<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 9l8-5.5L19 9v9.5H3z"/><path d="M8.5 18.5v-5h5v5"/></svg>',
    test:'<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="6" y="2.5" width="10" height="17" rx="2.2"/><path d="M8.6 11l1.8 1.8 3.2-3.6"/></svg>',
    shield:'<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M11 2.5l7 2.8v5.4c0 4.3-3 7.4-7 8.8-4-1.4-7-4.5-7-8.8V5.3z"/></svg>',
    tag:'<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2.8 11.6V3.2h8.4l8 8-8.4 8.4z"/><circle cx="7.2" cy="7.6" r="1.4"/></svg>'
  };
  function header(){
    var c = cfg(), n = cartCount(), signed = S.st === 'in' || S.st === 'nodoc', first = String((S.me || {}).name || '').split(' ')[0];
    $('#tbr').innerHTML = '<a href="' + telHref(c.phone) + '">' + esc(c.phone) + '</a>' + (approved() ? '<button data-a="view" data-v="orders">My orders</button>' : '') +
      (signed ? '<span>' + (first ? 'Hi, ' + esc(first) : 'Signed in') + '</span><button data-a="signout">Sign out</button>' : '<button data-a="auth" data-v="signin">Sign in</button><button data-a="auth" data-v="apply">Create account</button>');
    var h;
    if (!signed) h = '<button class="hl" data-a="auth" data-v="signin">' + ICON.user + '<span class="t"><small>Wholesale</small><b>Sign in</b></span></button><button class="hl solid" data-a="auth" data-v="apply">Create account</button>';
    else if (approved()) h = '<button class="hl" data-a="view" data-v="account">' + ICON.user + '<span class="t"><small>' + esc(first || 'Account') + '</small><b>Account</b></span></button><button class="hl" data-a="view" data-v="orders">' + ICON.box + '<span class="t"><small>Track</small><b>Orders</b></span></button>' +
      '<button class="hl cartbtn" data-a="cart">' + ICON.cart + (n ? '<span class="n" aria-hidden="true">' + n + '</span>' : '') + '<span class="sr">Cart, </span><span class="t"><small>' + n + ' item' + (n === 1 ? '' : 's') + ' </small><b>' + money(totals(cartLines().map(lineOf), exempt()).net) + '</b></span></button>';
    else h = '<button class="hl" data-a="view" data-v="account">' + ICON.user + '<span class="t"><small>Waiting for approval</small><b>Account</b></span></button>';
    $('#hact').innerHTML = h;
    var on = function(v){ return S.navOn === v ? ' aria-current="true"' : ''; };
    $('#nav').innerHTML = '<div class="w"><button class="all" data-a="mega" aria-expanded="' + !!S.megaOn + '"' + on('all') + '><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12"/></svg>iPhone Screens ▾</button>' +
      '<button data-a="nav" data-v="oled"' + on('oled') + '>Soft OLED</button><button data-a="nav" data-v="hard"' + on('hard') + '>Hard OLED</button><button data-a="nav" data-v="incell"' + on('incell') + '>Incell LCD</button><button data-a="nav" data-v="quick"' + on('quick') + '>Quick Order</button><a href="terms.html#warranty">Warranty</a><button data-a="nav" data-v="help"' + on('help') + '>Help</button></div>' +
      '<div class="mega' + (S.megaOn ? ' on' : '') + '" id="mega"><div class="w">' + (seriesList().map(function(g){ return '<div><h5>iPhone ' + esc(g.s) + '</h5>' + g.models.map(function(m){ return '<button data-a="model" data-v="' + esc(m) + '">' + esc(m) + '</button>'; }).join('') + '</div>'; }).join('') || '<p class="hint">Screens are being added.</p>') +
      '<div><h5>Quality</h5><button data-a="nav" data-v="oled">Soft OLED</button><button data-a="nav" data-v="hard">Hard OLED</button><button data-a="nav" data-v="incell">Incell LCD</button><button data-a="nav" data-v="all">All screens</button></div></div></div>';
    var fp = $('#fpick'); if (fp) fp.textContent = c.pickup;
    var fh = $('#fhours'); if (fh) fh.textContent = c.hours;
    var fph = $('#fphone'); if (fph) { fph.textContent = 'Call ' + c.phone; fph.href = telHref(c.phone); }
    var fm = $('#fmap'); if (fm) fm.href = 'https://maps.google.com/?q=' + encodeURIComponent(c.pickup);
  }
  var menu = null;
  function openMenu(){
    closeMenu();
    var el = document.createElement('div'); el.className = 'mdrawer'; menu = el;
    el.innerHTML = '<div class="sc" data-close></div><nav class="pn" aria-label="Menu"><div style="display:flex;justify-content:space-between;align-items:center"><span class="logo"><b>210</b><i>i</i><span>Parts</span></span><button class="x" data-close aria-label="Close">×</button></div>' +
      '<h5>Shop</h5><button class="it" data-a="nav" data-v="all">All iPhone screens</button><button class="it" data-a="nav" data-v="oled">Soft OLED</button><button class="it" data-a="nav" data-v="hard">Hard OLED</button><button class="it" data-a="nav" data-v="incell">Incell LCD</button><button class="it" data-a="nav" data-v="quick">Quick order</button>' +
      seriesList().map(function(g){ return '<h5>iPhone ' + esc(g.s) + '</h5>' + g.models.map(function(m){ return '<button class="it" data-a="model" data-v="' + esc(m) + '">' + esc(m) + '</button>'; }).join(''); }).join('') +
      '<h5>Help</h5><a class="it" href="terms.html#warranty">Warranty</a><a class="it" href="terms.html">Terms of sale</a><button class="it" data-a="nav" data-v="help">Questions</button><a class="it" href="' + telHref(cfg().phone) + '">Call ' + esc(cfg().phone) + '</a></nav>';
    document.body.appendChild(el);
    el.addEventListener('click', function(e){ if (e.target.closest('[data-close]') || e.target.closest('[data-a]') || e.target.closest('a')) closeMenu(); });
  }
  function closeMenu(){ if (menu) { menu.remove(); menu = null; } }

  /* ---------- views ---------- */
  /* ---------- not open yet: everyone sees "Opening soon" except the owner's preview link ---------- */
  var PV = (function(){ try { var q = new URLSearchParams(location.search).get('preview'); if (q) return {t:q.slice(0, 80), url:true}; var s = localStorage.getItem('w210_pv'); return s ? {t:s.slice(0, 80), url:false} : null; } catch(e) { return null; } })();
  S.pvPending = !!PV; S.preview = false; S.pubLoaded = false;
  function hex(buf){ return Array.prototype.map.call(new Uint8Array(buf), function(b){ return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function checkPreview(){
    var ph = String(S.pubSet.ph || '');
    if (!PV || !/^[0-9a-f]{64}$/.test(ph) || !(window.crypto && crypto.subtle && window.TextEncoder)) { S.pvPending = false; S.preview = false; return; }
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(PV.t)).then(function(b){
      var ok = hex(b) === ph;
      try { if (ok) localStorage.setItem('w210_pv', PV.t); else if (!PV.url) localStorage.removeItem('w210_pv'); } catch(e) {}
      if (ok && PV.url) { PV.url = false; try { history.replaceState(null, '', location.pathname + location.hash); } catch(e) {} }
      S.pvPending = false; S.preview = ok; render();
    }, function(){ S.pvPending = false; S.preview = false; render(); });
  }
  function isLive(){ return S.pubSet.live === true; }
  function robots(no){ var m = document.querySelector('meta[name="robots"]'); if (no && !m) { m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); } else if (!no && m) m.remove(); }
  function soonView(){ var c = cfg(); return '<div class="soonw"><div class="logo"><b>210</b><i>i</i><span>Parts</span></div><h1>Opening soon</h1><p>Wholesale iPhone screens for repair shops in San Antonio.</p><p>Questions? Call or text <a href="' + telHref(c.phone) + '">' + esc(c.phone) + '</a>.</p></div>'; }
  function pvBar(on){ var e = document.getElementById('pvbar'); if (on && !e) { e = document.createElement('div'); e.id = 'pvbar'; e.setAttribute('role', 'status'); e.innerHTML = '<b>Preview</b> Only you can see this. It’s closed to everyone else.'; document.body.appendChild(e); } else if (!on && e) e.remove(); }
  function render(){
    var app = $('#app'), live = isLive();
    if (!S.pubLoaded || (!live && S.pvPending && !S.pubErr)) { document.body.classList.remove('soon'); header(); app.innerHTML = '<div class="w"><div class="grid" style="margin-top:30px">' + '<div class="skel"></div>'.repeat(4) + '</div></div>'; return; }
    if (S.pubErr && !live) { header(); app.innerHTML = '<div class="w">' + state('Couldn’t load', 'Check your internet connection and reload the page.') + '</div>'; return; }
    var closed = !live && !S.preview;
    document.body.classList.toggle('soon', closed); robots(!live); pvBar(!live && S.preview);
    if (closed) { closeDlg(); closeDrawer(); closeDetail(); closeMenu(); app.innerHTML = soonView(); return; }
    var tbl = $('#tbl'), fsh = $('#fship'), so = shipOn(); if (tbl) tbl.textContent = 'Wholesale for repair shops · ' + (so ? 'Pickup or shipping' : 'Pickup only') + ' · San Antonio, TX'; if (fsh) fsh.textContent = 'Wholesale iPhone screens for repair shops. ' + (so ? 'Pickup in San Antonio or shipping across the US.' : 'Pickup only.');
    header();
    if (S.st === 'loading') { app.innerHTML = '<div class="w"><div class="grid" style="margin-top:30px">' + '<div class="skel"></div>'.repeat(4) + '</div></div>'; return; }
    if (S.st === 'nodb') { app.innerHTML = '<div class="w">' + state('Couldn’t load', 'Check your internet connection and reload the page.') + '</div>'; return; }
    if (S.st === 'nodoc') { app.innerHTML = '<div class="w"><div class="state" style="text-align:left"><h2>Finish your application</h2><p>We need a few details about your shop.</p>' + applyFields(true) + '</div></div>'; return; }
    var me = S.me || {};
    if (S.view === 'account' && S.st === 'in') { app.innerHTML = accountView(); return; }
    if (S.st === 'in' && (me.status === 'declined' || me.status === 'off')) { app.innerHTML = '<div class="w">' + state('Wholesale access is off', 'This account can’t see wholesale prices right now. Call or text ' + esc(cfg().phone) + ' if you think this is a mistake.', '<button class="btn ghost" style="margin-top:14px" data-a="signout">Sign out</button>') + '</div>'; return; }
    var pend = S.st === 'in' && me.status === 'pending' ? '<div class="w"><div class="notice"><b>' + esc(me.shop) + ' is waiting for approval.</b> We usually review new shops within one business day and will reach out at ' + esc(fmtPhone(me.phone)) + '. Prices show once you’re approved.' + certNudge() + '</div></div>' : '';
    if (S.view === 'orders' && approved()) { app.innerHTML = ordersView(); return; }
    if (S.view === 'catalog') { app.innerHTML = pend + catalogView(); return; }
    app.innerHTML = pend + homeView();
  }
  function certNudge(){
    if (exempt()) return '';
    if (S.cert) return ' We have your resale certificate.';
    return ' Buying tax-exempt? Upload your Texas Resale Certificate in <button class="link" data-a="view" data-v="account">your account</button>.';
  }
  function state(h, p, extra){ return '<div class="state"><h2>' + h + '</h2><p>' + p + '</p>' + (extra || '') + '</div>'; }
  function homeView(){
    var c = cfg(), h = '', L = list();
    if (approved()) {
      var open = S.orders.filter(function(o){ return ['new','confirmed','ready'].indexOf(o.status) > -1; }).length;
      h += '<section class="welcome"><div class="w"><div><h1>' + esc(S.me.shop || 'Welcome back') + '</h1><p>' + (exempt() ? 'Tax-exempt account' : 'Sales tax ' + num(c.taxRate) + '% · upload a resale certificate to buy tax-exempt') + '</p></div><div class="st"><div><b>' + L.filter(function(i){ return i.avail > 0; }).length + '</b><span>Screens in stock</span></div><div><b>' + open + '</b><span>Open orders</span></div><div><button class="btn" data-a="nav" data-v="quick">Quick order</button></div></div></div></section>';
    } else {
      h += '<section class="hero"><div class="w"><div><h1>Wholesale iPhone screens for repair shops.</h1><p>Aftermarket Soft OLED, Hard OLED and Incell screens for iPhone X to 17, stocked in San Antonio. Most in-stock orders are ready the same day.</p><div class="cta">' + (S.st === 'in' ? '' : '<button class="btn" data-a="auth" data-v="apply">Create wholesale account</button>') + '<button class="btn ghost" data-a="nav" data-v="all">Browse screens</button></div></div>' +
        '<div class="trust"><div>' + ICON.pick + '<b>Same-day pickup</b><span>On in-stock orders placed during open hours.</span></div><div>' + ICON.test + '<b>Test before you pay</b><span>Check every screen at the counter.</span></div><div>' + ICON.shield + '<b>' + num(c.warrantyDays) + '-day warranty</b><span>On every screen, for defects.</span></div><div>' + ICON.tag + '<b>Tax-exempt</b><span>With your Texas resale certificate.</span></div></div></div></section>';
    }
    var ser = seriesList();
    h += '<section class="sec"><div class="w"><div class="shead"><h2>Shop by model</h2><button class="more" data-a="nav" data-v="all">All screens ›</button></div>' +
      (ser.length ? '<div class="series">' + ser.map(function(g){ return '<div class="box"><h3>iPhone ' + esc(g.s) + ' series</h3>' + g.models.map(function(m){ return '<button data-a="model" data-v="' + esc(m) + '"><span>' + esc(m) + '</span><i>' + g.by[m] + '</i></button>'; }).join('') + '</div>'; }).join('') + '</div>' : '<div class="empty" style="padding:30px"><p>Screens are being added. Check back soon.</p></div>') + '</div></section>';
    h += '<section class="sec"><div class="w"><div class="shead"><h2>Shop by quality</h2></div><div class="quals">' +
      '<button class="qual" data-a="nav" data-v="oled"><div><h3>Soft OLED</h3><p>Flexible OLED panel. Thin, bright, deep blacks.</p></div><span class="go">' + count(function(i){ return kind(i) === 'oled'; }) + ' screens ›</span></button>' +
      '<button class="qual" data-a="nav" data-v="hard"><div><h3>Hard OLED</h3><p>Rigid OLED panel. Real OLED color for less.</p></div><span class="go">' + count(function(i){ return kind(i) === 'hard'; }) + ' screens ›</span></button>' +
      '<button class="qual" data-a="nav" data-v="incell"><div><h3>Incell LCD</h3><p>LCD with built-in touch. The budget repair option.</p></div><span class="go">' + count(function(i){ return kind(i) === 'incell'; }) + ' screens ›</span></button></div></div></section>';
    var top = L.filter(function(i){ return approved() ? i.avail > 0 : i.inStock; }).sort(function(a, b){ return mrank(a.model) - mrank(b.model) || KORDER[kind(a)] - KORDER[kind(b)]; }).slice(0, 8);
    if (top.length) h += '<section class="sec"><div class="w"><div class="shead"><h2>In stock now</h2><button class="more" data-a="nav" data-v="all">View all ›</button></div><div class="grid">' + top.map(function(i){ return card(i, !approved()); }).join('') + '</div></div></section>';
    if (!approved()) h += '<section class="sec"><div class="w"><div class="shead"><h2>How wholesale works</h2></div><div class="how"><div><span class="n">1</span><b>Create an account</b><span>Tell us about your shop. About a minute.</span></div><div><span class="n">2</span><b>Get approved</b><span>We usually check new shops within one business day.</span></div><div><span class="n">3</span><b>Order and pick up</b><span>Pay with Zelle, cash or card at pickup.</span></div></div></div></section>';
    h += '<section class="sec" id="help"><div class="w"><div class="shead"><h2>Questions</h2></div><div class="faq">' + faqs().map(function(f){ return '<details><summary>' + esc(f[0]) + '</summary><p>' + f[1] + '</p></details>'; }).join('') + '</div></div></section>';
    return h;
  }
  function faqs(){
    var c = cfg(), t = tiers(), out = [
      ['Who can buy?', 'Repair shops and phone businesses. Create an account with your shop details. We usually review new shops within one business day.'],
      ['Are these original Apple parts?', 'No. All screens are aftermarket parts, not made by Apple. After install, iPhone may show a message that it can’t verify the display. That’s normal for non-Apple screens.'],
      ['Soft OLED, Hard OLED or Incell?', 'Soft OLED is the closest to the original screen: thin, bright and flexible. Hard OLED has real OLED color and deep blacks, but the panel is rigid and a little thicker, and it costs less. Incell is an LCD with touch built in. It’s the budget option, and it isn’t as bright or sharp as OLED.'],
      shipOn() ? ['Do you ship?', 'Yes, anywhere in the US. Choose <b>Ship to me</b> in your cart to see live USPS, UPS and FedEx prices, and pick the one you want. We ship after your payment clears. Shipped orders to Texas are taxed, including shipping. Out of state, no Texas tax.'] : ['Do you ship?', 'Not right now. Orders are pickup only at ' + esc(c.pickup) + ', so you can test your screens at the counter.'],
      ['How do I pay?', (payOn() ? 'After we confirm your order, pay online by card from My orders, or at pickup' : 'At pickup') + ', with cash, Zelle or card. Every screen shows two prices: the card price, and a lower price for cash or Zelle. The card price is the same for credit and debit cards. For Zelle, we hand over the order once the payment shows in our bank.'],
      ['Can I buy tax-exempt?', 'Yes, with a Texas sales tax permit. Upload a signed Texas Resale Certificate (Form 01-339) in your account, with the seller as <b>' + esc(c.seller) + ', ' + esc(c.pickup) + '</b>. Once we check it, your orders are tax-exempt.'],
      ['Can I return or exchange a screen?', 'No. Sales are final, including if you order the wrong model. The only exceptions are the warranty, and if we hand you the wrong screen. Tell us within 3 days and bring it back unused with the film on.'],
      ['Does store credit expire?', 'No, it never expires. It stays on your shop’s account and comes off your next order when we confirm it.'],
      ['What’s the warranty?', esc(c.warranty)],
      ['What if a screen is bad?', 'Report it from My orders within ' + num(c.warrantyDays) + ' days, then bring it in. We test it. If it’s covered, you get store credit for what you paid for that screen, to use on your next order. We don’t swap screens or give cash or card refunds.']
    ];
    if (t.length) out.splice(3, 0, ['Is there a bulk discount?', 'On Soft OLED screens in one order: ' + t.map(function(x){ return x.n + '+ gets ' + x.pct + '% off'; }).join(', ') + '. Hard OLED and Incell screens aren’t included.']);
    return out;
  }
  function filtered(){
    var q = S.q.toLowerCase().trim();
    var r = list().filter(function(i){
      var k = kind(i);
      if (S.grade !== 'all' && k !== S.grade) return false;
      if (S.series !== 'all' && seriesOf(i.model) !== S.series) return false;
      if (S.model && i.model !== S.model) return false;
      if (S.stockOnly && !(approved() ? i.avail > 0 : i.inStock)) return false;
      if (q) { var hay = (title(i) + ' ' + shortModel(i.model) + ' ' + KIND(k) + ' ' + QUAL(k) + ' ' + sku(i) + ' screen lcd display assembly').toLowerCase(); if (!q.split(/\s+/).every(function(w){ return hay.indexOf(w) > -1; })) return false; }
      return true;
    });
    r.sort(function(a, b){
      if (approved() && S.sort === 'plh') return a.price - b.price;
      if (approved() && S.sort === 'phl') return b.price - a.price;
      return mrank(a.model) - mrank(b.model) || KORDER[kind(a)] - KORDER[kind(b)];
    });
    return r;
  }
  function catalogView(){
    var L = list(), items = filtered(), locked = !approved();
    var ttl = S.model ? S.model + ' Screens' : S.grade === 'oled' ? 'Soft OLED Screens' : S.grade === 'hard' ? 'Hard OLED Screens' : S.grade === 'incell' ? 'Incell LCD Screens' : S.series !== 'all' ? 'iPhone ' + S.series + ' Series Screens' : S.q ? 'Results for “' + esc(S.q) + '”' : 'iPhone Screens';
    var crumb = '<div class="crumb"><button data-a="home">Home</button><span>›</span><button data-a="nav" data-v="all">iPhone Screens</button>' + (S.model ? '<span>›</span><button data-a="series" data-v="' + seriesOf(S.model) + '">iPhone ' + seriesOf(S.model) + ' series</button><span>›</span><span>' + esc(S.model) + '</span>' : S.grade !== 'all' ? '<span>›</span><span>' + QUAL(S.grade) + '</span>' : S.series !== 'all' ? '<span>›</span><span>iPhone ' + esc(S.series) + ' series</span>' : '') + '</div>';
    var opt = function(a, v, label, on, n){ return '<button class="opt" data-a="' + a + '" data-v="' + v + '" aria-pressed="' + on + '">' + label + (n != null ? '<i>' + n + '</i>' : '') + '</button>'; };
    var ser = ['all'].concat(seriesList().map(function(g){ return g.s; }));
    var side = '<aside class="side" aria-label="Filters">' +
      '<div class="fbox"><h4>Quality</h4><div class="in">' + opt('grade','all','All screens',S.grade==='all',L.length) + opt('grade','oled','Soft OLED',S.grade==='oled',count(function(i){ return kind(i)==='oled'; })) + opt('grade','hard','Hard OLED',S.grade==='hard',count(function(i){ return kind(i)==='hard'; })) + opt('grade','incell','Incell LCD',S.grade==='incell',count(function(i){ return kind(i)==='incell'; })) + '</div></div>' +
      '<div class="fbox ser"><h4>Model</h4><div class="in">' + ser.map(function(s){ return opt('series', s, s === 'all' ? 'All models' : 'iPhone ' + s + ' series', S.series === s && !S.model); }).join('') + '</div></div>' +
      '<div class="fbox"><h4>Availability</h4><div class="in"><label class="tog"><input type="checkbox" data-a="stockonly"' + (S.stockOnly ? ' checked' : '') + '> In stock only</label></div></div>' +
      '</aside>';
    var tools = '<div class="tools"><div><h1>' + ttl + '</h1><div class="count">' + items.length + ' product' + (items.length === 1 ? '' : 's') + (locked ? ' · sign in for wholesale prices' : '') + '</div></div><div class="tright">' +
      (approved() ? '<select class="sel" data-a="sort" aria-label="Sort"><option value="model"' + (S.sort==='model'?' selected':'') + '>Newest model</option><option value="plh"' + (S.sort==='plh'?' selected':'') + '>Price: low to high</option><option value="phl"' + (S.sort==='phl'?' selected':'') + '>Price: high to low</option></select>' : '') +
      '<div class="vt" role="group" aria-label="View"><button data-a="layout" data-v="grid" aria-pressed="' + (S.layout==='grid') + '">Grid</button><button data-a="layout" data-v="list" aria-pressed="' + (S.layout==='list') + '">List</button></div></div></div>';
    var body;
    if (cfg().closed) body = '<div class="empty"><h3>Ordering is paused right now.</h3><p>Call or text ' + esc(cfg().phone) + ' for screens today.</p></div>';
    else if (!L.length) body = '<div class="empty"><h3>Screens are being added.</h3><p>' + (approved() ? 'Check back shortly.' : 'Create an account now so you’re ready to order.') + '</p></div>';
    else if (!items.length) body = '<div class="empty"><h3>No matches</h3><p>Try another filter or a shorter search, like “14 Pro”.</p></div>';
    else if (S.layout === 'list') body = listView(items, locked);
    else body = '<div class="grid">' + items.map(function(i){ return card(i, locked); }).join('') + '</div>';
    return '<div class="w">' + crumb + '<div class="catalog">' + side + '<div style="min-width:0">' + tools + (approved() ? dealNote() : '') + body + '</div></div></div>';
  }
  function dealNote(){
    var t = tiers(); if (!t.length) return '';
    var n = cartLines().reduce(function(a, l){ return a + (kind(l.item) === 'oled' ? l.qty : 0); }, 0), p = tierFor(n), nx = nextTier(n);
    return '<div class="notice" style="margin:0 0 14px">' + (p ? '<b>' + p + '% off</b> your ' + n + ' Soft OLED screens.' + (nx ? ' Add ' + (nx.n - n) + ' more for ' + nx.pct + '% off.' : '') : '<b>Bulk discount:</b> ' + t.map(function(x){ return x.pct + '% off ' + x.n + '+'; }).join(' · ') + ' Soft OLED screens in one order.') + '</div>';
  }
  function buyBox(i, locked){
    var s = stockOf(i, locked);
    if (locked) return S.st === 'in' ? '<span class="lockp dim">Price after approval</span>' : '<button class="lockp" data-a="auth" data-v="signin">Sign in for price</button>';
    var n = S.cart[i.id] || 0;
    return priceHtml(i.price) + '<div class="buy">' + (n ? '<div class="qty"><button data-a="q" data-id="' + esc(i.id) + '" data-v="-1" aria-label="One less">−</button><b>' + n + '</b><button data-a="q" data-id="' + esc(i.id) + '" data-v="1" aria-label="One more"' + (n >= i.avail ? ' disabled' : '') + '>+</button></div><button class="add in" data-a="cart">In cart ›</button>'
      : '<button class="add" data-a="q" data-id="' + esc(i.id) + '" data-v="1"' + (s.av <= 0 ? ' disabled' : '') + '>' + (s.av <= 0 ? 'Out of stock' : 'Add to cart') + '</button>') + '</div>';
  }
  function card(i, locked){
    var k = kind(i), s = stockOf(i, locked);
    return '<article class="card"><button class="thumb" data-a="detail" data-id="' + esc(i.id) + '" aria-label="Details for ' + esc(title(i)) + '">' + pic(i) + '</button>' +
      '<div class="cbody"><div class="q ' + k + '">' + QUAL(k) + '</div><button class="ttl" data-a="detail" data-id="' + esc(i.id) + '">' + esc(title(i)) + '</button><div class="sku">SKU ' + sku(i) + '</div>' + s.html + buyBox(i, locked) + '</div></article>';
  }
  function listView(items, locked){
    var rows = items.map(function(i){
      var k = kind(i), s = stockOf(i, locked), n = S.cart[i.id] || 0;
      return '<tr><td><button class="mini" data-a="detail" data-id="' + esc(i.id) + '" aria-label="Details">' + pic(i) + '</button></td>' +
        '<td class="nm"><b>' + esc(title(i)) + '</b><span>' + QUAL(k) + ' · SKU ' + sku(i) + '</span></td><td class="hide-s">' + s.html + '</td>' +
        '<td style="text-align:right">' + (locked ? '—' : '<b>' + money(i.price) + '</b><div class="t2">Card ' + money(cardUnit(i.price)) + '</div>') + '</td>' +
        '<td style="text-align:right">' + (locked ? '' : '<input class="qin" type="number" min="0" max="' + Math.max(0, i.avail) + '" inputmode="numeric" data-q="' + esc(i.id) + '" value="' + (n || '') + '" placeholder="0"' + (s.av <= 0 ? ' disabled' : '') + ' aria-label="Quantity for ' + esc(title(i)) + '">') + '</td></tr>';
    }).join('');
    return '<table class="qtable"><thead><tr><th></th><th>Product</th><th class="hide-s">Stock</th><th style="text-align:right">Cash / Zelle</th><th style="text-align:right">Qty</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      (locked ? '<div class="qbar"><span class="hint" style="margin:0">Sign in to see prices and order by quantity.</span>' + (S.st === 'in' ? '' : '<button class="btn" data-a="auth" data-v="signin">Sign in</button>') + '</div>'
        : '<div class="qbar"><span id="qsum" class="hint" style="margin:0">' + cartCount() + ' items in cart · ' + money(totals(cartLines().map(lineOf), exempt()).net) + '</span><button class="btn" data-a="cart">View cart</button></div>');
  }
  function lineOf(l){ return {id:l.item.id, model:l.item.model, grade:kind(l.item), label:KIND(kind(l.item)), price:l.item.price, qty:l.qty}; }

  /* ---------- orders ---------- */
  var ST = {new:'Sent', confirmed:'Confirmed', ready:'Ready for pickup', done:'Picked up', cancelled:'Cancelled'};
  function stOf(o){ if (!isShip(o)) return ST[o.status] || o.status; if (o.status === 'done') return 'Shipped'; if (o.status === 'confirmed' || o.status === 'ready') return o.paid ? 'Paid · packing' : o.payClaim ? 'Paid' : 'Confirmed · pay now'; return ST[o.status] || o.status; }
  function payNote(o){
    if (['confirmed', 'ready'].indexOf(o.status) < 0) return '';
    var c = cfg(), d = dueOf(o), p = o.paid;
    if (p) return '<p class="readynote">Paid ' + money(p.amount) + (p.card && p.card.last4 ? ' · ' + esc(p.card.brand || 'Card') + ' ····' + esc(p.card.last4) : p.meth ? ' · ' + esc(p.meth) : '') + '. ' + (isShip(o) ? 'We’re packing it. You’ll see tracking here.' : 'Nothing to pay at pickup.') + '</p>';
    if (o.payClaim) return '<p class="readynote">Payment received. We’re confirming it with the bank.</p>';
    if (!payOn() && !isShip(o)) return '';
    if (o.final && o.final.due != null && !(d.due > 0)) return '<p class="readynote">Your store credit covers this order. Nothing to pay.</p>';
    var card = payOn() && d.card > 0;
    return '<div class="paybox">' + (o.payIssue ? '<p class="err" style="margin:0 0 8px">' + esc(o.payIssue) + '</p>' : '') + '<div class="ordl" style="color:var(--ink)"><span>Due' + (d.credit ? ' after ' + money(d.credit) + ' store credit' : '') + '</span><span><b>' + money(d.due) + '</b> cash price</span></div>' +
      (card ? '<button class="btn full" data-a="pay" data-id="' + esc(o.id) + '" style="margin-top:8px">Pay ' + money(d.card) + ' by card</button><p class="hint" style="margin-top:6px;text-align:center">' + LOCK + ' Secure checkout, processed by Square</p>' : '') +
      (c.zelle ? '<p class="hint" style="margin-top:8px">' + (card ? 'Or ' : '') + 'Zelle ' + money(d.due) + ' to <b>' + esc(c.zelle) + '</b> with <b>' + esc(o.code) + '</b> in the memo. We mark it paid once we see it.</p>' : (card ? '' : '<p class="hint">Call ' + esc(c.phone) + ' to pay.</p>')) + '</div>';
  }
  function shipNote(o){
    if (!isShip(o)) return '';
    var t = o.ship.to || {}, sp = o.shipped;
    if (sp) { var tu = safeUrl(sp.track); return '<p class="readynote">Shipped ' + esc(sp.carrier || '') + ' ' + esc(sp.name || '') + (sp.tracking ? ' · ' + (tu ? '<a href="' + esc(tu) + '" target="_blank" rel="noopener">Track ' + esc(sp.tracking) + '</a>' : esc(sp.tracking)) : '') + '</p>'; }
    return '<p class="hint" style="margin-top:6px">Ship to ' + esc(t.company || t.name) + ', ' + esc(t.city) + ', ' + esc(t.state) + ' · ' + esc(o.ship.carrier) + ' ' + esc(o.ship.svcName) + '</p>';
  }
  function ordersView(){
    var h = '<div class="w page"><div class="crumb"><button data-a="home">Home</button><span>›</span><span>My orders</span></div><h1>My orders</h1>';
    if (!S.orders.length) return h + '<div class="empty"><h3>No orders yet</h3><p>Add screens to your cart and send your first order.</p><button class="btn" style="margin-top:14px" data-a="nav" data-v="all">Shop screens</button></div></div>';
    var c = cfg();
    return h + '<div class="orders">' + S.orders.map(function(o){
      var d = new Date(o.createdAt), tt = o.final || o, open = ['new','confirmed','ready'].indexOf(o.status) > -1;
      var inWarr = o.status === 'done' && o.doneAt && Date.now() - o.doneAt < num(c.warrantyDays) * 864e5;
      var cl = S.claims.filter(function(x){ return x.orderId === o.id; });
      return '<article class="ord"><div class="hd"><div><b style="font-size:16px">Order ' + esc(o.code) + '</b><div class="hint" style="margin-top:2px">' + d.toLocaleDateString('en-US', {month:'short', day:'numeric'}) + ' · ' + d.toLocaleTimeString('en-US', {hour:'numeric', minute:'2-digit'}) + ' · ' + (isShip(o) ? 'Shipping' : 'Pickup') + '</div></div><span class="st ' + esc(o.status) + (isShip(o) && (o.paid || o.payClaim) && open ? ' ready' : '') + '">' + esc(stOf(o)) + '</span></div>' +
        (o.status === 'ready' && !isShip(o) ? '<p class="readynote">Ready at ' + esc(c.pickup) + '. ' + esc(c.hours) + '.</p>' : '') + shipNote(o) +
        '<ul>' + (tt.items || []).map(function(l){ return '<li><span>' + l.qty + ' × ' + esc(l.model) + ' · ' + esc(l.label) + '</span><span>' + money(l.qty * l.price) + '</span></li>'; }).join('') + '</ul>' +
        (tt.disc ? '<div class="ordl"><span>Bulk discount (' + tt.pct + '%)</span><span>' + money(-tt.disc) + '</span></div>' : '') +
        (num(tt.shipFee) ? '<div class="ordl"><span>Shipping</span><span>' + money(tt.shipFee) + '</span></div>' : '') +
        '<div class="ordl"><span>' + (tt.rate ? 'Sales tax ' + tt.rate + '%' : tt.taxExempt ? 'Sales tax (resale certificate)' : 'Sales tax') + '</span><span>' + money(tt.tax) + '</span></div>' +
        (o.status === 'done' && o.pay && o.pay.credit ? '<div class="ordl"><span>Store credit used</span><span>' + money(-o.pay.credit) + '</span></div>' : '') +
        (o.status === 'done' && o.pay && o.pay.extra ? '<div class="ordl"><span>Rest at cash / Zelle price</span><span>' + money(r2(tt.total - num(o.pay.credit))) + '</span></div>' : '') +
        '<div class="t"><span>' + (o.status === 'done' ? 'Paid' + (o.pay && o.pay.method ? ' · ' + esc(o.pay.method) + (o.pay.extra ? ' (card price)' : '') : '') : 'Total, cash or Zelle') + '</span><span>' + money(o.status === 'done' && o.pay ? o.pay.amount : tt.total) + '</span></div>' +
        payNote(o) +
        (o.priceNote ? '<p class="hint">' + esc(o.priceNote) + '</p>' : '') +
        (o.shopNote ? '<p class="hint">Note from 210 iParts: ' + esc(o.shopNote) + '</p>' : '') +
        cl.map(function(x){ return '<p class="hint">Warranty claim for ' + esc(x.model) + ': <b>' + esc({open:'We’re checking it', credit:'Store credit added', ok:'Store credit added', no:'Not covered'}[x.status] || x.status) + (x.credit ? ' · ' + money(x.credit) : '') + '</b>' + (x.reply ? '. ' + esc(x.reply) : '') + '</p>'; }).join('') +
        '<div class="ordacts">' + (o.status === 'new' ? '<button class="link" style="color:var(--red)" data-a="cancel" data-id="' + esc(o.id) + '">Cancel order</button>' : '') +
        '<button class="link" data-a="invoice" data-id="' + esc(o.id) + '">' + (o.status === 'done' ? 'Receipt' : 'Print order') + '</button>' +
        (inWarr ? '<button class="link" data-a="claim" data-id="' + esc(o.id) + '">Report a bad screen</button>' : '') +
        (!open ? '<button class="link" data-a="reorder" data-id="' + esc(o.id) + '">Order again</button>' : '') + '</div></article>';
    }).join('') + '</div></div>';
  }
  function invoiceDoc(o){
    var c = cfg(), tt = o.final || o, me = S.me || {}, d = new Date(o.doneAt || o.createdAt);
    var rows = (tt.items || []).map(function(l){ return '<tr><td>' + esc(l.model) + ' · ' + esc(l.label) + '</td><td class="n">' + l.qty + '</td><td class="n">' + money(l.price) + '</td><td class="n">' + money(l.qty * l.price) + '</td></tr>'; }).join('');
    var tl = function(a, b, bold){ return '<tr' + (bold ? ' class="b"' : '') + '><td colspan="3">' + a + '</td><td class="n">' + b + '</td></tr>'; };
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>210 iParts ' + esc(o.code) + '</title><style>body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#111;max-width:720px;margin:30px auto;padding:0 18px}h1{font-size:26px;margin:0;letter-spacing:-.02em}.top{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid #111;padding-bottom:14px}.sub{color:#666;font-size:13px;line-height:1.5}table{width:100%;border-collapse:collapse;margin-top:18px;font-size:14px}th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#666;border-bottom:1px solid #ccc;padding:6px}td{padding:8px 6px;border-bottom:1px solid #eee}.n{text-align:right;white-space:nowrap}tr.b td{font-weight:700;font-size:16px;border-bottom:0}.fine{font-size:11.5px;color:#666;line-height:1.5;margin-top:22px}.sig{margin-top:28px;display:flex;gap:30px}.sig div{flex:1;border-top:1px solid #888;padding-top:6px;font-size:11.5px;color:#666}</style></head><body>' +
      '<div class="top"><div><h1>210 iParts</h1><div class="sub">' + esc(c.seller) + '<br>' + esc(c.pickup) + '<br>' + esc(c.phone) + '</div></div><div class="sub" style="text-align:right"><b style="color:#111;font-size:16px">' + (o.status === 'done' ? 'Receipt' : 'Order') + ' ' + esc(o.code) + '</b><br>' + dateStr(d) + '<br>' + esc(ST[o.status] || o.status) + '</div></div>' +
      '<div class="sub" style="margin-top:14px"><b style="color:#111">Sold to:</b> ' + esc(me.shop || o.shop) + ' · ' + esc(me.name || o.name) + ' · ' + esc(fmtPhone(me.phone || o.phone)) + (me.taxId ? ' · TX permit ' + esc(me.taxId) : '') + '</div>' +
      (isShip(o) ? '<div class="sub" style="margin-top:6px"><b style="color:#111">Ship to:</b> ' + esc([o.ship.to.name, o.ship.to.company, o.ship.to.street1, o.ship.to.street2, o.ship.to.city + ', ' + o.ship.to.state + ' ' + o.ship.to.zip].filter(Boolean).join(', ')) + (o.shipped && o.shipped.tracking ? ' · ' + esc(o.shipped.carrier) + ' ' + esc(o.shipped.tracking) : '') + '</div>' : '') +
      '<table><thead><tr><th>Product</th><th class="n">Qty</th><th class="n">Each</th><th class="n">Amount</th></tr></thead><tbody>' + rows +
      tl('Subtotal', money(tt.sub)) + (tt.disc ? tl('Bulk discount (' + tt.pct + '%)', money(-tt.disc)) : '') + (num(tt.shipFee) ? tl('Shipping' + (isShip(o) ? ' · ' + esc(o.ship.carrier) + ' ' + esc(o.ship.svcName) : ''), money(tt.shipFee)) : '') + tl(tt.rate ? 'Sales tax ' + tt.rate + '%' : tt.taxExempt ? 'Sales tax: exempt, resale certificate on file' : 'Sales tax: none, shipped out of Texas', money(tt.tax)) +
      (o.status === 'done' && o.pay && o.pay.credit ? tl('Store credit used', money(-o.pay.credit)) : '') + (o.status === 'done' && o.pay && o.pay.extra ? tl('Rest at cash / Zelle price', money(r2(tt.total - num(o.pay.credit)))) : '') + tl(o.status === 'done' && o.pay ? 'Paid · ' + esc(o.pay.method || '') + (o.pay.extra ? ' (card price)' : '') : 'Total, cash or Zelle (card price is higher)', money(o.status === 'done' && o.pay ? o.pay.amount : tt.total), true) + '</tbody></table>' +
      '<p class="fine"><b>Warranty:</b> ' + esc(c.warranty) + ' Report a bad screen within ' + num(c.warrantyDays) + ' days from My orders. Aftermarket parts, not made by Apple. <b>Except for this warranty, screens are sold as is, without any implied warranty of merchantability or fitness for a particular purpose.</b> Full terms: 210iparts.com/terms.html</p>' +
      (isShip(o) ? '<p class="fine">Shipped orders: test every screen before you peel the film or install it. Report a bad screen from My orders.</p>' : o.status === 'done' ? '<p class="fine">Screens were tested and received in good condition at pickup.</p>' : '<div class="sig"><div>Received in good condition (signature)</div><div>Date</div></div>') + '</body></html>';
  }
  function printDoc(html){
    var f = document.getElementById('pframe'); if (f) f.remove();
    f = document.createElement('iframe'); f.id = 'pframe'; f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(f);
    var d = f.contentWindow.document; d.open(); d.write(html); d.close();
    setTimeout(function(){ try { f.contentWindow.focus(); f.contentWindow.print(); } catch(e) {} }, 250);
  }

  /* ---------- account ---------- */
  function accountView(){
    var me = S.me || {}, c = cfg(), cert = S.cert;
    var tax = exempt() ? '<span class="badge ok">Tax-exempt</span>' : cert ? '<span class="badge wait">Certificate under review</span>' : '<span class="badge no">Paying ' + num(c.taxRate) + '% sales tax</span>';
    return '<div class="w page"><div class="crumb"><button data-a="home">Home</button><span>›</span><span>Account</span></div><h1>' + esc(me.shop || 'Your account') + '</h1>' +
      '<div class="acct"><div class="box"><h3>Shop details</h3><dl><dt>Status</dt><dd>' + esc({pending:'Waiting for approval', approved:'Approved', declined:'Not approved', off:'Access off'}[me.status] || '—') + '</dd><dt>Contact</dt><dd>' + esc(me.name || '') + ' · ' + esc(fmtPhone(me.phone)) + '</dd><dt>Email</dt><dd>' + esc((S.user || {}).email || '') + '</dd><dt>Address</dt><dd>' + esc([me.address, me.city, me.zip].filter(Boolean).join(', ') || '—') + '</dd><dt>Texas sales tax permit</dt><dd>' + esc(me.taxId || 'Not given') + '</dd></dl><p class="hint">To change these, call or text ' + esc(c.phone) + '.</p><div style="display:flex;gap:16px;margin-top:10px"><button class="link" data-a="auth" data-v="reset">Change password</button><button class="link" style="color:var(--red)" data-a="signout">Sign out</button></div></div>' +
      '<div class="box"><h3>Tax-exempt buying</h3><p style="margin-top:8px">' + tax + '</p>' +
      (exempt() ? '<p class="hint">Your resale certificate is on file. Sales tax isn’t added to your orders.</p>' :
        '<p class="hint">With a Texas sales tax permit, you can buy screens for resale tax-exempt. Fill out and sign a <a href="https://comptroller.texas.gov/forms/01-339.pdf" target="_blank" rel="noopener">Texas Resale Certificate (Form 01-339)</a>:</p><ul class="steplist"><li><b>Seller:</b> ' + esc(c.seller) + ', ' + esc(c.pickup) + '</li><li><b>Items:</b> “Cell phone replacement screens for resale in repairs”</li><li>Your 11-digit permit number, signature and date</li></ul>' +
        '<label class="filebtn"><input type="file" accept="image/*,application/pdf" id="certfile" data-a="certfile">' + (cert ? 'Replace your certificate photo' : 'Upload a photo of your certificate') + '</label><div class="err" id="cert-err" role="alert"></div>' +
        (cert && safeImg(cert.img) ? '<img class="certprev" src="' + esc(safeImg(cert.img)) + '" alt="Your resale certificate">' : '') + '<p class="hint">A clear phone photo works. We keep it on file as Texas requires, and only we can see it.</p>') + '</div></div>' +
      (credit() > 0 ? '<div class="acct" style="grid-template-columns:1fr"><div class="box"><h3>Store credit: ' + money(credit()) + '</h3><p class="hint" style="margin-top:6px">We take it off your next order at pickup. Store credit has no cash value.</p></div></div>' : '') + '<div class="acct" style="grid-template-columns:1fr"><div class="box"><h3>Pickup and payment</h3><p class="hint" style="margin-top:6px">' + esc(c.pickup) + ' · ' + esc(c.hours) + '</p><p class="hint">Pay with cash, Zelle or card at pickup. Every screen shows a card price and a lower cash and Zelle price.' + (approved() && c.zelle ? ' Zelle: <b>' + esc(c.zelle) + '</b>.' : '') + '</p></div></div></div>';
  }
  function compressImage(file, cb){
    if (!file) return cb('Pick a photo.');
    if (/pdf/.test(file.type)) return cb('Please upload a photo of the signed form (JPG or PNG), not a PDF. A phone picture works.');
    if (!/^image\//.test(file.type)) return cb('That file isn’t a photo.');
    if (file.size > 25 * 1024 * 1024) return cb('That photo is too big.');
    var rd = new FileReader();
    rd.onload = function(){
      var im = new Image();
      im.onload = function(){
        var max = 1500, w = im.width, h = im.height, s = Math.min(1, max / Math.max(w, h));
        var cv = document.createElement('canvas'); cv.width = Math.round(w * s); cv.height = Math.round(h * s);
        var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height);
        var q = 0.72, out = cv.toDataURL('image/jpeg', q);
        while (out.length > 700000 && q > 0.35) { q -= 0.1; out = cv.toDataURL('image/jpeg', q); }
        if (out.length > 700000) return cb('That photo is too big. Try a closer, simpler picture.');
        cb(null, out);
      };
      im.onerror = function(){ cb('Couldn’t read that photo. Try another one.'); };
      im.src = rd.result;
    };
    rd.onerror = function(){ cb('Couldn’t read that file.'); };
    rd.readAsDataURL(file);
  }
  function saveCert(dataUrl){
    var doc = {img:dataUrl, at:Date.now(), name:String((S.me || {}).shop || '').slice(0, 80)};
    return firebase.firestore().doc('wscerts/' + S.user.uid).set(doc).then(function(){
      S.cert = doc; push('Resale certificate uploaded', ((S.me || {}).shop || 'A shop') + ' uploaded a resale certificate. Check it in Tickets → Wholesale → Shops.');
    });
  }

  /* ---------- product page ---------- */
  var detail = null;
  var SHARED = {'iPhone 12|incell':['iPhone 12','iPhone 12 Pro'],'iPhone 12 Pro|incell':['iPhone 12','iPhone 12 Pro'],'iPhone 12|oled':['iPhone 12','iPhone 12 Pro'],'iPhone 12 Pro|oled':['iPhone 12','iPhone 12 Pro'],'iPhone 12|hard':['iPhone 12','iPhone 12 Pro'],'iPhone 12 Pro|hard':['iPhone 12','iPhone 12 Pro']};
  function openDetail(id){
    var i = itemById(id); if (!i) return;
    closeDetail();
    var k = kind(i), c = cfg(), locked = !approved(), s = stockOf(i, locked), fits = SHARED[i.model + '|' + k] || [i.model];
    var rows = [['Quality', KIND(k)], ['Type', k === 'oled' ? 'Aftermarket soft (flexible) OLED assembly' : k === 'hard' ? 'Aftermarket hard (rigid) OLED assembly' : 'Aftermarket Incell LCD assembly, touch built in'], ['Made by', 'Aftermarket, not made by Apple'], ['Fits', fits.join(', ')], ['SKU', sku(i)], ['Warranty', num(c.warrantyDays) + ' days, defects only'], ['Pickup', 'San Antonio. Test it at the counter before you pay.']];
    var bul = k === 'oled' ? ['Flexible OLED panel with deep blacks and rich color', 'Thin and bright', 'Screen and touch come assembled'] : k === 'hard' ? ['OLED color and deep blacks', 'Rigid panel, a little thicker than Soft OLED', 'Costs less than Soft OLED', 'Screen and touch come assembled'] : ['LCD with the touch layer built in', 'Good brightness at a budget price', 'Screen and touch come assembled'];
    var el = document.createElement('div'); el.className = 'scrim center'; detail = el; el.dataset.id = id;
    el.innerHTML = '<div class="pd" role="dialog" aria-modal="true" aria-labelledby="pd-h"><button class="x" data-close aria-label="Close">×</button><div class="pdg">' +
      (function(){ var f = photo(i), bk = photoBack(i); if (!f || !bk) return '<div class="zoom" id="pd-z">' + pic(i) + '</div>'; return '<div class="pdl"><div class="zoom" id="pd-z">' + pic(i) + '</div><div class="pdth" role="group" aria-label="Photos">' + [[f, 'Front'], [bk, 'Back']].map(function(x, n){ return '<button type="button" data-pdimg="' + n + '" aria-label="' + x[1] + '" aria-pressed="' + (n === 0) + '"><img src="' + esc(x[0]) + '" alt=""></button>'; }).join('') + '</div></div>'; })() +
      '<div class="pdi"><div class="q ' + k + '">' + QUAL(k) + '</div><h2 id="pd-h">' + esc(title(i)) + '</h2><div class="sku">SKU ' + sku(i) + '</div><div>' + s.html + '</div>' + buyBox(i, locked) +
      '<ul class="bul">' + bul.map(function(b){ return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' +
      '<ul class="feat">' + rows.map(function(r){ return '<li><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></li>'; }).join('') + '</ul></div></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function(e){ if (e.target === el || e.target.closest('[data-close]')) closeDetail(); else if (e.target.closest('[data-pdimg]')) { var tb = e.target.closest('[data-pdimg]'), src = $('img', tb).getAttribute('src'), z = $('#pd-z', el), zi = $('img', z); if (zi) zi.setAttribute('src', src); z.classList.remove('on'); [].forEach.call(el.querySelectorAll('[data-pdimg]'), function(x){ x.setAttribute('aria-pressed', String(x === tb)); }); } else if (e.target.closest('#pd-z')) $('#pd-z', el).classList.toggle('on'); });
    var x = el.querySelector('.x'); if (x) x.focus();
  }
  function closeDetail(){ if (detail) { detail.remove(); detail = null; } }

  /* ---------- cart ---------- */
  var drawer = null;
  function closeDrawer(){ if (drawer) { drawer.remove(); drawer = null; } }
  function openCart(keep){
    var st = keep && drawer && $('.db', drawer) ? $('.db', drawer).scrollTop : 0, fid = keep && document.activeElement && drawer && drawer.contains(document.activeElement) ? (document.activeElement.id || (document.activeElement.name ? '[name=' + document.activeElement.name + ']:checked' : '')) : '';
    closeDrawer(); closeDetail();
    var sh = cartShip(), ship = !!sh, lines = cartLines(), T = totals(lines.map(lineOf), exempt(), sh), c = cfg(), nx = nextTier(T.oledQty), rt = pickedRate();
    var el = document.createElement('div'); drawer = el; if (keep) el.className = 'noanim';
    var pay = payOn() ? 'After we confirm stock, pay online by card' + (c.zelle ? ', or Zelle (' + esc(c.zelle) + ')' : '') + '.' : 'After we confirm stock, pay by Zelle' + (c.zelle ? ' (' + esc(c.zelle) + ')' : '') + '. We ship once it’s in.';
    var dlv = shipOn() ? '<div class="dlv" role="radiogroup" aria-label="Pickup or shipping"><label class="dopt"><input type="radio" name="dlv" data-a2="dlv" value="pickup"' + (ship ? '' : ' checked') + '><span><b>Pickup</b><small>San Antonio · free</small></span></label><label class="dopt"><input type="radio" name="dlv" data-a2="dlv" value="ship"' + (ship ? ' checked' : '') + '><span><b>Ship to me</b><small>You pick the speed</small></span></label></div>' + (ship ? shipHtml() : '') : '';
    var how = ship ? '<p class="hint">' + pay + ' Test every screen before you install it. <a href="terms.html" target="_blank" rel="noopener">Terms and warranty</a>.</p>'
      : '<p class="hint">Pickup at ' + esc(c.pickup) + '. We confirm stock and let you know when it’s ready. Pay at pickup with cash, Zelle' + (c.zelle ? ' (' + esc(c.zelle) + ')' : '') + ' or card' + (payOn() ? ', or pay online before you come' : '') + '. Test your screens at the counter. <a href="terms.html" target="_blank" rel="noopener">Terms and warranty</a>.</p>';
    el.innerHTML = '<div class="scrim" data-close></div><aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="cart-h"><div class="dh"><h2 id="cart-h">Cart (' + cartCount() + ')</h2><button class="x" data-close aria-label="Close">×</button></div>' +
      (lines.length ? '<div class="db">' + lines.map(function(l){ var k = kind(l.item); return '<div class="line"><div class="mini">' + pic(l.item) + '</div><div class="nm">' + esc(title(l.item)) + '<span>' + QUAL(k) + ' · ' + money(l.item.price) + ' each</span></div><div class="qty"><button data-a="q" data-id="' + esc(l.item.id) + '" data-v="-1" aria-label="One less">−</button><b>' + l.qty + '</b><button data-a="q" data-id="' + esc(l.item.id) + '" data-v="1" aria-label="One more"' + (l.qty >= l.item.avail ? ' disabled' : '') + '>+</button></div><div class="lt">' + money(l.qty * l.item.price) + '</div></div>'; }).join('') +
        (tiers().length ? '<div class="notice">' + (T.pct ? '<b>' + T.pct + '% off</b> your ' + T.oledQty + ' Soft OLED screens.' + (nx ? ' Add ' + (nx.n - T.oledQty) + ' more for ' + nx.pct + '% off.' : '') : (nx ? 'Add ' + (nx.n - T.oledQty) + ' more Soft OLED screens to get ' + nx.pct + '% off them.' : '')) + '</div>' : '') +
        (credit() > 0 ? '<div class="notice">You have <b>' + money(credit()) + ' store credit</b>. We take it off when we confirm your order.</div>' : '') + dlv + '<div class="field"><label for="rv-note">Note or PO number (optional)</label><textarea id="rv-note" maxlength="400">' + esc(S.note || '') + '</textarea></div>' +
        how + '</div>' +
        '<div class="df">' + cartFoot(T, ship, rt) + '</div>'
      : '<div class="db"><div class="empty"><h3>Your cart is empty</h3><p>Add screens to get started.</p></div></div>') + '</aside>';
    document.body.appendChild(el);
    el.addEventListener('click', function(e){ if (e.target.closest('[data-close]')) closeDrawer(); else if (e.target.closest('#rv-send')) sendOrder(el); });
    if (keep) { var db = $('.db', el); if (db) db.scrollTop = st; if (fid) { try { var fe = el.querySelector(fid.charAt(0) === '[' ? fid : '#' + fid); if (fe) fe.focus({preventScroll:true}); } catch(x) {} } }
  }
  function cartTot(T, ship, rt){
    return '<div><span>Subtotal</span><span>' + money(T.sub) + '</span></div>' + (T.disc ? '<div class="ok"><span>Bulk discount (' + T.pct + '%)</span><span>' + money(-T.disc) + '</span></div>' : '') + (ship ? '<div><span>Shipping' + (rt ? ' · ' + esc(rt.carrier) : '') + '</span><span>' + (rt ? money(T.shipFee) : 'Pick an option') + '</span></div>' : '') + '<div><span>' + (T.rate ? 'Sales tax ' + T.rate + '%' : exempt() ? 'Sales tax (resale certificate on file)' : 'Sales tax (out of state)') + '</span><span>' + money(T.tax) + '</span></div><div class="big"><span>Total, cash or Zelle</span><span>' + money(T.total) + '</span></div><div><span>Total with a card (credit or debit)</span><span>' + money(r2(T.total + cardExtra(T))) + '</span></div>';
  }
  function cartFoot(T, ship, rt){
    return '<div class="tot" id="cart-tot">' + cartTot(T, ship, rt) + '</div><p class="rvnote">Sales are final. No swaps or returns, except under the 30-day warranty. Test each screen before you peel the film or install it.</p><button class="btn full" id="rv-send" style="margin-top:12px">Place order · ' + money(T.total) + '</button><div class="err" id="rv-err" role="alert"></div>';
  }
  /* update shipping options and totals in place, so typing an address never loses focus */
  function refreshCart(){
    if (!drawer) return;
    var sh = cartShip(), T = totals(cartLines().map(lineOf), exempt(), sh), tot = $('#cart-tot', drawer), send = $('#rv-send', drawer), sr = $('#shiprates', drawer), bt = $('[data-a="rates"]', drawer);
    if (sr) sr.innerHTML = ratesHtml();
    if (bt && !S.ratesBusy) bt.textContent = S.rates && S.ratesKey === ratesKey() ? 'Update shipping options' : 'See shipping options';
    if (tot) tot.innerHTML = cartTot(T, !!sh, pickedRate());
    if (send && !send.disabled) send.textContent = 'Place order · ' + money(T.total);
  }
  function sendOrder(el){
    var btn = $('#rv-send', el), err = $('#rv-err', el), lines = cartLines(); if (!lines.length) return;
    if (cfg().closed) { err.textContent = 'Ordering is paused right now. Call ' + cfg().phone + '.'; return; }
    var sh = cartShip(), rt = pickedRate();
    if (sh && !rt) { err.textContent = S.rates && S.ratesKey !== ratesKey() ? 'You changed the address or cart. Get shipping options again.' : 'Pick a shipping option first.'; var rb = $('[data-a="rates"]', el); if (rb) rb.scrollIntoView({block:'center'}); return; }
    btn.disabled = true; btn.textContent = 'Sending…'; err.textContent = '';
    var me = S.me || {}, now = Date.now(), items = lines.map(lineOf), T = totals(items, exempt(), sh), code = 'W' + now.toString(36).slice(-5).toUpperCase();
    var o = {uid:S.user.uid, shop:String(me.shop || '').slice(0, 80), name:String(me.name || '').slice(0, 60), phone:String(me.phone || '').slice(0, 20), email:String(S.user.email || '').slice(0, 100),
      items:items, sub:T.sub, oledQty:T.oledQty, pct:T.pct, disc:T.disc, net:T.net, rate:T.rate, tax:T.tax, total:T.total, taxExempt:exempt(),
      note:$('#rv-note', el).value.trim().slice(0, 400), status:'new', createdAt:now, code:code};
    if (sh) { var t = shipTo(), to = {}; SHIPF.forEach(function(f){ to[f[0]] = String(t[f[0]] || '').trim().slice(0, f[2]); }); to.state = to.state.toUpperCase();
      o.ship = {m:'ship', to:to, svc:String(rt.svc).slice(0, 60), svcName:String(rt.name).slice(0, 60), carrier:String(rt.carrier).slice(0, 30), days:num(rt.days), fee:r2(rt.price)}; o.shipFee = T.shipFee; }
    else if (shipOn()) { o.ship = {m:'pickup'}; o.shipFee = 0; }
    firebase.firestore().collection('wsorders').add(o).then(function(){
      push('New 210 iParts order ' + code, (me.shop || '') + ' · ' + items.reduce(function(a, l){ return a + l.qty; }, 0) + ' screens · ' + money(T.total) + '\n' + items.map(function(l){ return l.qty + '× ' + l.model + ' ' + l.label; }).join('\n'));
      S.cart = {}; S.note = ''; S.rates = null; S.rateSvc = ''; saveCart(); closeDrawer(); go({view:'orders'}); toast(sh ? 'Order sent. We’ll confirm stock, then you can pay.' : 'Order sent. We’ll let you know when it’s ready.');
    }).catch(function(e){ btn.disabled = false; btn.textContent = 'Place order'; err.textContent = /permission/.test(e && e.code) ? 'Your account can’t order right now. Call ' + cfg().phone + '.' : 'Couldn’t send. Check your connection and try again.'; });
  }
  function setQty(id, n){
    var i = liveItem(id); if (!i) return;
    n = Math.max(0, Math.min(Math.round(n) || 0, Math.max(0, i.avail), 99));
    if (n) S.cart[id] = n; else delete S.cart[id];
    saveCart();
  }
  function bump(id, d){
    var before = S.cart[id] || 0; setQty(id, before + d);
    var keepY = window.scrollY; render(); window.scrollTo(0, keepY);
    if (detail) openDetail(detail.dataset.id);
    if (drawer) openCart(true); else if (d > 0 && before === 0 && S.cart[id]) toast('Added to cart');
  }

  /* ---------- warranty claim ---------- */
  var dlg = null;
  function closeDlg(){ if (dlg) { dlg.remove(); dlg = null; } }
  function claimBox(o){
    closeDlg();
    var el = document.createElement('div'), c = cfg(); dlg = el; el.className = 'scrim center';
    var opts = (o.final || o).items.map(function(l, n){ return '<option value="' + n + '">' + esc(l.model) + ' · ' + esc(l.label) + '</option>'; }).join('');
    el.innerHTML = '<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="cl-h"><div style="display:flex;justify-content:space-between;align-items:center"><h2 id="cl-h">Report a bad screen</h2><button class="x" data-close aria-label="Close">×</button></div>' +
      '<p class="hint">Order ' + esc(o.code) + '. Covered: defects within ' + num(c.warrantyDays) + ' days. Not covered: cracks, pressure marks, lines from damage, water or flex damage. If it’s covered, you get store credit for what you paid.</p>' +
      '<div class="field"><label for="cl-it">Which screen</label><select id="cl-it" class="selin" style="padding-top:22px">' + opts + '</select></div>' +
      '<div class="field"><label for="cl-why">What’s wrong with it?</label><textarea id="cl-why" maxlength="400" placeholder="For example: no touch on the bottom, or flickers when dimmed"></textarea></div>' +
      '<label class="filebtn"><input type="file" accept="image/*" id="cl-ph">Add a photo (optional)</label><img id="cl-prev" class="certprev" alt="" style="display:none">' +
      '<label class="chk"><input type="checkbox" id="cl-ok"><span>The screen has no cracks or physical damage, and I’ll bring it in.</span></label>' +
      '<button class="btn full" style="margin-top:14px" id="cl-send">Send report</button><div class="err" id="cl-err" role="alert"></div></div>';
    document.body.appendChild(el);
    var ph = '';
    el.addEventListener('click', function(e){ if (e.target === el || e.target.closest('[data-close]')) closeDlg(); });
    $('#cl-ph', el).addEventListener('change', function(e){ compressImage(e.target.files[0], function(m, d){ if (m) { $('#cl-err', el).textContent = m; return; } ph = d; var p = $('#cl-prev', el); p.src = d; p.style.display = 'block'; }); });
    $('#cl-send', el).addEventListener('click', function(){
      var why = $('#cl-why', el).value.trim(), it = (o.final || o).items[+$('#cl-it', el).value], err = $('#cl-err', el), b = this;
      if (why.length < 4) { err.textContent = 'Tell us what’s wrong with it.'; return; }
      if (!$('#cl-ok', el).checked) { err.textContent = 'Tick the box to confirm there’s no physical damage.'; return; }
      b.disabled = true; b.textContent = 'Sending…';
      var doc = {uid:S.user.uid, shop:String((S.me || {}).shop || '').slice(0, 80), orderId:o.id, code:o.code, itemId:it.id, model:it.model, label:it.label, why:why.slice(0, 400), img:ph, status:'open', createdAt:Date.now()};
      firebase.firestore().collection('wsclaims').add(doc).then(function(){ closeDlg(); toast('Sent. Bring the screen in and we’ll test it.'); push('210 iParts warranty claim', doc.shop + ' · ' + doc.code + ' · ' + doc.model + ' ' + doc.label + '\n' + doc.why); })
        .catch(function(){ b.disabled = false; b.textContent = 'Send report'; err.textContent = 'Couldn’t send. Try again, or call ' + cfg().phone + '.'; });
    });
  }

  /* ---------- navigation ---------- */
  function go(o){
    closeDetail(); S.megaOn = false;
    S.view = o.view || 'catalog';
    if ('grade' in o) S.grade = o.grade;
    if ('series' in o) S.series = o.series;
    if ('model' in o) S.model = o.model;
    if ('layout' in o) S.layout = o.layout;
    S.navOn = o.nav || '';
    render(); if (o.top !== false) window.scrollTo(0, 0);
  }
  function nav(v){
    var reset = {grade:'all', series:'all', model:'', nav:v};
    if (v === 'oled' || v === 'hard' || v === 'incell') go(Object.assign(reset, {grade:v}));
    else if (v === 'quick') go(Object.assign(reset, {layout:'list'}));
    else if (v === 'all') go(Object.assign(reset, {layout:'grid'}));
    else if (v === 'help') { go({view:'home', nav:v, top:false}); var m = document.getElementById('help'); if (m) m.scrollIntoView({behavior:'smooth'}); }
  }

  /* ---------- sign in / apply ---------- */
  function authBox(mode){
    closeDlg(); closeDetail();
    var el = document.createElement('div'); dlg = el; el.className = 'scrim center';
    var body;
    if (mode === 'reset') body = '<h2>Reset your password</h2><p class="hint">We’ll email you a link.</p><div class="field"><label for="em">Email</label><input id="em" type="email" autocomplete="email" value="' + esc(S.em || (S.user && S.user.email) || '') + '"></div><button class="btn full" style="margin-top:14px" data-a="reset">Send reset link</button><div class="err" id="err" role="alert"></div>' + (S.user ? '' : '<p style="text-align:center"><button class="link" data-a="auth" data-v="signin">Back to sign in</button></p>');
    else body = '<h2>' + (mode === 'apply' ? 'Create a wholesale account' : 'Sign in') + '</h2><div class="tabs2" role="group"><button data-a="auth" data-v="signin" aria-pressed="' + (mode === 'signin') + '">Sign in</button><button data-a="auth" data-v="apply" aria-pressed="' + (mode === 'apply') + '">Create account</button></div>' +
      (mode === 'signin' ? '<div class="field"><label for="em">Email</label><input id="em" type="email" autocomplete="email" value="' + esc(S.em || '') + '"></div><div class="field"><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password"></div><button class="btn full" style="margin-top:14px" data-a="signin">Sign in</button><div class="err" id="err" role="alert"></div><p style="text-align:center"><button class="link" data-a="auth" data-v="reset">Forgot password?</button></p>' : applyFields(false));
    el.innerHTML = '<div class="dlg" role="dialog" aria-modal="true"><div style="display:flex;justify-content:flex-end;margin:-8px -6px 0 0"><button class="x" data-close aria-label="Close">×</button></div>' + body + '</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function(e){ if (e.target === el || e.target.closest('[data-close]')) closeDlg(); });
    var f = el.querySelector('input'); if (f) setTimeout(function(){ f.focus(); }, 30);
  }
  function applyFields(existing){
    return '<div class="field"><label for="ap-shop">Shop / business name</label><input id="ap-shop" maxlength="80" autocomplete="organization"></div>' +
      '<div class="g2"><div class="field"><label for="ap-name">Your name</label><input id="ap-name" maxlength="60" autocomplete="name"></div><div class="field"><label for="ap-phone">Cell phone</label><input id="ap-phone" type="tel" maxlength="20" autocomplete="tel"></div></div>' +
      '<div class="field"><label for="ap-addr">Shop street address</label><input id="ap-addr" maxlength="100" autocomplete="street-address"></div>' +
      '<div class="g2"><div class="field"><label for="ap-city">City</label><input id="ap-city" maxlength="60" value="San Antonio" autocomplete="address-level2"></div><div class="field"><label for="ap-zip">ZIP</label><input id="ap-zip" maxlength="10" inputmode="numeric" autocomplete="postal-code"></div></div>' +
      '<div class="field"><label for="ap-tax">Texas sales tax permit # (optional)</label><input id="ap-tax" maxlength="30" inputmode="numeric"></div>' +
      (existing ? '' : '<div class="field"><label for="em">Email</label><input id="em" type="email" autocomplete="email"></div><div class="field"><label for="pw">Create a password (8+ characters)</label><input id="pw" type="password" autocomplete="new-password"></div>') +
      '<p class="hint">Buying tax-exempt? After you sign up, upload a signed Texas Resale Certificate (Form 01-339) in your account. Until then, ' + num(cfg().taxRate) + '% sales tax is added.</p>' +
      '<label class="chk"><input type="checkbox" id="ap-ok"><span>I run a repair or phone business. I agree to the <a href="terms.html" target="_blank">terms, warranty and privacy notice</a>, and to calls or texts from 210 iParts about my account and orders.</span></label>' +
      '<button class="btn full" style="margin-top:12px" data-a="' + (existing ? 'finish' : 'apply') + '">Create account</button><div class="err" id="err" role="alert"></div>';
  }
  function val(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function appData(){
    var o = {shop:val('ap-shop'), name:val('ap-name'), phone:val('ap-phone'), address:val('ap-addr'), city:val('ap-city'), zip:val('ap-zip'), taxId:val('ap-tax')};
    if (o.shop.length < 2) return 'Enter your shop or business name.';
    if (o.name.length < 2) return 'Enter your name.';
    if (digits(o.phone).length < 10) return 'Enter a 10-digit phone number.';
    if (o.address.length < 5) return 'Enter your shop’s street address.';
    if (o.taxId && digits(o.taxId).length !== 11) return 'A Texas sales tax permit number is 11 digits. Check it, or leave it blank.';
    if (!(document.getElementById('ap-ok') || {}).checked) return 'Tick the box to agree to the terms.';
    return o;
  }
  function writeApp(u, o){
    var doc = {shop:o.shop.slice(0,80), name:o.name.slice(0,60), phone:fmtPhone(o.phone).slice(0,20), address:o.address.slice(0,100), city:o.city.slice(0,60), zip:o.zip.slice(0,10), taxId:digits(o.taxId).slice(0,11), email:String(u.email || '').slice(0,100), status:'pending', taxExempt:false, createdAt:Date.now(), agreedAt:Date.now()};
    return firebase.firestore().doc('wholesalers/' + u.uid).set(doc).then(function(){
      push('New 210 iParts account', doc.shop + ' · ' + doc.name + ' · ' + doc.phone + '\n' + doc.address + ', ' + doc.city + (doc.taxId ? '\nTax permit ' + doc.taxId : '\nNo tax permit') + '\nApprove it in Tickets → Wholesale');
    });
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function(e){
    if (S.megaOn && !e.target.closest('#mega') && !e.target.closest('[data-a="mega"]')) { S.megaOn = false; var mg = $('#mega'); if (mg) mg.classList.remove('on'); var mb = $('[data-a="mega"]'); if (mb) mb.setAttribute('aria-expanded', 'false'); }
    var b = e.target.closest('[data-a]'); if (!b || b.tagName === 'SELECT' || b.type === 'checkbox' || b.type === 'file') return;
    var a = b.getAttribute('data-a'), v = b.getAttribute('data-v'), err = $('#err');
    function fail(m){ if (err) { err.className = 'err'; err.textContent = m; } b.disabled = false; }
    if (a === 'home') { e.preventDefault(); S.q = ''; $('#q').value = ''; go({view:'home'}); }
    else if (a === 'menu') openMenu();
    else if (a === 'mega') { S.megaOn = !S.megaOn; $('#mega').classList.toggle('on', S.megaOn); b.setAttribute('aria-expanded', String(S.megaOn)); }
    else if (a === 'nav') nav(v);
    else if (a === 'auth') { if (S.user && (v === 'signin' || v === 'apply')) { closeDlg(); go({view:'account'}); return; } S.em = val('em') || S.em; authBox(v); }
    else if (a === 'signin') {
      var em = val('em'), pw = (document.getElementById('pw') || {}).value || '';
      if (!em || !pw) return fail('Enter your email and password.');
      b.disabled = true; S.em = em;
      firebase.auth().signInWithEmailAndPassword(em, pw).then(function(){ closeDlg(); }).catch(function(x){ fail(authMsg(x)); });
    }
    else if (a === 'reset') {
      var em2 = val('em'); if (!em2) return fail('Enter your email.');
      b.disabled = true;
      firebase.auth().sendPasswordResetEmail(em2).then(function(){ err.className = 'err ok'; err.textContent = 'If that email has an account, a reset link is on its way. Check spam too.'; }).catch(function(x){ fail(authMsg(x)); });
    }
    else if (a === 'apply') {
      var o = appData(); if (typeof o === 'string') return fail(o);
      var em3 = val('em'), pw3 = (document.getElementById('pw') || {}).value || '';
      if (!/^\S+@\S+\.\S+$/.test(em3)) return fail('Enter a valid email.');
      if (pw3.length < 8) return fail('Use a password with at least 8 characters.');
      b.disabled = true; b.textContent = 'Sending…'; S.applying = o;
      firebase.auth().createUserWithEmailAndPassword(em3, pw3).then(function(){ closeDlg(); window.scrollTo(0, 0); }).catch(function(x){ S.applying = null; b.textContent = 'Create account'; fail(authMsg(x)); });
    }
    else if (a === 'finish') { var o2 = appData(); if (typeof o2 === 'string') return fail(o2); b.disabled = true; writeApp(S.user, o2).catch(function(){ fail('Couldn’t send. Try again.'); }); }
    else if (a === 'signout') { if (!confirm('Sign out?')) return; stop(); stopShop(); firebase.auth().signOut(); }
    else if (a === 'grade') go({grade:v, model:'', top:false, nav:v === 'all' ? 'all' : v});
    else if (a === 'series') go({series:v, model:'', top:false, nav:'all'});
    else if (a === 'model') go({model:v, series:seriesOf(v), grade:'all', nav:'all'});
    else if (a === 'layout') go({layout:v, top:false, nav:S.navOn});
    else if (a === 'view') { if (v === 'orders' && !approved()) { if (S.st === 'in') toast('Orders open once your shop is approved'); else authBox('signin'); return; } if (v === 'account' && S.st !== 'in') { authBox('signin'); return; } closeDrawer(); go({view:v}); }
    else if (a === 'cart') openCart();
    else if (a === 'rates') getRates();
    else if (a === 'pay') { var po = S.orders.filter(function(x){ return x.id === b.getAttribute('data-id'); })[0]; if (po) payBox(po); }
    else if (a === 'q') bump(b.getAttribute('data-id'), Number(v));
    else if (a === 'detail') openDetail(b.getAttribute('data-id'));
    else if (a === 'invoice') { var io = S.orders.filter(function(x){ return x.id === b.getAttribute('data-id'); })[0]; if (io) printDoc(invoiceDoc(io)); }
    else if (a === 'claim') { var co = S.orders.filter(function(x){ return x.id === b.getAttribute('data-id'); })[0]; if (co) claimBox(co); }
    else if (a === 'reorder') {
      var ro = S.orders.filter(function(x){ return x.id === b.getAttribute('data-id'); })[0]; if (!ro) return;
      var added = 0; ((ro.final || ro).items || []).forEach(function(l){ var it = liveItem(l.id); if (it && it.avail > 0) { S.cart[l.id] = Math.min(it.avail, (S.cart[l.id] || 0) + l.qty); added++; } });
      saveCart(); go({view:'catalog'}); if (added) openCart(); else toast('Those screens are out of stock right now');
    }
    else if (a === 'cancel') {
      if (!confirm('Cancel this order?')) return;
      var o3 = S.orders.filter(function(x){ return x.id === b.getAttribute('data-id'); })[0];
      firebase.firestore().doc('wsorders/' + b.getAttribute('data-id')).update({status:'cancelled', cancelledAt:Date.now()}).then(function(){ toast('Order cancelled'); push('210 iParts order cancelled', (o3 && o3.code || '') + ' · ' + ((S.me || {}).shop || '')); }).catch(function(){ toast('Couldn’t cancel. It may already be confirmed. Call ' + cfg().phone + '.'); });
    }
  });
  document.addEventListener('change', function(e){
    var t = e.target;
    if (t.getAttribute('data-a2') === 'dlv') { S.dlv = t.value === 'ship' ? 'ship' : 'pickup'; openCart(true); return; }
    if (t.getAttribute('data-a2') === 'rate') { S.rateSvc = t.value; refreshCart(); return; }
    if (t.hasAttribute('data-sh')) { if (t.getAttribute('data-sh') === 'state') { t.value = t.value.trim().toUpperCase(); shipTo().state = t.value; refreshCart(); } return; }
    if (t.getAttribute('data-a') === 'sort') { S.sort = t.value; go({top:false, nav:S.navOn}); }
    else if (t.getAttribute('data-a') === 'stockonly') { S.stockOnly = t.checked; go({top:false, nav:S.navOn}); }
    else if (t.getAttribute('data-a') === 'certfile') {
      var er = $('#cert-err'); er.textContent = 'Uploading…'; er.className = 'err ok';
      compressImage(t.files[0], function(m, d){ if (m) { er.className = 'err'; er.textContent = m; return; } saveCert(d).then(function(){ render(); toast('Certificate sent. We’ll check it.'); }).catch(function(){ er.className = 'err'; er.textContent = 'Couldn’t upload. Try again.'; }); });
    }
    else if (t.hasAttribute('data-q')) { var qid = t.getAttribute('data-q'); setQty(qid, Number(t.value)); t.value = S.cart[qid] || ''; header(); var qs = $('#qsum'); if (qs) qs.textContent = cartCount() + ' items in cart · ' + money(totals(cartLines().map(lineOf), exempt()).net); }
  });
  document.addEventListener('input', function(e){
    var t = e.target; if (!drawer || !drawer.contains(t)) return;
    if (t.hasAttribute('data-sh')) { var k = t.getAttribute('data-sh'); shipTo()[k] = k === 'state' ? t.value.trim().toUpperCase() : t.value; if (S.rates || k === 'state') refreshCart(); }
    else if (t.id === 'rv-note') S.note = t.value;
  });
  var qT;
  $('#q').addEventListener('input', function(e){ S.q = e.target.value; clearTimeout(qT); qT = setTimeout(function(){ go({grade:'all', series:'all', model:'', top:false}); }, 160); });
  $('#sform').addEventListener('submit', function(e){ e.preventDefault(); S.q = $('#q').value; go({grade:'all', series:'all', model:''}); $('#q').blur(); });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Enter' && dlg && e.target.matches && e.target.matches('.dlg input:not([type=checkbox]):not([type=file])')) { var bt = dlg.querySelector('.btn.full'); if (bt) bt.click(); }
    if (e.key === 'Escape') { closeDlg(); closeDrawer(); closeDetail(); closeMenu(); if (S.megaOn) { S.megaOn = false; render(); } }
  });

  /* ---------- data ---------- */
  function listenPublic(){
    var db = firebase.firestore();
    unsubs.push(db.doc('public/wscatalog').onSnapshot(function(snap){ var d = (snap.exists && snap.data()) || {}; S.pub = d.items || []; S.pubSet = d.set || {}; S.pubLoaded = true; S.pubErr = false; if (S.pubSet.live !== true && PV && (!S.pvDone || S.pubSet.ph !== S.pvHash)) { S.pvDone = true; S.pvHash = S.pubSet.ph; S.pvPending = true; checkPreview(); } render(); }, function(){ S.pubLoaded = true; S.pubErr = true; S.pvPending = false; render(); }));
    unsubs.push(db.doc('public/wsimg').onSnapshot(function(snap){ var d = (snap.exists && snap.data()) || {}; S.photos = {g:d.g || {}, i:d.i || {}}; render(); }, function(){}));
  }
  function listen(u){
    var db = firebase.firestore();
    unsubs.push(db.doc('wholesalers/' + u.uid).onSnapshot(function(snap){
      if (!snap.exists) {
        if (S.applying) { var o = S.applying; S.applying = null; writeApp(u, o).catch(function(){ S.st = 'nodoc'; render(); }); return; }
        S.me = null; S.st = 'nodoc'; render(); return;
      }
      var was = S.me && S.me.status;
      S.me = snap.data(); S.st = 'in';
      if (S.me.status === 'approved' && was !== 'approved') startShop(u);
      if (S.me.status !== 'approved') stopShop();
      render();
    }, function(){ S.st = 'nodb'; render(); }));
    db.doc('wscerts/' + u.uid).get().then(function(s){ S.cert = s.exists ? s.data() : null; render(); }).catch(function(){});
  }
  function startShop(u){
    stopShop(); loadCart();
    var db = firebase.firestore();
    shopUnsubs.push(db.doc('wholesale/catalog').onSnapshot(function(snap){ var d = (snap.exists && snap.data()) || {}; S.items = d.items || []; S.set = d.set || {}; render(); }, function(){ S.items = []; render(); }));
    shopUnsubs.push(db.collection('wsorders').where('uid', '==', u.uid).onSnapshot(function(snap){
      S.orders = snap.docs.map(function(d){ var o = d.data(); o.id = d.id; return o; }).sort(function(a, b){ return b.createdAt - a.createdAt; }); render();
    }, function(){}));
    shopUnsubs.push(db.collection('wsclaims').where('uid', '==', u.uid).onSnapshot(function(snap){
      S.claims = snap.docs.map(function(d){ var o = d.data(); o.id = d.id; return o; }); render();
    }, function(){}));
  }

  if (!window.firebase) { S.st = 'nodb'; S.pubLoaded = true; S.pubErr = true; S.pvPending = false; render(); return; }
  firebase.initializeApp(FB_CONFIG);
  try { if (firebase.appCheck) firebase.appCheck().activate(new firebase.appCheck.ReCaptchaEnterpriseProvider(RECAPTCHA_KEY), true); } catch(e) {}
  firebase.auth().onAuthStateChanged(function(u){
    stop(); stopShop(); S.user = u; S.me = null; S.cert = null; S.items = []; S.orders = []; S.claims = []; S.set = {}; if (S.view !== 'catalog') S.view = 'home';
    listenPublic();
    if (!u) { S.st = 'out'; render(); return; }
    S.st = 'loading'; render(); listen(u);
  });
})();
