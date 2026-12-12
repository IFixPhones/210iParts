(function(){
  'use strict';
  var FB_CONFIG = {apiKey:"AIzaSyADty-4Af9uDsTSY5MDUr0pfDlSF3HS9DI", authDomain:"ifixphones-ca10e.firebaseapp.com", projectId:"ifixphones-ca10e", storageBucket:"ifixphones-ca10e.firebasestorage.app", messagingSenderId:"230387153893", appId:"1:230387153893:web:ddbdac71ff0b1c56284d0c"};
  var RECAPTCHA_KEY = '6LdHexcuAAAAADCVpbaYhNkujz-cz2o-S3rcdp7C';
  var PO_TOKEN = 'a5kkcfdzh96mzd9vvq56cof48ncp38', PO_USER = 'uku53twtd8174esng6mszeyofke9kh';
  var DEF = {name:'210 iParts', phone:'(210) 773-3548', pickup:'9055 Marbach Rd, Suite 105, San Antonio, TX 78245', hours:'Mon–Sat 10am–8pm · Sun 12–6pm', brand:'JK', warrantyDays:30,
    warranty:'1-month warranty on every screen for defects: no image, no touch, dead pixels or flicker that shows up in normal use. Not covered: cracks, pressure marks, lines or spots from damage, water damage, bent or torn flex cables, or a screen that was damaged during or after install. Test every screen before you install it.',
    tiers:[{n:10, pct:3}, {n:20, pct:5}], cardPct:3, taxRate:8.25, seller:'UBRINGIFIX INC dba 210 iParts'};
  var S = {st:'loading', view:'home', grade:'all', series:'all', model:'', stockOnly:false, sort:'model', layout:'grid', q:'', cart:{}, items:[], pub:[], pubSet:{}, set:{}, orders:[], claims:[], me:null, cert:null, user:null};
  var unsubs = [], shopUnsubs = [];

  /* ---------- small helpers ---------- */
  function $(s, r){ return (r || document).querySelector(s); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function r2(n){ return Math.round((Number(n) || 0) * 100 + 1e-9) / 100; }
  function rHE(n){ var c = n * 100, f = Math.floor(c), d = c - f; if (Math.abs(d - 0.5) < 1e-7) return (f % 2 === 0 ? f : f + 1) / 100; return Math.round(c) / 100; }
  function money(n){ n = r2(n); var a = Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (n < 0 ? '−$' : '$') + a; }
  function digits(s){ return String(s || '').replace(/\D/g, ''); }
  function fmtPhone(s){ var d = digits(s).slice(-10); return d.length === 10 ? '(' + d.slice(0,3) + ') ' + d.slice(3,6) + '-' + d.slice(6) : String(s || ''); }
  function telHref(s){ return 'tel:+1' + digits(s).slice(-10); }
  function toast(m){ var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function(){ t.classList.remove('on'); }, 2800); }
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

  /* ---------- catalog ---------- */
  var approved = function(){ return S.me && S.me.status === 'approved'; };
  function list(){ return approved() ? S.items : S.pub; }
  function kind(i){ return i.grade === 'oled' ? 'oled' : 'incell'; }
  function KIND(k){ return (cfg().brand ? cfg().brand + ' ' : '') + (k === 'oled' ? 'Soft OLED' : 'Incell'); }
  var KORDER = {oled:0, incell:1};
  function seriesOf(m){ var x = /iPhone (\d+)/.exec(m); if (x) return x[1]; if (/Air/.test(m)) return '17'; return 'Other'; }
  var MODEL_ORDER = ['iPhone 17 Pro Max','iPhone 17 Pro','iPhone Air','iPhone 17','iPhone 17e','iPhone 16 Pro Max','iPhone 16 Pro','iPhone 16 Plus','iPhone 16','iPhone 16e','iPhone 15 Pro Max','iPhone 15 Pro','iPhone 15 Plus','iPhone 15','iPhone 14 Pro Max','iPhone 14 Pro','iPhone 14 Plus','iPhone 14','iPhone 13 Pro Max','iPhone 13 Pro','iPhone 13','iPhone 13 mini','iPhone 12 Pro Max','iPhone 12 Pro','iPhone 12','iPhone 12 mini','iPhone 11 Pro Max','iPhone 11 Pro','iPhone 11','iPhone XS Max','iPhone XS','iPhone XR','iPhone X'];
  function mrank(m){ var i = MODEL_ORDER.indexOf(m); return i < 0 ? 999 : i; }
  function shortModel(m){ return String(m || '').replace(/^iPhone\s*/, ''); }
  function sku(i){ var m = shortModel(i.model).replace(/ Pro Max/,'PM').replace(/ Plus/,'PL').replace(/ Pro/,'P').replace(/ mini/,'MN').replace(/Air/,'AIR').replace(/[^0-9A-Za-z]/g,'').toUpperCase(); return '210-' + m + '-' + (kind(i) === 'oled' ? 'OLED' : 'INC'); }
  function itemById(id){ return list().filter(function(i){ return i.id === id; })[0]; }
  function liveItem(id){ return S.items.filter(function(x){ return x.id === id; })[0]; }
  function loadCart(){ try { S.cart = JSON.parse(localStorage.getItem('w210_cart_' + S.user.uid) || '{}') || {}; } catch(e) { S.cart = {}; } }
  function saveCart(){ try { localStorage.setItem('w210_cart_' + S.user.uid, JSON.stringify(S.cart)); } catch(e) {} }
  function cartLines(){ return Object.keys(S.cart).map(function(id){ var i = liveItem(id); return i && S.cart[id] > 0 ? {item:i, qty:Math.min(S.cart[id], Math.max(0, i.avail))} : null; }).filter(function(x){ return x && x.qty > 0; }); }
  function cartCount(){ return cartLines().reduce(function(a, l){ return a + l.qty; }, 0); }
  function exempt(){ return !!(S.me && S.me.taxExempt); }
  function tiers(){ return (cfg().tiers || []).filter(function(t){ return t && t.n > 0 && t.pct > 0; }).sort(function(a, b){ return a.n - b.n; }); }
  function tierFor(n){ var p = 0; tiers().forEach(function(t){ if (n >= t.n) p = t.pct; }); return p; }
  function nextTier(n){ return tiers().filter(function(t){ return t.n > n; })[0]; }
  /* Order math. Bulk discount applies to Soft OLED screens only. */
  function totals(lines, ex){
    var sub = 0, oledSub = 0, oledQty = 0;
    lines.forEach(function(l){ var a = l.qty * l.price; sub += a; if (l.grade === 'oled') { oledSub += a; oledQty += l.qty; } });
    sub = r2(sub); oledSub = r2(oledSub);
    var pct = tierFor(oledQty), disc = pct ? rHE(oledSub * pct / 100) : 0, net = r2(sub - disc);
    var rate = ex ? 0 : num(cfg().taxRate), tax = rate ? rHE(net * rate / 100) : 0, total = r2(net + tax);
    return {sub:sub, oledQty:oledQty, oledSub:oledSub, pct:pct, disc:disc, net:net, rate:rate, tax:tax, total:total};
  }
  /* Card price: same math as the shop's Square checkout (3% of the total, then tax on that 3%). */
  function cardExtra(T){ var p = num(cfg().cardPct); if (!p || !T.total) return 0; var fee = rHE(T.total * p / 100); if (!T.rate) return fee; return r2(fee + rHE((T.net + fee) * T.rate / 100) - T.tax); }
  function num(v){ return Number(v) || 0; }
  function stockOf(i, locked){ var av = locked ? (i.inStock ? 5 : 0) : i.avail; return {av:av, html: av <= 0 ? '<span class="stock out">Out of stock</span>' : (!locked && av <= 3) ? '<span class="stock low">Only ' + av + ' left</span>' : '<span class="stock">In stock</span>'}; }
  function count(fn){ return list().filter(fn).length; }

  /* Screen art: drawn, not photos, so every model looks clean and consistent. */
  function art(k, model, big){
    var m = esc(shortModel(model || '')), oled = k === 'oled', c1 = oled ? '#7a5af8' : '#0071e3';
    var fs = m.length > 7 ? 15 : 19;
    return '<svg viewBox="0 0 120 200" aria-hidden="true"' + (big ? ' class="big"' : '') + '><defs><linearGradient id="g' + k + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#23262d"/><stop offset="1" stop-color="#0a0b0e"/></linearGradient></defs>' +
      '<rect x="10" y="4" width="100" height="192" rx="19" fill="#c9ccd2"/><rect x="13" y="7" width="94" height="186" rx="16.5" fill="url(#g' + k + ')"/>' +
      '<rect x="44" y="14" width="32" height="9" rx="4.5" fill="#000"/>' +
      
      '<text x="60" y="104" text-anchor="middle" font-family="-apple-system,Inter,Arial" font-weight="700" font-size="' + fs + '" fill="#fff" letter-spacing="-.5">' + m + '</text>' +
      '<rect x="27" y="118" width="66" height="18" rx="9" fill="' + c1 + '"/><text x="60" y="130.5" text-anchor="middle" font-family="-apple-system,Inter,Arial" font-weight="700" font-size="9" fill="#fff" letter-spacing=".6">' + (oled ? 'SOFT OLED' : 'INCELL') + '</text>' +
      '<text x="60" y="176" text-anchor="middle" font-family="-apple-system,Inter,Arial" font-weight="800" font-size="9" fill="rgba(255,255,255,.5)" letter-spacing=".4">210 iParts</text></svg>';
  }
  function pic(k, model){ return art(k, model); }

  /* ---------- header ---------- */
  var NAV = [['oled','Soft OLED'],['incell','Incell'],['models','Shop by model'],['quick','Quick order'],['deal','Bulk deal'],['warranty','Warranty']];
  function header(){
    var navh = NAV.map(function(n){ return '<button data-a="nav" data-v="' + n[0] + '" aria-current="' + (S.navOn === n[0]) + '">' + n[1] + '</button>'; }).join('');
    $('#mnav').innerHTML = navh; $('#mtabs').innerHTML = navh;
    var h = $('#hact'), n = cartCount();
    if (S.st === 'out' || S.st === 'loading' || S.st === 'nodb') h.innerHTML = '<button class="hbtn" data-a="auth" data-v="signin">Sign in</button><button class="hbtn solid" data-a="auth" data-v="apply">Apply</button>';
    else if (approved()) h.innerHTML = '<button class="hbtn" data-a="view" data-v="orders"><span class="t">Orders</span><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="3" width="12" height="15" rx="2"/><path d="M7 7h6M7 10.5h6M7 14h4"/></svg></button><button class="hbtn" data-a="view" data-v="account" aria-label="Account"><span class="t">Account</span><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="7" r="3.2"/><path d="M3.8 17c.9-3.2 3.3-4.8 6.2-4.8s5.3 1.6 6.2 4.8"/></svg></button><button class="hbtn bagbtn" data-a="cart" aria-label="Bag, ' + n + ' screens"><svg width="17" height="19" viewBox="0 0 17 19" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 6h13l-1 12H3z"/><path d="M5.5 6V4.5a3 3 0 016 0V6"/></svg>' + (n ? '<i>' + n + '</i>' : '') + '</button>';
    else h.innerHTML = '<button class="hbtn" data-a="view" data-v="account">Account</button><button class="hbtn" data-a="signout">Sign out</button>';
    var rib = $('#ribbon'), c = cfg(), t = tiers();
    rib.innerHTML = '<b>Wholesale iPhone screens for repair shops.</b> Same-day pickup in San Antonio' + (t.length ? ' · Bulk deal: up to ' + t[t.length - 1].pct + '% off Soft OLEDs' : '') + ' · <a href="' + telHref(c.phone) + '">' + esc(c.phone) + '</a>';
    var fb = $('#fpick'); if (fb) fb.textContent = c.pickup;
    var fp = $('#fphone'); if (fp) { fp.textContent = 'Call ' + c.phone; fp.href = telHref(c.phone); }
    var ft = $('#ftext'); if (ft) ft.href = 'sms:+1' + digits(c.phone).slice(-10);
    var fm = $('#fmap'); if (fm) fm.href = 'https://maps.google.com/?q=' + encodeURIComponent(c.pickup);
  }

  /* ---------- views ---------- */
  function render(){
    header();
    var app = $('#app');
    if (S.st === 'loading') { app.innerHTML = '<div class="w"><div class="grid" style="margin-top:30px">' + '<div class="skel"></div>'.repeat(4) + '</div></div>'; return; }
    if (S.st === 'nodb') { app.innerHTML = '<div class="w">' + state('⚠️', 'Couldn’t load', 'Check your internet connection and reload the page.') + '</div>'; return; }
    if (S.st === 'nodoc') { app.innerHTML = '<div class="w"><div class="state" style="text-align:left"><h2>Finish your application</h2><p>We need a few details about your shop.</p>' + applyFields(true) + '</div></div>'; return; }
    var me = S.me || {};
    if (S.view === 'account' && S.st === 'in') { app.innerHTML = accountView(); return; }
    if (S.st === 'in' && me.status === 'pending') { app.innerHTML = '<div class="w">' + state('⏳', 'Thanks, ' + esc((me.name || '').split(' ')[0] || 'there') + '!', '<b>' + esc(me.shop) + '</b> is waiting for approval. We review new shops within one business day and reach out at ' + esc(fmtPhone(me.phone)) + '.', certNudge() + '<button class="btn ghost" style="margin-top:14px" data-a="view" data-v="account">Your account</button>') + '</div>' + catalogView(); return; }
    if (S.st === 'in' && (me.status === 'declined' || me.status === 'off')) { app.innerHTML = '<div class="w">' + state('🔒', 'Wholesale access is off', 'This account can’t see wholesale prices right now. Call or text ' + esc(cfg().phone) + ' if you think this is a mistake.', '<button class="btn ghost" style="margin-top:14px" data-a="signout">Sign out</button>') + '</div>'; return; }
    if (S.view === 'orders' && approved()) { app.innerHTML = ordersView(); return; }
    if (S.view === 'catalog') { app.innerHTML = catalogView(); return; }
    app.innerHTML = homeView();
    reveal();
  }
  function certNudge(){
    if (exempt()) return '';
    if (S.cert) return '<p class="hint">We have your resale certificate. Once we check it, your orders are tax-free.</p>';
    return '<p class="hint"><b>Buying tax-free?</b> Upload your signed Texas Resale Certificate (Form 01-339) in your account. Until we have it, 8.25% sales tax is added.</p>';
  }
  function state(ic, h, p, extra){ return '<div class="state"><div class="ic" aria-hidden="true">' + ic + '</div><h2>' + h + '</h2><p>' + p + '</p>' + (extra || '') + '</div>'; }
  var seen = {};
  function reveal(){
    var els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!('IntersectionObserver' in window)) { els.forEach(function(e){ e.classList.add('on'); }); return; }
    var io = new IntersectionObserver(function(es){ es.forEach(function(x){ if (x.isIntersecting) { x.target.classList.add('on'); seen[x.target.getAttribute('data-r')] = 1; io.unobserve(x.target); } }); }, {threshold:.08});
    els.forEach(function(e){ if (seen[e.getAttribute('data-r')]) e.classList.add('on'); else io.observe(e); });
  }
  function dealBlock(){
    var t = tiers(); if (!t.length) return '';
    return '<div class="deal"><div><h3>Bulk deal on Soft OLED.</h3><p>Order more Soft OLED screens in one order and the whole OLED part of your order gets cheaper. Mix any models. Incell screens are already priced as low as we go.</p></div><div class="tiers">' +
      t.map(function(x){ return '<div><b>' + x.pct + '% off</b><span>' + x.n + '+ Soft OLEDs</span></div>'; }).join('') + '</div></div>';
  }
  function homeView(){
    var L = list(), h = '', c = cfg();
    if (approved()) {
      var open = S.orders.filter(function(o){ return ['new','confirmed','ready'].indexOf(o.status) > -1; }).length;
      h += '<section class="hero welcome"><div class="w"><div><div class="eyebrow">Welcome back, ' + esc((S.me.name || '').split(' ')[0] || 'partner') + '.</div><h1>' + esc(S.me.shop || 'Your shop') + '</h1></div><div class="stats"><div><b>' + L.filter(function(i){ return i.avail > 0; }).length + '</b><span>Screens in stock</span></div><div><b>' + open + '</b><span>Open orders</span></div><div><b>' + (exempt() ? 'Tax-free' : (num(c.taxRate) + '%')) + '</b><span>Sales tax</span></div></div></div></section>';
    } else {
      h += '<section class="hero"><div class="w"><div><div class="eyebrow">210 iParts · San Antonio</div><h1>iPhone screens for repair shops.<br><em>Pick up today.</em></h1><p>' + esc(c.brand || 'Quality') + ' Soft OLED and Incell screens for iPhone 11 to 17, in stock in San Antonio. No shipping wait, no shipping damage. Test them at the counter before you pay.</p><div class="cta"><button class="btn" data-a="auth" data-v="apply">Apply for an account</button><button class="more" data-a="nav" data-v="all">Browse screens</button></div></div><div class="heroart" aria-hidden="true">' + art('oled', 'iPhone 17 Pro Max', true) + art('incell', 'iPhone 13', true) + '</div></div></section>';
    }
    h += '<section class="sec"><div class="w reveal" data-r="cats"><div class="shead"><div><h2>Two grades. No guesswork.</h2><p class="lead">Pick by what your customer wants to pay.</p></div></div><div class="cats">' +
      catTile('oled', 'dark', 'Top grade', KIND('oled') + ' screens', 'Thin, bright and true blacks. The closest fit and feel to the original.') +
      catTile('incell', '', 'Value grade', KIND('incell') + ' screens', 'A dependable LCD with built-in touch, for your budget repairs.') + '</div></div></section>';
    h += '<section class="sec" id="deal"><div class="w reveal" data-r="deal">' + dealBlock() + '</div></section>';
    h += '<section class="sec" id="models"><div class="w reveal" data-r="models"><div class="shead"><div><h2>Shop by model.</h2><p class="lead">Pick the iPhone you’re fixing.</p></div><button class="more" data-a="nav" data-v="all">Browse all screens</button></div>' + modelsBlock() + '</div></section>';
    h += '<section class="sec"><div class="w reveal" data-r="facts"><div class="shead"><div><h2>Why shops buy local.</h2></div></div><div class="facts"><div><b>Same day</b><span>Order in the morning, pick up the same day. No waiting on a delivery truck.</span></div><div><b>Test at pickup</b><span>Power them on at the counter before you pay. Nothing gets crushed in shipping.</span></div><div><b>' + Math.round(num(c.warrantyDays) / 30) + '-month warranty</b><span>On every screen, for defects. Swap it at the counter.</span></div><div><b>Tax-free</b><span>With your Texas resale certificate on file.</span></div></div></div></section>';
    if (!approved()) h += '<div class="w"><section class="steps reveal" data-r="steps"><div><div class="n">Step 1</div><h3>Apply.</h3><p>Open a free account for your shop. It takes about a minute.</p></div><div><div class="n">Step 2</div><h3>Get approved.</h3><p>We check your shop within one business day and let you know.</p></div><div><div class="n">Step 3</div><h3>Order and pick up.</h3><p>Send your order online. We get it ready. Pay with Zelle, cash or card at pickup.</p></div></section></div>';
    h += '<section class="sec" id="faq"><div class="w reveal" data-r="faq"><div class="shead"><div><h2>Questions.</h2></div></div><div class="faq">' + faqs().map(function(f){ return '<details><summary>' + esc(f[0]) + '</summary><p>' + f[1] + '</p></details>'; }).join('') + '</div></div></section><div style="height:70px"></div>';
    return h;
  }
  function faqs(){
    var c = cfg(), t = tiers();
    return [
      ['Who can buy?', 'Repair shops and phone businesses. Apply with your shop details. We approve shops within one business day.'],
      ['Do you ship?', 'Not yet. Every order is pickup only at ' + esc(c.pickup) + '. That way you can test your screens at the counter, and nothing gets damaged in shipping.'],
      ['How do I pay?', 'At pickup, with Zelle, cash or card. Cards pay the card price, ' + num(c.cardPct) + '% more. For Zelle, send it at the counter. We release the order once the payment shows in our bank.'],
      ['How does the bulk deal work?', t.length ? 'It counts the Soft OLED screens in one order, any models. ' + t.map(function(x){ return x.n + '+ gets ' + x.pct + '% off'; }).join(', ') + ', taken off the Soft OLED screens in that order. Incell screens are not part of the deal.' : 'There’s no bulk deal right now.'],
      ['Can I buy tax-free?', 'Yes, if you hold a Texas sales tax permit. Upload a signed Texas Resale Certificate (Form 01-339) in your account. Fill in the seller as <b>' + esc(c.seller) + ', ' + esc(c.pickup) + '</b>. We check it, then your orders are tax-free.'],
      ['What’s the warranty?', esc(c.warranty)],
      ['What if a screen is bad?', 'Report it from My orders within ' + num(c.warrantyDays) + ' days, then bring it in. We test it and swap it for a working one. If we’re out of that screen, we refund it.']
    ];
  }
  function catTile(k, cls, small, title, text){
    return '<button class="cat ' + cls + '" data-a="nav" data-v="' + k + '"><small>' + small + '</small><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p><span class="go">Shop ' + count(function(i){ return kind(i) === k; }) + ' screens</span><span class="catart" aria-hidden="true">' + art(k, k === 'oled' ? 'iPhone 16 Pro Max' : 'iPhone 14') + '</span></button>';
  }
  function modelsBlock(){
    var L = list(), by = {};
    L.forEach(function(i){ by[i.model] = (by[i.model] || 0) + 1; });
    var gens = {}; MODEL_ORDER.forEach(function(m){ var g = seriesOf(m); (gens[g] = gens[g] || []).push(m); });
    var order = ['17','16','15','14','13','12','11'];
    var rows = order.map(function(g){
      var ms = (gens[g] || []).filter(function(m){ return by[m]; });
      if (!ms.length) return '';
      return '<div class="gen"><b>iPhone ' + g + ' family</b><div class="chips">' + ms.map(function(m){ return '<button class="chip" data-a="model" data-v="' + esc(m) + '">' + esc(shortModel(m)) + ' <i>' + by[m] + '</i></button>'; }).join('') + '</div></div>';
    }).join('');
    return rows ? '<div class="gens">' + rows + '</div>' : '<div class="empty" style="padding:30px 10px"><p>Screens are being added. Check back soon.</p></div>';
  }
  function filtered(){
    var q = S.q.toLowerCase().trim();
    var r = list().filter(function(i){
      var k = kind(i);
      if (S.grade !== 'all' && k !== S.grade) return false;
      if (S.series !== 'all' && seriesOf(i.model) !== S.series) return false;
      if (S.model && i.model !== S.model) return false;
      if (S.stockOnly && !(approved() ? i.avail > 0 : i.inStock)) return false;
      if (q) { var hay = (i.model + ' ' + shortModel(i.model) + ' ' + KIND(k) + ' ' + sku(i) + ' screen lcd display ' + (k === 'oled' ? 'soft oled' : 'incell')).toLowerCase(); if (!q.split(/\s+/).every(function(w){ return hay.indexOf(w) > -1; })) return false; }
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
    var title = S.model ? S.model + ' screens' : S.grade === 'oled' ? KIND('oled') + ' screens' : S.grade === 'incell' ? KIND('incell') + ' screens' : S.series !== 'all' ? 'iPhone ' + S.series + ' family' : S.q ? 'Results for “' + esc(S.q) + '”' : 'All screens';
    var crumb = '<div class="crumb"><button data-a="home">210 iParts</button><span>›</span>' + (S.model ? '<button data-a="series" data-v="' + seriesOf(S.model) + '">iPhone ' + seriesOf(S.model) + ' family</button><span>›</span><span>' + esc(S.model) + '</span>' : '<span>' + title + '</span>') + '</div>';
    var opt = function(a, v, label, on, n){ return '<button class="opt" data-a="' + a + '" data-v="' + v + '" aria-pressed="' + on + '">' + label + (n != null ? '<i>' + n + '</i>' : '') + '</button>'; };
    var ser = ['all','17','16','15','14','13','12','11'].filter(function(s){ return s === 'all' || L.some(function(i){ return seriesOf(i.model) === s; }); });
    var side = '<aside class="side" aria-label="Filters">' +
      '<h4>Grade</h4><div class="grp">' + opt('grade','all','All screens',S.grade==='all',L.length) + opt('grade','oled','Soft OLED',S.grade==='oled',count(function(i){ return kind(i)==='oled'; })) + opt('grade','incell','Incell',S.grade==='incell',count(function(i){ return kind(i)==='incell'; })) + '</div>' +
      '<h4 class="grp-series">Series</h4><div class="grp grp-series">' + ser.map(function(s){ return opt('series', s, s === 'all' ? 'All models' : 'iPhone ' + s, S.series === s && !S.model); }).join('') + '</div>' +
      '<h4>Availability</h4><label class="tog"><input type="checkbox" data-a="stockonly"' + (S.stockOnly ? ' checked' : '') + '> In stock only</label>' +
      '</aside>';
    var tools = '<div class="tools"><div><h2>' + title + '</h2><div class="count">' + items.length + ' screen' + (items.length === 1 ? '' : 's') + (locked ? ' · prices after approval' : '') + '</div></div><div class="tright">' +
      (approved() ? '<select class="sel" data-a="sort" aria-label="Sort"><option value="model"' + (S.sort==='model'?' selected':'') + '>Newest model</option><option value="plh"' + (S.sort==='plh'?' selected':'') + '>Price: low to high</option><option value="phl"' + (S.sort==='phl'?' selected':'') + '>Price: high to low</option></select>' : '') +
      '<div class="vt" role="group" aria-label="View"><button data-a="layout" data-v="grid" aria-pressed="' + (S.layout==='grid') + '">Grid</button><button data-a="layout" data-v="list" aria-pressed="' + (S.layout==='list') + '">List</button></div></div></div>';
    var body;
    if (cfg().closed) body = '<div class="empty"><h3>Ordering is paused right now.</h3><p>Call or text ' + esc(cfg().phone) + ' for screens today.</p></div>';
    else if (!L.length) body = '<div class="empty"><h3>New stock is on the way.</h3><p>' + (approved() ? 'Check back shortly.' : 'Apply now so you’re ready when it lands.') + '</p></div>';
    else if (!items.length) body = '<div class="empty"><h3>No matches.</h3><p>Try another filter or a shorter search, like “14 Pro”.</p></div>';
    else if (S.layout === 'list') body = listView(items, locked);
    else body = '<div class="grid">' + items.map(function(i){ return card(i, locked); }).join('') + '</div>';
    return '<div class="w" style="padding-top:22px">' + crumb + '<div class="catalog">' + side + '<div>' + tools + (approved() ? dealNote() : '') + body + '</div></div></div>';
  }
  function dealNote(){
    var t = tiers(); if (!t.length) return '';
    var n = cartLines().reduce(function(a, l){ return a + (kind(l.item) === 'oled' ? l.qty : 0); }, 0), p = tierFor(n), nx = nextTier(n);
    return '<div class="dealbar' + (p ? ' on' : '') + '" style="margin:0 0 16px">' + (p ? '<b>' + p + '% off</b> your ' + n + ' Soft OLEDs.' + (nx ? ' Add ' + (nx.n - n) + ' more for ' + nx.pct + '% off.' : '') : '<b>Bulk deal:</b> ' + t.map(function(x){ return x.pct + '% off ' + x.n + '+'; }).join(' · ') + ' Soft OLEDs in one order.' + (n ? ' You have ' + n + '.' : '')) + '</div>';
  }
  function buyBox(i, locked){
    var s = stockOf(i, locked);
    if (locked) return '<div class="buy"><button class="lockp" data-a="auth" data-v="' + (S.st === 'in' ? 'none' : 'signin') + '"' + (S.st === 'in' ? ' disabled' : '') + '>' + (S.st === 'in' ? 'Price after approval' : 'Sign in for price') + '</button></div>';
    var n = S.cart[i.id] || 0;
    return '<div class="buy">' + (n ? '<div class="qty"><button data-a="q" data-id="' + esc(i.id) + '" data-v="-1" aria-label="One less">−</button><b>' + n + '</b><button data-a="q" data-id="' + esc(i.id) + '" data-v="1" aria-label="One more"' + (n >= i.avail ? ' disabled' : '') + '>+</button></div><button class="add" style="background:var(--bg);color:var(--link)" data-a="cart">Bag ›</button>'
      : '<button class="add" data-a="q" data-id="' + esc(i.id) + '" data-v="1"' + (s.av <= 0 ? ' disabled' : '') + '>' + (s.av <= 0 ? 'Sold out' : 'Add to bag') + '</button>') + '</div>';
  }
  function card(i, locked){
    var k = kind(i), s = stockOf(i, locked), c = cfg();
    var pills = '<span class="pill wa">' + Math.round(num(c.warrantyDays) / 30) + '-mo warranty</span>' + (k === 'oled' && tiers().length ? '<span class="pill">Bulk deal</span>' : '') + (SHARED[i.model + '|' + k] ? '<span class="pill">Fits 2 models</span>' : '');
    return '<article class="card"><button class="thumb" data-a="detail" data-id="' + esc(i.id) + '" aria-label="Details for ' + esc(i.model) + ' ' + esc(KIND(k)) + '">' + pic(k, i.model) + '</button>' +
      '<div class="cbody"><div class="grade ' + k + '">' + esc(KIND(k)) + '</div><h3><button class="tlink" data-a="detail" data-id="' + esc(i.id) + '">' + esc(i.model) + ' screen</button></h3><div class="sku">' + sku(i) + '</div>' +
      '<div class="meta">' + pills + '</div>' +
      '<div class="prow"><span class="price">' + (locked ? '' : money(i.price)) + '</span>' + s.html + '</div>' + buyBox(i, locked) + '</div></article>';
  }
  function listView(items, locked){
    var rows = items.map(function(i){
      var k = kind(i), s = stockOf(i, locked), n = S.cart[i.id] || 0;
      return '<tr><td><button class="mini" data-a="detail" data-id="' + esc(i.id) + '" aria-label="Details">' + pic(k, i.model) + '</button></td>' +
        '<td class="nm"><b>' + esc(i.model) + '</b><span>' + esc(KIND(k)) + '</span></td>' +
        '<td class="hide-s sku">' + sku(i) + '</td><td>' + s.html + '</td>' +
        '<td style="text-align:right;font-weight:600">' + (locked ? '—' : money(i.price)) + '</td>' +
        '<td style="text-align:right">' + (locked ? '' : '<input class="qin" type="number" min="0" max="' + Math.max(0, i.avail) + '" inputmode="numeric" data-q="' + esc(i.id) + '" value="' + (n || '') + '" placeholder="0"' + (s.av <= 0 ? ' disabled' : '') + ' aria-label="Quantity for ' + esc(i.model) + ' ' + esc(KIND(k)) + '">') + '</td></tr>';
    }).join('');
    return '<table class="qtable"><thead><tr><th></th><th>Screen</th><th class="hide-s">Part #</th><th>Stock</th><th style="text-align:right">Price</th><th style="text-align:right">Qty</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      (locked ? '<div class="qbar"><span class="hint" style="margin:0">Sign in to see prices and order by quantity.</span><button class="btn" data-a="auth" data-v="signin">Sign in</button></div>'
        : '<div class="qbar"><span id="qsum" class="hint" style="margin:0">' + cartCount() + ' screens in bag · ' + money(totals(cartLines().map(lineOf), exempt()).net) + '</span><button class="btn" data-a="cart">Review bag</button></div>');
  }
  function lineOf(l){ return {id:l.item.id, model:l.item.model, grade:kind(l.item), label:KIND(kind(l.item)), price:l.item.price, qty:l.qty}; }

  /* ---------- orders ---------- */
  var ST = {new:'Sent', confirmed:'Confirmed', ready:'Ready for pickup', done:'Picked up', cancelled:'Cancelled'};
  function ordersView(){
    var h = '<div class="w page"><div class="crumb"><button data-a="home">210 iParts</button><span>›</span><span>My orders</span></div><h2 style="margin-top:8px">My orders</h2>';
    if (!S.orders.length) return h + '<div class="empty"><h3>No orders yet</h3><p>Add screens to your bag and send your first order.</p><button class="btn" style="margin-top:14px" data-a="nav" data-v="all">Shop screens</button></div></div>';
    var c = cfg();
    return h + '<div class="orders">' + S.orders.map(function(o){
      var d = new Date(o.createdAt), tt = o.final || o, open = ['new','confirmed','ready'].indexOf(o.status) > -1;
      var inWarr = o.status === 'done' && o.doneAt && Date.now() - o.doneAt < num(c.warrantyDays) * 864e5;
      var cl = S.claims.filter(function(x){ return x.orderId === o.id; });
      return '<article class="ord"><div class="hd"><div><b style="font-size:16px">Order ' + esc(o.code) + '</b><div class="hint" style="margin-top:2px">' + d.toLocaleDateString('en-US', {month:'short', day:'numeric'}) + ' · ' + d.toLocaleTimeString('en-US', {hour:'numeric', minute:'2-digit'}) + ' · Pickup</div></div><span class="st ' + esc(o.status) + '">' + esc(ST[o.status] || o.status) + '</span></div>' +
        (o.status === 'ready' ? '<p class="readynote">Ready at ' + esc(c.pickup) + '. ' + esc(c.hours) + '.</p>' : '') +
        '<ul>' + (tt.items || []).map(function(l){ return '<li><span>' + l.qty + ' × ' + esc(l.model) + ' · ' + esc(l.label) + '</span><span>' + money(l.qty * l.price) + '</span></li>'; }).join('') + '</ul>' +
        (tt.disc ? '<div class="ordl"><span>Bulk OLED deal (' + tt.pct + '%)</span><span>' + money(-tt.disc) + '</span></div>' : '') +
        '<div class="ordl"><span>' + (tt.rate ? 'Sales tax ' + tt.rate + '%' : 'Sales tax (resale certificate)') + '</span><span>' + money(tt.tax) + '</span></div>' +
        (o.pay && o.pay.extra ? '<div class="ordl"><span>Card price</span><span>' + money(o.pay.extra) + '</span></div>' : '') +
        '<div class="t"><span>' + (o.status === 'done' ? 'Paid' + (o.pay && o.pay.method ? ' · ' + esc(o.pay.method) : '') : 'Total') + '</span><span>' + money(o.status === 'done' && o.pay ? o.pay.amount : tt.total) + '</span></div>' +
        (o.priceNote ? '<p class="hint">' + esc(o.priceNote) + '</p>' : '') +
        (o.shopNote ? '<p class="hint">Note from 210 iParts: ' + esc(o.shopNote) + '</p>' : '') +
        cl.map(function(x){ return '<p class="hint">Warranty claim for ' + esc(x.model) + ': <b>' + esc({open:'We’re checking it', ok:'Approved', no:'Not covered'}[x.status] || x.status) + '</b>' + (x.reply ? '. ' + esc(x.reply) : '') + '</p>'; }).join('') +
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
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>210 iParts ' + esc(o.code) + '</title><style>body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#1d1d1f;max-width:720px;margin:30px auto;padding:0 18px}h1{font-size:26px;margin:0;letter-spacing:-.02em}.top{display:flex;justify-content:space-between;gap:20px;border-bottom:2px solid #1d1d1f;padding-bottom:14px}.sub{color:#6e6e73;font-size:13px;line-height:1.5}table{width:100%;border-collapse:collapse;margin-top:18px;font-size:14px}th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#6e6e73;border-bottom:1px solid #d2d2d7;padding:6px}td{padding:8px 6px;border-bottom:1px solid #eee}.n{text-align:right;white-space:nowrap}tr.b td{font-weight:700;font-size:16px;border-bottom:0}.fine{font-size:11.5px;color:#6e6e73;line-height:1.5;margin-top:22px}.sig{margin-top:28px;display:flex;gap:30px}.sig div{flex:1;border-top:1px solid #86868b;padding-top:6px;font-size:11.5px;color:#6e6e73}</style></head><body>' +
      '<div class="top"><div><h1>210 iParts</h1><div class="sub">' + esc(c.seller) + '<br>' + esc(c.pickup) + '<br>' + esc(c.phone) + '</div></div><div class="sub" style="text-align:right"><b style="color:#1d1d1f;font-size:16px">' + (o.status === 'done' ? 'Receipt' : 'Order') + ' ' + esc(o.code) + '</b><br>' + dateStr(d) + '<br>' + esc(ST[o.status] || o.status) + '</div></div>' +
      '<div class="sub" style="margin-top:14px"><b style="color:#1d1d1f">Sold to:</b> ' + esc(me.shop || o.shop) + ' · ' + esc(me.name || o.name) + ' · ' + esc(fmtPhone(me.phone || o.phone)) + (me.taxId ? ' · TX permit ' + esc(me.taxId) : '') + '</div>' +
      '<table><thead><tr><th>Screen</th><th class="n">Qty</th><th class="n">Each</th><th class="n">Amount</th></tr></thead><tbody>' + rows +
      tl('Subtotal', money(tt.sub)) + (tt.disc ? tl('Bulk OLED deal (' + tt.pct + '%)', money(-tt.disc)) : '') + tl(tt.rate ? 'Sales tax ' + tt.rate + '%' : 'Sales tax: exempt, resale certificate on file', money(tt.tax)) +
      (o.pay && o.pay.extra ? tl('Card price', money(o.pay.extra)) : '') + tl(o.status === 'done' && o.pay ? 'Paid · ' + esc(o.pay.method || '') : 'Total', money(o.status === 'done' && o.pay ? o.pay.amount : tt.total), true) + '</tbody></table>' +
      '<p class="fine"><b>Warranty:</b> ' + esc(c.warranty) + ' Keep the protective film on until the screen is tested. Report a bad screen within ' + num(c.warrantyDays) + ' days from My orders.</p>' +
      (o.status === 'done' ? '<p class="fine">Screens were tested and received in good condition at pickup.</p>' : '<div class="sig"><div>Received in good condition (signature)</div><div>Date</div></div>') + '</body></html>';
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
    var tax = exempt() ? '<span class="badge ok">Tax-free</span>' : cert ? '<span class="badge wait">Certificate under review</span>' : '<span class="badge no">Paying 8.25% sales tax</span>';
    return '<div class="w page"><div class="crumb"><button data-a="home">210 iParts</button><span>›</span><span>Account</span></div><h2 style="margin-top:8px">' + esc(me.shop || 'Your account') + '</h2>' +
      '<div class="acct"><div class="box"><h3>Shop details</h3><dl><dt>Status</dt><dd>' + esc({pending:'Waiting for approval', approved:'Approved', declined:'Not approved', off:'Access off'}[me.status] || '—') + '</dd><dt>Contact</dt><dd>' + esc(me.name || '') + ' · ' + esc(fmtPhone(me.phone)) + '</dd><dt>Email</dt><dd>' + esc((S.user || {}).email || '') + '</dd><dt>Address</dt><dd>' + esc([me.address, me.city, me.zip].filter(Boolean).join(', ') || '—') + '</dd><dt>Texas sales tax permit</dt><dd>' + esc(me.taxId || 'Not given') + '</dd></dl><p class="hint">To change these, call or text ' + esc(c.phone) + '.</p><div style="display:flex;gap:16px;margin-top:10px"><button class="link" data-a="auth" data-v="reset">Change password</button><button class="link" style="color:var(--red)" data-a="signout">Sign out</button></div></div>' +
      '<div class="box"><h3>Tax-free buying</h3><p style="margin-top:8px">' + tax + '</p>' +
      (exempt() ? '<p class="hint">Your resale certificate is on file. Sales tax isn’t added to your orders.</p>' :
        '<p class="hint">If you hold a Texas sales tax permit, you can buy screens for resale tax-free. Fill out and sign a <a href="https://comptroller.texas.gov/forms/01-339.pdf" target="_blank" rel="noopener">Texas Resale Certificate (Form 01-339)</a>:</p><ul class="steplist"><li><b>Seller:</b> ' + esc(c.seller) + ', ' + esc(c.pickup) + '</li><li><b>Items:</b> “Cell phone replacement screens for resale in repairs”</li><li>Your 11-digit permit number, signature and date</li></ul>' +
        '<label class="filebtn"><input type="file" accept="image/*,application/pdf" id="certfile" data-a="certfile">📄 ' + (cert ? 'Replace your certificate photo' : 'Upload a photo of your certificate') + '</label><div class="err" id="cert-err" role="alert"></div>' +
        (cert && cert.img ? '<img class="certprev" src="' + esc(cert.img) + '" alt="Your resale certificate">' : '') + '<p class="hint">A clear photo works. We keep it on file as Texas law requires, and only we can see it.</p>') + '</div></div>' +
      '<div class="acct" style="grid-template-columns:1fr"><div class="box"><h3>Pickup</h3><p class="hint" style="margin-top:6px">' + esc(c.pickup) + ' · ' + esc(c.hours) + '</p><p class="hint">Pay with Zelle, cash or card at pickup. Cards pay the card price, ' + num(c.cardPct) + '% more.' + (approved() && c.zelle ? ' Zelle: <b>' + esc(c.zelle) + '</b>.' : '') + '</p></div></div></div>';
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

  /* ---------- product details ---------- */
  var detail = null;
  var SHARED = {'iPhone 12|incell':['iPhone 12','iPhone 12 Pro'],'iPhone 12 Pro|incell':['iPhone 12','iPhone 12 Pro'],'iPhone 12|oled':['iPhone 12','iPhone 12 Pro'],'iPhone 12 Pro|oled':['iPhone 12','iPhone 12 Pro'],'iPhone 16e|incell':['iPhone 16e','iPhone 17e'],'iPhone 17e|incell':['iPhone 16e','iPhone 17e']};
  function info(i){
    var k = kind(i), c = cfg(), W = ['Warranty', Math.round(num(c.warrantyDays) / 30) + ' month for defects (not physical damage)'];
    if (k === 'oled') return {desc:'Our top grade: a flexible (soft) OLED screen assembly. Thin and bright, with deep blacks and rich color. The closest look and feel to the original screen.',
      rows:[['Grade','Soft (flexible) OLED'],['Brand', c.brand || '—'],['Look','Bright, deep blacks, thin like the original'],W,['Pickup','Test it at the counter before you pay']]};
    return {desc:'Our value grade: an Incell LCD screen assembly with the touch layer built into the display. A dependable choice when your customer wants the lowest price.',
      rows:[['Grade','Incell LCD with built-in touch'],['Brand', c.brand || '—'],['Look','Good brightness; blacks not as deep as OLED'],W,['Pickup','Test it at the counter before you pay']]};
  }
  function openDetail(id){
    var i = itemById(id); if (!i) return;
    closeDetail();
    var k = kind(i), locked = !approved(), inf = info(i), s = stockOf(i, locked), fits = SHARED[i.model + '|' + k];
    var el = document.createElement('div'); el.className = 'scrim center'; detail = el; el.dataset.id = id;
    el.innerHTML = '<div class="pd" role="dialog" aria-modal="true" aria-labelledby="pd-h"><button class="x" data-close aria-label="Close">×</button><div class="pdg">' +
      '<div class="zoom" id="pd-z">' + art(k, i.model, true) + '</div>' +
      '<div class="pdi"><div class="grade ' + k + '">' + esc(KIND(k)) + '</div><h2 id="pd-h">' + esc(i.model) + ' screen</h2><div class="sub">Part # ' + sku(i) + '</div>' +
      '<div class="meta"><span class="pill wa">' + Math.round(num(cfg().warrantyDays) / 30) + '-month warranty</span>' + (k === 'oled' && tiers().length ? '<span class="pill">Bulk deal</span>' : '') + '</div>' +
      (locked ? '' : '<div class="price">' + money(i.price) + '</div>') + '<div style="margin-top:4px">' + s.html + '</div>' + buyBox(i, locked) +
      '<p class="desc">' + esc(inf.desc) + '</p><ul class="feat">' + inf.rows.map(function(r){ return '<li><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></li>'; }).join('') + '</ul>' +
      (fits ? '<div class="fits">Fits ' + fits.map(esc).join(' and ') + '.</div>' : '') + '</div></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function(e){ if (e.target === el || e.target.closest('[data-close]')) closeDetail(); else if (e.target.closest('#pd-z')) $('#pd-z', el).classList.toggle('on'); });
    var x = el.querySelector('.x'); if (x) x.focus();
  }
  function closeDetail(){ if (detail) { detail.remove(); detail = null; } }

  /* ---------- bag ---------- */
  var drawer = null;
  function closeDrawer(){ if (drawer) { drawer.remove(); drawer = null; } }
  function openCart(){
    closeDrawer(); closeDetail();
    var lines = cartLines(), T = totals(lines.map(lineOf), exempt()), c = cfg(), nx = nextTier(T.oledQty);
    var el = document.createElement('div'); drawer = el;
    el.innerHTML = '<div class="scrim" data-close></div><aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="cart-h"><div class="dh"><h2 id="cart-h">Your bag</h2><button class="x" data-close aria-label="Close">×</button></div>' +
      (lines.length ? '<div class="db">' + lines.map(function(l){ var k = kind(l.item); return '<div class="line"><div class="mini">' + pic(k, l.item.model) + '</div><div class="nm">' + esc(l.item.model) + '<span>' + esc(KIND(k)) + ' · ' + money(l.item.price) + '</span></div><div class="qty"><button data-a="q" data-id="' + esc(l.item.id) + '" data-v="-1" aria-label="One less">−</button><b>' + l.qty + '</b><button data-a="q" data-id="' + esc(l.item.id) + '" data-v="1" aria-label="One more"' + (l.qty >= l.item.avail ? ' disabled' : '') + '>+</button></div><div class="lt">' + money(l.qty * l.item.price) + '</div></div>'; }).join('') +
        (tiers().length ? '<div class="dealbar' + (T.pct ? ' on' : '') + '">' + (T.pct ? '<b>' + T.pct + '% off</b> your ' + T.oledQty + ' Soft OLEDs.' + (nx ? ' Add ' + (nx.n - T.oledQty) + ' more Soft OLED' + (nx.n - T.oledQty === 1 ? '' : 's') + ' for ' + nx.pct + '% off.' : '') : (T.oledQty ? 'Add ' + (nx.n - T.oledQty) + ' more Soft OLED' + (nx.n - T.oledQty === 1 ? '' : 's') + ' to get ' + nx.pct + '% off them.' : 'Bulk deal: ' + tiers().map(function(x){ return x.pct + '% off ' + x.n + '+'; }).join(' · ') + ' Soft OLEDs.')) + '</div>' : '') +
        '<div class="field"><label for="rv-note">Note or PO number (optional)</label><textarea id="rv-note" maxlength="400"></textarea></div>' +
        '<p class="hint">Pickup only at ' + esc(c.pickup) + '. We confirm stock and let you know when it’s ready. Pay at pickup with Zelle' + (c.zelle ? ' (' + esc(c.zelle) + ')' : '') + ', cash or card (card price is ' + num(c.cardPct) + '% more: ' + money(r2(T.total + cardExtra(T))) + '). Test your screens at the counter. <a href="terms.html" target="_blank">Terms and warranty</a>.</p></div>' +
        '<div class="df"><div class="tot"><div><span>Subtotal</span><span>' + money(T.sub) + '</span></div>' + (T.disc ? '<div class="ok"><span>Bulk OLED deal (' + T.pct + '%)</span><span>' + money(-T.disc) + '</span></div>' : '') + '<div><span>' + (T.rate ? 'Sales tax ' + T.rate + '%' : 'Sales tax (resale certificate on file)') + '</span><span>' + money(T.tax) + '</span></div><div class="big"><span>Total with cash or Zelle</span><span>' + money(T.total) + '</span></div></div><button class="btn full" id="rv-send" style="margin-top:12px">Send order · ' + money(T.total) + '</button><div class="err" id="rv-err" role="alert"></div></div>'
      : '<div class="db"><div class="empty"><h3>Your bag is empty</h3><p>Add screens to get started.</p></div></div>') + '</aside>';
    document.body.appendChild(el);
    el.addEventListener('click', function(e){ if (e.target.closest('[data-close]')) closeDrawer(); });
    var sb = $('#rv-send', el); if (sb) sb.addEventListener('click', function(){ sendOrder(el); });
  }
  function sendOrder(el){
    var btn = $('#rv-send', el), err = $('#rv-err', el), lines = cartLines(); if (!lines.length) return;
    if (cfg().closed) { err.textContent = 'Ordering is paused right now. Call ' + cfg().phone + '.'; return; }
    btn.disabled = true; btn.textContent = 'Sending…'; err.textContent = '';
    var me = S.me || {}, now = Date.now(), items = lines.map(lineOf), T = totals(items, exempt()), code = 'W' + now.toString(36).slice(-5).toUpperCase();
    var o = {uid:S.user.uid, shop:String(me.shop || '').slice(0, 80), name:String(me.name || '').slice(0, 60), phone:String(me.phone || '').slice(0, 20), email:String(S.user.email || '').slice(0, 100),
      items:items, sub:T.sub, oledQty:T.oledQty, pct:T.pct, disc:T.disc, net:T.net, rate:T.rate, tax:T.tax, total:T.total, taxExempt:exempt(),
      note:$('#rv-note', el).value.trim().slice(0, 400), status:'new', createdAt:now, code:code};
    firebase.firestore().collection('wsorders').add(o).then(function(){
      push('New 210 iParts order ' + code, (me.shop || '') + ' · ' + items.reduce(function(a, l){ return a + l.qty; }, 0) + ' screens · ' + money(T.total) + '\n' + items.map(function(l){ return l.qty + '× ' + l.model + ' ' + l.label; }).join('\n'));
      S.cart = {}; saveCart(); closeDrawer(); go({view:'orders'}); toast('Order sent! We’ll let you know when it’s ready.');
    }).catch(function(e){ btn.disabled = false; btn.textContent = 'Send order'; err.textContent = /permission/.test(e && e.code) ? 'Your account can’t order right now. Call ' + cfg().phone + '.' : 'Couldn’t send. Check your connection and try again.'; });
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
    if (drawer) openCart(); else if (d > 0 && before === 0 && S.cart[id]) toast('Added to bag');
  }

  /* ---------- warranty claim ---------- */
  var dlg = null;
  function closeDlg(){ if (dlg) { dlg.remove(); dlg = null; } }
  function claimBox(o){
    closeDlg();
    var el = document.createElement('div'), c = cfg(); dlg = el; el.className = 'scrim center';
    var opts = (o.final || o).items.map(function(l, n){ return '<option value="' + n + '">' + esc(l.model) + ' · ' + esc(l.label) + '</option>'; }).join('');
    el.innerHTML = '<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="cl-h"><div style="display:flex;justify-content:space-between;align-items:center"><h2 id="cl-h">Report a bad screen</h2><button class="x" data-close aria-label="Close">×</button></div>' +
      '<p class="hint">Order ' + esc(o.code) + '. Covered: defects within ' + num(c.warrantyDays) + ' days. Not covered: cracks, pressure marks, lines from damage, water or flex damage.</p>' +
      '<div class="field"><label for="cl-it">Which screen</label><select id="cl-it" class="selin">' + opts + '</select></div>' +
      '<div class="field"><label for="cl-why">What’s wrong with it?</label><textarea id="cl-why" maxlength="400" placeholder="For example: no touch on the bottom, or flickers when dimmed"></textarea></div>' +
      '<label class="filebtn"><input type="file" accept="image/*" id="cl-ph">📷 Add a photo (optional)</label><img id="cl-prev" class="certprev" alt="" style="display:none">' +
      '<label class="chk"><input type="checkbox" id="cl-ok"><span>The screen has no cracks or physical damage, and I’ll bring it in.</span></label>' +
      '<button class="btn full" style="margin-top:14px" id="cl-send">Send report</button><div class="err" id="cl-err" role="alert"></div></div>';
    document.body.appendChild(el);
    var photo = '';
    el.addEventListener('click', function(e){ if (e.target === el || e.target.closest('[data-close]')) closeDlg(); });
    $('#cl-ph', el).addEventListener('change', function(e){ compressImage(e.target.files[0], function(m, d){ if (m) { $('#cl-err', el).textContent = m; return; } photo = d; var p = $('#cl-prev', el); p.src = d; p.style.display = 'block'; }); });
    $('#cl-send', el).addEventListener('click', function(){
      var why = $('#cl-why', el).value.trim(), it = (o.final || o).items[+$('#cl-it', el).value], err = $('#cl-err', el), b = this;
      if (why.length < 4) { err.textContent = 'Tell us what’s wrong with it.'; return; }
      if (!$('#cl-ok', el).checked) { err.textContent = 'Tick the box to confirm there’s no physical damage.'; return; }
      b.disabled = true; b.textContent = 'Sending…';
      var doc = {uid:S.user.uid, shop:String((S.me || {}).shop || '').slice(0, 80), orderId:o.id, code:o.code, itemId:it.id, model:it.model, label:it.label, why:why.slice(0, 400), img:photo, status:'open', createdAt:Date.now()};
      firebase.firestore().collection('wsclaims').add(doc).then(function(){ closeDlg(); toast('Sent. Bring the screen in and we’ll test it.'); push('210 iParts warranty claim', doc.shop + ' · ' + doc.code + ' · ' + doc.model + ' ' + doc.label + '\n' + doc.why); })
        .catch(function(){ b.disabled = false; b.textContent = 'Send report'; err.textContent = 'Couldn’t send. Try again, or call ' + cfg().phone + '.'; });
    });
  }

  /* ---------- navigation ---------- */
  function go(o){
    closeDetail();
    S.view = o.view || 'catalog';
    if ('grade' in o) S.grade = o.grade; if ('series' in o) S.series = o.series; if ('model' in o) S.model = o.model; if ('layout' in o) S.layout = o.layout;
    S.navOn = o.nav || '';
    render(); if (o.top !== false) window.scrollTo(0, 0);
  }
  function nav(v){
    var reset = {grade:'all', series:'all', model:'', nav:v};
    if (v === 'oled' || v === 'incell') go(Object.assign(reset, {grade:v}));
    else if (v === 'quick') go(Object.assign(reset, {layout:'list'}));
    else if (v === 'all') go(reset);
    else if (v === 'models' || v === 'deal') { go({view:'home', nav:v, top:false}); var m = document.getElementById(v); if (m) m.scrollIntoView({behavior:'smooth'}); }
    else if (v === 'warranty') location.href = 'terms.html#warranty';
  }

  /* ---------- sign in / apply ---------- */
  function authBox(mode){
    closeDlg(); closeDetail();
    var el = document.createElement('div'); dlg = el; el.className = 'scrim center';
    var body;
    if (mode === 'reset') body = '<h2>Reset your password</h2><p class="hint">We’ll email you a link.</p><div class="field"><label for="em">Email</label><input id="em" type="email" autocomplete="email" value="' + esc(S.em || (S.user && S.user.email) || '') + '"></div><button class="btn full" style="margin-top:14px" data-a="reset">Send reset link</button><div class="err" id="err" role="alert"></div>' + (S.user ? '' : '<p style="text-align:center"><button class="link" data-a="auth" data-v="signin">Back to sign in</button></p>');
    else body = '<h2>' + (mode === 'apply' ? 'Apply for an account' : 'Sign in') + '</h2><div class="tabs2" role="group"><button data-a="auth" data-v="signin" aria-pressed="' + (mode === 'signin') + '">Sign in</button><button data-a="auth" data-v="apply" aria-pressed="' + (mode === 'apply') + '">Apply</button></div>' +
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
      '<p class="hint"><b>Buying tax-free:</b> after you apply, upload a signed Texas Resale Certificate (Form 01-339) in your account. Until we have it, 8.25% sales tax is added.</p>' +
      '<label class="chk"><input type="checkbox" id="ap-ok"><span>I run a repair or phone business, and I agree to the <a href="terms.html" target="_blank">terms and warranty</a>.</span></label>' +
      '<button class="btn full" style="margin-top:12px" data-a="' + (existing ? 'finish' : 'apply') + '">Apply</button><div class="err" id="err" role="alert"></div>';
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
      push('New 210 iParts application', doc.shop + ' · ' + doc.name + ' · ' + doc.phone + '\n' + doc.address + ', ' + doc.city + (doc.taxId ? '\nTax permit ' + doc.taxId : '\nNo tax permit') + '\nApprove it in Tickets → Wholesale');
    });
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-a]'); if (!b || b.tagName === 'SELECT' || b.type === 'checkbox' || b.type === 'file') return;
    var a = b.getAttribute('data-a'), v = b.getAttribute('data-v'), err = $('#err');
    function fail(m){ if (err) { err.className = 'err'; err.textContent = m; } b.disabled = false; }
    if (a === 'home') { e.preventDefault(); S.q = ''; $('#q').value = ''; go({view:'home'}); }
    else if (a === 'nav') nav(v);
    else if (a === 'auth') { if (v === 'none') return; if (S.user && (v === 'signin' || v === 'apply')) { closeDlg(); go({view:'account'}); return; } S.em = val('em') || S.em; authBox(v); }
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
      firebase.auth().createUserWithEmailAndPassword(em3, pw3).then(function(){ closeDlg(); window.scrollTo(0, 0); }).catch(function(x){ S.applying = null; b.textContent = 'Apply'; fail(authMsg(x)); });
    }
    else if (a === 'finish') { var o2 = appData(); if (typeof o2 === 'string') return fail(o2); b.disabled = true; writeApp(S.user, o2).catch(function(){ fail('Couldn’t send. Try again.'); }); }
    else if (a === 'signout') { if (!confirm('Sign out?')) return; stop(); stopShop(); firebase.auth().signOut(); }
    else if (a === 'grade') go({grade:v, model:'', top:false});
    else if (a === 'series') go({series:v, model:'', top:false});
    else if (a === 'model') go({model:v, series:seriesOf(v), grade:'all'});
    else if (a === 'layout') go({layout:v, top:false});
    else if (a === 'view') { if (v === 'orders' && !approved()) { if (S.st === 'in') toast('Orders open once your shop is approved'); else authBox('signin'); return; } if (v === 'account' && S.st !== 'in') { authBox('signin'); return; } closeDrawer(); go({view:v}); }
    else if (a === 'cart') openCart();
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
    if (t.getAttribute('data-a') === 'sort') { S.sort = t.value; go({top:false}); }
    else if (t.getAttribute('data-a') === 'stockonly') { S.stockOnly = t.checked; go({top:false}); }
    else if (t.getAttribute('data-a') === 'certfile') {
      var er = $('#cert-err'); er.textContent = 'Uploading…'; er.className = 'err ok';
      compressImage(t.files[0], function(m, d){ if (m) { er.className = 'err'; er.textContent = m; return; } saveCert(d).then(function(){ render(); toast('Certificate sent. We’ll check it.'); }).catch(function(){ er.className = 'err'; er.textContent = 'Couldn’t upload. Try again.'; }); });
    }
    else if (t.hasAttribute('data-q')) { var qid = t.getAttribute('data-q'); setQty(qid, Number(t.value)); t.value = S.cart[qid] || ''; header(); var qs = $('#qsum'); if (qs) qs.textContent = cartCount() + ' screens in bag · ' + money(totals(cartLines().map(lineOf), exempt()).net); }
  });
  var qT; $('#q').addEventListener('input', function(e){ S.q = e.target.value; clearTimeout(qT); qT = setTimeout(function(){ go({grade:'all', series:'all', model:'', top:false}); }, 140); });
  document.addEventListener('keydown', function(e){
    if (e.key === 'Enter' && dlg && e.target.matches && e.target.matches('.dlg input:not([type=checkbox]):not([type=file])')) { var bt = dlg.querySelector('.btn.full'); if (bt) bt.click(); }
    if (e.key === 'Escape') { closeDlg(); closeDrawer(); closeDetail(); }
  });

  /* ---------- data ---------- */
  function listenPublic(){ unsubs.push(firebase.firestore().doc('public/wscatalog').onSnapshot(function(snap){ var d = (snap.exists && snap.data()) || {}; S.pub = d.items || []; S.pubSet = d.set || {}; render(); }, function(){})); }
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

  if (!window.firebase) { S.st = 'nodb'; render(); return; }
  firebase.initializeApp(FB_CONFIG);
  try { if (firebase.appCheck) firebase.appCheck().activate(new firebase.appCheck.ReCaptchaEnterpriseProvider(RECAPTCHA_KEY), true); } catch(e) {}
  firebase.auth().onAuthStateChanged(function(u){
    stop(); stopShop(); S.user = u; S.me = null; S.cert = null; S.items = []; S.orders = []; S.claims = []; S.set = {}; if (S.view !== 'catalog') S.view = 'home';
    listenPublic();
    if (!u) { S.st = 'out'; render(); return; }
    S.st = 'loading'; render(); listen(u);
  });
})();
