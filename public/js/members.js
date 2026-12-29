/* Área de membros do site: entrada só com e-mail, capas liberadas e bloqueadas, ofertas e download direto de cada arte.
 * Mesmo modelo da members.vesprowallpapers.com. As compras e os arquivos vêm de /api/library (Stripe + pastas de entrega).
 * Entra pelo e-mail, pelo link do pedido (?order=cs_…&c=colecao; &new=1 = acabou de pagar), pelo do pack grátis (?free=1; &new=1 = acabou de pedir)
 * ou pelo que ficou salvo neste aparelho: {email}, {order} ou {email, free: true} (pediu o pack grátis; news = já pediu as novidades). */
(function () {
  'use strict';
  var D = JSON.parse(document.getElementById('dados').textContent), app = document.getElementById('app');
  var KEY = 'vespro_members', qs = new URLSearchParams(location.search), UA = navigator.userAgent || '';
  var IOS = /iPhone|iPod|iPad/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  var DEVICE = IOS ? 0 : /Android/.test(UA) ? 1 : /Windows/.test(UA) ? 2 : 3;
  var PHONE = /iPhone|iPod|Android.*Mobile/.test(UA);
  // Em endereço próprio (subdomínio) os botões da loja voltam para o www
  var STORE = /^(www\.|localhost|127\.)/.test(location.hostname) ? '' : D.store;
  var st = { fresh: false, email: '', busy: false, error: '', data: null, screen: {} };

  /* ---------- utilidades ---------- */
  function save(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) {} }
  function saved() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(c) { return '$' + (c / 100).toFixed(2); }
  function serif(s) { return '<span class="serif">' + s + '</span>'; }
  function col(key) { return D.cols.filter(function (c) { return c.key === key; })[0]; }
  function group(key) { return st.data.groups.filter(function (g) { return g.key === key; })[0]; }
  function all() { return st.data.products.indexOf('complete') >= 0; }
  function own(key) { return all() || st.data.products.indexOf(key) >= 0; }
  function onlyFree() { return st.data.products.join() === 'free'; }
  function wide() { return !!(window.matchMedia && window.matchMedia('(min-width:1024px)').matches); }

  /* ---------- arquivos do Drive ---------- */
  var download = function (id) { return 'https://drive.usercontent.google.com/download?id=' + id + '&export=download&confirm=t'; };
  var photo = function (id, w) { return 'https://lh3.googleusercontent.com/d/' + id + (w ? '=w' + w + '-rj' : '=s0'); };
  function pic(id, w, alt) { return '<img data-id="' + esc(id) + '" data-w="' + w + '" alt="' + esc(alt) + '" loading="lazy" decoding="async">'; }
  // O Google recusa parte das miniaturas quando muitas são pedidas de uma vez: tenta de novo com intervalo, alternando o endereço
  function hydrate(root) {
    [].forEach.call(root.querySelectorAll('img[data-id]'), function (im) {
      var id = im.getAttribute('data-id'), w = im.getAttribute('data-w'), n = 0;
      var urls = [photo(id, w), 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + w];
      im.removeAttribute('data-id'); im.referrerPolicy = 'no-referrer';
      im.onerror = function () { if (++n > 5) { im.style.visibility = 'hidden'; return; } setTimeout(function () { im.src = urls[n % 2] + (n > 1 ? '#' + n : ''); }, 500 * n + Math.random() * 700); };
      im.src = urls[0];
    });
  }
  // Nome em inglês: pelo nome do arquivo; nas artes numeradas, pelo número (nas outras telas, só se for a mesma arte do Desktop)
  function names(g) {
    if (g.names) return g.names;
    var desk = {}, out = {}, F = D.titles.file;
    g.sections.forEach(function (s) {
      s.files.forEach(function (f, i) {
        var num = (f.key.match(/^(\d{3})-/) || [])[1], t = F[f.key];
        if (!t) for (var k in F) if (f.key.indexOf(k + '-') === 0 && F[k + '-noir'] === undefined) { t = F[k]; break; }
        if (s.label === 'Desktop' && num) desk[num] = f.key;
        if (!t && num && g.key !== 'sporting' && (s.label === 'Desktop' || desk[num] === f.key)) t = D.titles.num[num];
        out[f.id] = t || label(g.key) + ' No. ' + (i + 1);
      });
    });
    return (g.names = out);
  }
  function label(key) { return key === 'complete' ? 'Editions' : key === 'free' ? 'First Strokes' : col(key).name; }
  function about(key) {
    return key === 'complete' ? 'The main collection, for laptop, phone, iPad and ultrawide.' : key === 'free' ? '12 free wallpapers, a gift from us.' : col(key).desc;
  }
  function files(g) { return g.sections.reduce(function (a, s) { return a + s.files.length; }, 0); }
  function cover(g) {   // a arte de capa da coleção; se ela não estiver na pasta, a primeira
    var s = g.sections[0], t = names(g), c = col(g.key);
    var taken = D.cols.map(function (x) { return x.title; });   // o presente não repete a capa de uma coleção
    return (s.files.filter(function (f) { return c ? t[f.id] === c.title : g.key !== 'free' || taken.indexOf(t[f.id]) < 0; })[0] || s.files[0]).id;
  }

  /* ---------- pedaços ---------- */
  var svg = function (d) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = {
    lock: svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    down: svg('<path d="M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 20h14"/>'),
    Desktop: svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>'),
    Phone: svg('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),
    iPad: svg('<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M11 18h2"/>'),
    Ultrawide: svg('<rect x="1" y="6" width="22" height="10" rx="2"/><path d="M8 20h8"/>'),
    grid: svg('<rect x="3" y="3" width="7" height="7" rx="1.500"/><rect x="14" y="3" width="7" height="7" rx="1.500"/><rect x="3" y="14" width="7" height="7" rx="1.500"/><rect x="14" y="14" width="7" height="7" rx="1.500"/>'),
    bag: svg('<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    back: svg('<path d="M3 12a9 9 0 1 0 3-6.700L3 8"/><path d="M3 3v5h5"/>'),
    help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.6.3-1 .8-1 1.500v.4M12 17h.01"/>'),
    next: svg('<path d="m9 6 6 6-6 6"/>'),
    prev: svg('<path d="m15 6-6 6 6 6"/>'),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>')
  };
  var OPEN_IT = '<p class="sec-sub">Open a painting to see it large and download it.</p>';
  var SCREENS = { Desktop: 'Laptop and desktop', Phone: 'Phone', iPad: 'iPad', Ultrawide: 'Ultrawide' };
  // open = na lista da página; here = com a arte já aberta; then = o resto do passo, igual nos dois
  var HOW = [
    { t: 'iPhone and iPad', open: 'Open the painting, hold your finger on it and choose Save to Photos.', here: 'Hold your finger on the painting and choose Save to Photos.', then: 'In Photos, tap Share, then Use as Wallpaper.' },
    { t: 'Android', open: 'Open the painting and tap Download.', here: 'Tap Download.', then: 'Then open it in Gallery, tap the 3 dots and choose Set as wallpaper.' },
    { t: 'Windows', open: 'Open the painting and press Download.', here: 'Press Download.', then: 'Then right click the file and choose Set as desktop background.' },
    { t: 'Mac', open: 'Open the painting and press Download.', here: 'Press Download.', then: 'Then right click the file and choose Set Desktop Picture.' }
  ];
  function buy(q) { return '/api/checkout?' + q + '&src=' + (onlyFree() ? 'members-free' : 'members') + '&back=members'; }

  function card(key) {
    var c = col(key), mine = key === 'complete' || key === 'free' || own(key), g = mine && group(key);
    if (mine) {
      if (!g) return '';
      var n = files(g), img = n ? pic(cover(g), 900, '') : '<img src="' + esc(c.cover) + '" alt="" loading="lazy">';
      return '<a class="col" href="#/c/' + key + '"><div class="img">' + img + '<span class="tag ' + (key === 'free' ? 'presente">Gift' : 'ok">✓ Yours') + '</span></div>' +
        '<div class="corpo"><h3>VESPRO™ ' + esc(label(key)) + '</h3><p>' + esc(about(key)) + '</p>' +
        (n ? '<span class="meta">' + (key === 'free' && g.sections.length > 1 ? g.sections[0].files.length + ' wallpapers, for laptop and phone' : n + (g.sections.length > 1 ? ' files, for every screen' : ' wallpapers')) + '</span>' : '') +
        '<div class="acao"><span class="btn-sec">Open →</span></div></div><span class="chev">' + I.next + '</span></a>';
    }
    return '<div class="col trancada"><a class="img" href="#/c/' + key + '" aria-label="VESPRO™ ' + esc(c.name) + ', locked"><img src="' + esc(c.cover) + '" alt="" loading="lazy" decoding="async">' +
      '<span class="tag">Locked</span><span class="cadeado"><span>' + I.lock + '</span></span></a>' +
      '<div class="corpo"><h3>VESPRO™ ' + esc(c.name) + '</h3><p>' + esc(c.desc) + '</p><span class="meta">' + esc(c.count) + ' wallpapers</span>' +
      '<div class="acao"><a class="btn" href="' + buy('product=' + key) + '" aria-label="Unlock VESPRO™ ' + esc(c.name) + ' for ' + money(c.price) + '">' + I.lock + ' Unlock for ' + money(c.price) + '</a></div></div></div>';
  }

  function offer(o) {
    return '<section class="oferta"><div class="o-img">' + o.img + '</div><div class="o-corpo"><span class="selo">' + o.tag + '</span><h3>' + o.t + '</h3><p>' + esc(o.d) + '</p>' + (o.extra || '') +
      '<div class="o-preco">' + (o.was ? '<s>' + money(o.was) + '</s>' : '') + '<b>' + money(o.price) + '</b></div><p class="unico">One time payment · instant access</p>' +
      '<a class="btn" href="' + esc(o.href) + '">' + esc(o.btn) + '</a><p class="garantia">14 day guarantee. Not happy, full refund.</p></div></section>';
  }
  function editions() {
    if (all()) return '<div class="vip"><span class="estrela" aria-hidden="true">✦</span><div><b>You own everything</b><span>Every new VESPRO™ edition lands here on its own, at no extra cost.</span></div></div>';
    var up = st.data.upgrade, price = up ? up.price : D.full, missing = D.cols.reduce(function (a, c) { return a + (own(c.key) ? 0 : c.price); }, 0);
    return offer({ tag: onlyFree() ? 'Or take it all' : 'Your next step', t: 'Own everything, ' + serif('forever'), d: 'Every collection, the exclusive paintings and every new edition, free, for life.',
      img: '<div class="mosaico">' + D.mosaic.map(function (s) { return '<img src="' + esc(s) + '" alt="" loading="lazy">'; }).join('') + '</div>',
      extra: (up ? '<p class="credito">Your <b>' + money(up.paid) + '</b> order becomes a discount: only <b>' + money(price) + '</b> left.</p>' : '') +
        (missing > price ? '<p class="ancora">Bought separately, the collections you are missing would cost <b>' + money(missing) + '</b>.</p>' : ''),
      was: price < D.full ? D.full : 0, price: price, btn: 'Get everything', href: buy(up ? 'upgrade=' + encodeURIComponent(up.order) : 'product=complete') });
  }
  function how() {
    return '<h2 class="sec">How to set your wallpaper</h2><div class="como">' + HOW.map(function (x, i) {
      return '<details' + (i === DEVICE ? ' open' : '') + '><summary>' + x.t + '</summary><span>' + x.open + ' ' + x.then + '</span></details>'; }).join('') + '</div>';
  }
  function screen(g) {   // tela aberta: a que a pessoa escolheu ou a do aparelho dela
    var labels = g.sections.map(function (s) { return s.label; }), pick = st.screen[g.key];
    return labels.indexOf(pick) >= 0 ? pick : PHONE && labels.indexOf('Phone') >= 0 ? 'Phone' : labels[0];
  }
  function screens(g, now) {
    return g.sections.length < 2 ? '' : '<div class="telas" role="group" aria-label="Screen" data-de="' + g.key + '">' + g.sections.map(function (s) {
      return '<button class="tela" type="button" data-screen="' + esc(s.label) + '" aria-pressed="' + (s.label === now) + '"><span class="ic">' + (I[s.label] || I.Desktop) + '</span><span><b>' + esc(SCREENS[s.label] || s.label) + '</b><small>' + s.files.length + ' files</small></span></button>'; }).join('') + '</div>';
  }
  function arts(g, now, gift) {   // galeria de uma tela: só as artes; o download aparece com a arte aberta
    var sec = g.sections.filter(function (s) { return s.label === now; })[0], t = names(g);
    st.open = { files: sec.files, names: t, screen: now, from: 'VESPRO™ ' + label(g.key) + (g.sections.length > 1 ? ' · ' + (SCREENS[now] || now) : '') };
    return '<ul class="artes' + (gift ? ' brinde' : '') + '" data-tela="' + esc(now) + '">' + sec.files.map(function (f, i) {
      return '<li><button class="arte" type="button" data-zoom="' + i + '" aria-haspopup="dialog"><span class="foto">' + pic(f.id, 640, '') + '</span><span class="nome">' + esc(t[f.id]) + '</span></button></li>'; }).join('') + '</ul>';
  }
  // Uma arte grátis por mês: só para quem entrou com e-mail e ainda não pediu as novidades neste aparelho
  function join() {
    var s = saved() || {};
    if (!st.email || (s.news && !st.joined)) return '';
    return '<section class="convite"><div><h2>One new free painting, ' + serif('every month') + '</h2><p>A new wallpaper in full resolution, on us, plus first looks at new editions. One click to join, unsubscribe anytime.</p></div>' +
      '<div class="c-acao">' + (st.joined ? '<p class="feito" role="status">You are in. We will write to you when the next one lands.</p>'
        : '<button class="btn" type="button" data-join' + (st.joining ? ' disabled' : '') + '>' + (st.joining ? 'One moment...' : 'Send me the next one') + '</button><p class="erro" role="alert">' + esc(st.joinError || '') + '</p>') + '</div></section>';
  }
  function trust() {
    var facts = [
      ['down', 'You tried it first', 'The 12 paintings above are the full files, the same quality we sell. No surprises after you pay.'],
      ['lock', 'Pay once', 'No subscription and no hidden charges. Your payment is handled by Stripe.'],
      ['back', '14 day guarantee', 'Not what you expected? Write to us and we refund you in full.'],
      ['help', 'Real people answer', 'Email <a href="mailto:' + esc(D.email) + '">' + esc(D.email) + '</a> or message us on <a href="' + esc(D.instagram.url) + '" target="_blank" rel="noopener">Instagram</a>.']];
    return '<h2 class="sec">Why you can ' + serif('trust us') + '</h2><div class="fatos">' + facts.map(function (f) {
      return '<div class="fato"><span class="ic">' + I[f[0]] + '</span><div><b>' + f[1] + '</b><p>' + f[2] + '</p></div></div>'; }).join('') + '</div>' +
      '<div class="clientes">' + D.customers.map(function (c) { return '<img src="' + esc(c.src) + '" alt="' + esc(c.alt) + '" loading="lazy" decoding="async">'; }).join('') + '</div>' +
      '<p class="legenda">Photos sent by VESPRO™ customers.</p>';
  }
  function panel(main, side) { return wide() ? '<div class="painel"><div class="principal">' + main + '</div><aside class="lateral">' + side + '</aside></div>' : main + side; }

  function frame(body) {
    var home = '<a href="#/" aria-current="page">', store = '<a href="' + STORE + '/">', mail = 'mailto:' + esc(D.email);
    return '<header class="topo"><div class="wrap" style="position:relative"><div class="topo-linha">' +
      '<a href="#/" aria-label="Your collections"><img class="logo" src="/img/brand/vespro-wordmark.webp" alt="VESPRO" width="520" height="170"></a><div class="marca">Members area</div>' +
      '<div class="dir"><button class="sair" type="button" data-do="out">Sign out</button></div></div>' +
      '<nav class="abas" aria-label="Members area">' + home + 'Collections</a>' + store + 'Store</a></nav></div></header>' +
      '<main><div class="wrap">' + body + '</div></main>' +
      '<footer><p>Need help? <a href="' + mail + '">' + esc(D.email) + '</a> · <a href="' + esc(D.instagram.url) + '" target="_blank" rel="noopener">Instagram ' + esc(D.instagram.handle) + '</a></p><p>VESPRO™ · all rights reserved</p></footer>' +
      '<nav class="abas-baixo" aria-label="Members area">' + home + I.grid + '<span>Collections</span></a>' + store + I.bag + '<span>Store</span></a><a href="' + mail + '">' + I.help + '<span>Help</span></a></nav>';
  }

  /* ---------- telas ---------- */
  function login() {
    return '<div class="login"><div class="login-box"><img class="logo" src="/img/brand/vespro-wordmark.webp" alt="VESPRO" width="520" height="170"><span class="eyebrow">Members area</span>' +
      '<h1 tabindex="-1">Your collections, ' + serif('all in one place') + '</h1><p class="sub">Sign in with the email you used to buy or to get the free pack. No password, no code.</p>' +
      '<form class="form" novalidate><label for="email">Your email</label>' +
      '<input id="email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="254" required placeholder="you@email.com" value="' + esc(st.email) + '">' +
      '<button class="btn" type="submit"' + (st.busy ? ' disabled' : '') + '>' + (st.busy ? 'Signing in...' : 'Sign in') + '</button><p class="erro" role="alert">' + esc(st.error) + '</p></form>' +
      '<p class="novo-aqui">New here? <a href="' + STORE + '/free-4k-wallpapers">Get 12 wallpapers free</a></p>' +
      '<p class="rodape">Need help? <a href="mailto:' + esc(D.email) + '">' + esc(D.email) + '</a></p></div></div>';
  }

  // Quem só tem o pack grátis: as 12 artes já abertas para baixar, a prova de confiança e o primeiro passo da compra
  function homeFree() {
    var g = group('free'), n = g && g.sections.length ? g.sections[0].files.length : 0, now = n && screen(g), order = ['signature', 'shadows', 'cars', 'ocean', 'cities', 'sporting', 'winter', 'animals', 'still-life'];
    var from = Math.min.apply(null, D.cols.map(function (c) { return c.price; }));
    var hello = (st.fresh ? '<div class="vip novo" role="status"><span class="estrela" aria-hidden="true">✓</span><div><b>Your free wallpapers are open</b><span>This is your members area. ' +
      (st.email ? 'Come back anytime and sign in with your email, no password needed.' : 'Your files are below, ready to download.') + '</span></div></div>' : '') +
      '<section class="ola"><h1 tabindex="-1">Welcome ' + serif(st.fresh ? 'in' : 'back') + '</h1><p class="email">' + esc(st.email || 'Your free pack is open below.') + '</p>' +
      (n ? '<div class="progresso"><p>' + n + ' of our ' + esc(D.total) + ' paintings are yours</p><div class="barra"><i style="width:' + Math.round(n / parseInt(D.total, 10) * 100) + '%"></i></div></div>' : '') + '</section>';
    var gift = '<div class="linha-sec"><h2 class="sec">Your ' + (n || '') + ' free ' + serif('paintings') + '</h2>' + (g && n ? '<a href="' + esc(g.folder) + '" target="_blank" rel="noopener">Get the full folder</a>' : '') + '</div>' +
      (n ? OPEN_IT + screens(g, now) + arts(g, now, true) : '<p class="vazio">The previews did not load, but your files are ready.' + (g ? ' <a href="' + esc(g.folder) + '" target="_blank" rel="noopener">Open the download folder</a>' : ' Write to us and we will send them right away.') + '</p>');
    var first = '<h2 class="sec">Pick your first ' + serif('collection') + '</h2><p class="sec-sub">One time payment, from ' + money(from) + '. It opens here right after checkout.</p><div class="grade">' + order.filter(col).map(card).join('') + '</div>';
    return frame(hello + (wide() ? panel(gift + join() + trust() + first, how() + editions()) : gift + how() + join() + trust() + first + editions()));
  }

  function home() {
    if (onlyFree()) return homeFree();
    var keys = D.cols.map(function (c) { return c.key; }), locked = keys.filter(function (k) { return !own(k); }), t = keys.length, n = t - locked.length;
    var mine = (all() ? ['complete'] : []).concat(keys.filter(own), ['free']).map(card).filter(Boolean);
    var hello = '<section class="ola"><h1 tabindex="-1">Welcome ' + serif(st.fresh ? 'in' : 'back') + '</h1><p class="email">' + esc(st.email || 'Your order is open below.') + '</p>' +
      '<div class="progresso"><p>' + (locked.length ? 'You own ' + n + ' of ' + t + ' VESPRO™ collections' : 'You own every collection. Thank you for being with us.') + '</p><div class="barra"><i style="width:' + Math.round(n / t * 100) + '%"></i></div></div></section>';
    var yours = '<h2 class="sec">Your collections</h2><div class="grade minhas' + (mine.length === 1 ? ' uma' : '') + '">' + mine.join('') + '</div>';
    var rest = locked.length ? '<h2 class="sec">Complete your ' + serif('archive') + '</h2><p class="sec-sub">One time payment for each collection. It opens here right after checkout.</p><div class="grade">' + locked.map(card).join('') + '</div>' : '';
    // Acabou de pagar: confirma a compra e ensina a voltar
    if (st.fresh) hello = '<div class="vip novo" role="status"><span class="estrela" aria-hidden="true">✓</span><div><b>Payment confirmed</b><span>Everything you bought is open below. We also emailed you this page. To come back, sign in here with the email you used at checkout.</span></div></div>' + hello;
    return frame(hello + (wide() ? panel(yours + rest, editions() + how()) : (all() ? editions() : '') + yours + (all() ? '' : editions()) + rest + how()));
  }

  function hero(key, img, tag) {
    return '<a class="voltar" href="#/">← Back</a><section class="c-hero">' + img + '<div class="txt"><span class="selo">' + tag + '</span><h1 tabindex="-1">VESPRO™ ' + esc(label(key)) + '</h1><p>' + esc(about(key)) + '</p></div></section>';
  }
  function collection(key) {
    var c = col(key), g = group(key);
    if (!(key === 'complete' || key === 'free' || own(key))) {
      var one = offer({ tag: 'Unlock this collection', t: 'VESPRO™ ' + serif(esc(c.name)), d: c.desc, img: '<img src="' + esc(c.cover) + '" alt="">', price: c.price, btn: 'Unlock for ' + money(c.price), href: buy('product=' + key) });
      var look = '<h2 class="sec">A few paintings from this collection</h2><p class="sec-sub">A sample. The rest unlocks after purchase.</p><div class="galeria trancada">' +
        c.arts.map(function (s) { return '<img src="' + esc(s) + '" alt="" loading="lazy" decoding="async">'; }).join('') + '</div>';
      return frame(hero(key, '<img src="' + esc(c.cover) + '" alt="">', 'Locked') + (wide() ? panel(look, one + editions()) : one + look + editions()));
    }
    if (!g) return home();
    if (!g.sections.length) {   // pasta sem resposta: o link dela garante a entrega; pasta vazia: o suporte manda os arquivos
      return frame(hero(key, '<img src="' + esc(c ? c.cover : D.mosaic[0]) + '" alt="">', '✓ Yours') + '<h2 class="sec">Download your ' + serif('collection') + '</h2><p class="vazio">' +
        (g.empty ? 'We are updating the files of this collection. Write to us and we will send them to you right away.' : 'The previews did not load, but your files are ready in the download folder.') + '</p>' +
        '<p style="max-width:340px;margin:14px auto 0"><a class="btn" ' + (g.empty ? 'href="mailto:' + esc(D.email) + '?subject=' + encodeURIComponent('My files: ' + g.name) + '">Write to us' : 'href="' + esc(g.folder) + '" target="_blank" rel="noopener">Open the folder') + '</a></p>');
    }
    var now = screen(g), tabs = screens(g, now);
    var list = '<div class="linha-sec"><h2 class="sec">Download your ' + serif('collection') + '</h2><a href="' + esc(g.folder) + '" target="_blank" rel="noopener">Get the full folder</a></div>' + OPEN_IT + tabs + arts(g, now);
    return frame(hero(key, pic(cover(g), 1600, ''), key === 'free' ? 'Gift' : '✓ Yours') + list + how() + (all() ? '' : editions()));
  }

  /* ---------- arte aberta: a pintura grande, o download e como usar neste aparelho ---------- */
  var RATIO = { Desktop: 16 / 9, Phone: 9 / 16, iPad: 3 / 4, Ultrawide: 21 / 9 };
  var zoomEl = null, zoomAt = 0;
  function z(sel) { return zoomEl.querySelector(sel); }
  function tile(i) { return app.querySelector('[data-zoom="' + i + '"]'); }
  function openZoom(i) {
    // só explica o papel de parede quando a arte é para o tipo de aparelho que a pessoa está usando
    var o = st.open, tall = o.screen === 'Phone' || o.screen === 'iPad', fits = IOS || DEVICE === 1 || !tall, h = HOW[DEVICE];
    zoomEl = document.createElement('div'); zoomEl.className = 'zoom'; zoomEl.setAttribute('role', 'dialog'); zoomEl.setAttribute('aria-modal', 'true'); zoomEl.setAttribute('aria-labelledby', 'z-nome');
    zoomEl.innerHTML = '<button class="z-x" type="button" data-z="x" aria-label="Close">' + I.x + '</button>' +
      '<div class="z-meio"><button class="z-seta" type="button" data-z="-1" aria-label="Previous painting">' + I.prev + '</button><div class="z-quadro"><img alt="" referrerpolicy="no-referrer"></div><button class="z-seta" type="button" data-z="1" aria-label="Next painting">' + I.next + '</button></div>' +
      '<div class="z-lado"><p class="z-de">' + esc(o.from) + '</p><h2 id="z-nome" aria-live="polite"></h2><a class="btn" data-baixar rel="noopener"></a>' +
      (fits ? '<p class="z-como"><b>' + h.t + '.</b> ' + h.here + ' ' + h.then + '</p>' : '') + '<p class="z-n"></p></div>';
    document.body.appendChild(zoomEl); document.body.style.overflow = 'hidden';
    history.pushState({ zoom: 1 }, '');   // o voltar do celular fecha a arte em vez de sair da coleção
    show(i); z('.z-x').focus();
  }
  function show(i) {
    var o = st.open, n = o.files.length; i = zoomAt = (i + n) % n;
    var f = o.files[i], im = z('.z-quadro img'), box = z('.z-quadro'), t = tile(i), small = t && t.querySelector('img'), ready = small && small.complete && small.naturalWidth, full = new Image(), tries = 0;
    var tall = o.screen === 'Phone' || o.screen === 'iPad', urls = [photo(f.id, tall ? 0 : 1920), 'https://drive.google.com/thumbnail?id=' + f.id + '&sz=w1920'];
    z('#z-nome').textContent = o.names[f.id]; z('.z-n').textContent = (i + 1) + ' of ' + n;
    var a = z('[data-baixar]'); a.href = download(f.id); a.innerHTML = I.down + '<span>Download</span>'; a.setAttribute('aria-label', 'Download ' + o.names[f.id]);
    // a miniatura entra na hora e a versão grande troca de lugar com ela quando chega
    function ratio(w, h) { box.style.setProperty('--r', w && h ? w / h : RATIO[o.screen] || 16 / 9); }
    ratio(ready && small.naturalWidth, ready && small.naturalHeight);
    box.classList.add('chegando'); im.alt = o.names[f.id]; im.src = ready ? small.currentSrc || small.src : photo(f.id, 640);
    full.referrerPolicy = 'no-referrer';
    full.onload = function () { if (!zoomEl || zoomAt !== i) return; ratio(full.naturalWidth, full.naturalHeight); im.src = full.src; box.classList.remove('chegando'); };
    full.onerror = function () { if (!zoomEl || zoomAt !== i) return; if (++tries > 3) { box.classList.remove('chegando'); return; } setTimeout(function () { full.src = urls[tries % 2] + (tries > 1 ? '#' + tries : ''); }, 600 * tries); };
    full.src = urls[0];
  }
  function drop() { if (!zoomEl) return; zoomEl.remove(); zoomEl = null; document.body.style.overflow = ''; }
  function closeZoom() { history.state && history.state.zoom ? history.back() : closed(); }
  function closed() {   // volta para a última arte vista, não para a primeira que foi aberta
    if (!zoomEl) return;
    drop(); if (drawnWide !== wide()) draw(true);
    var t = tile(zoomAt); if (t) t.focus();
  }
  function starting(a) {   // o Google leva alguns segundos para começar a mandar o arquivo
    a.innerHTML = I.down + '<span>Starting your download...</span>'; clearTimeout(starting.t);
    starting.t = setTimeout(function () { if (zoomEl && zoomEl.contains(a)) a.innerHTML = I.down + '<span>Download</span>'; }, 4000);
  }

  /* ---------- desenho e navegação ---------- */
  function route() { var m = location.hash.match(/^#\/c\/([a-z-]+)/); return m && (m[1] === 'complete' || m[1] === 'free' || col(m[1])) ? m[1] : ''; }
  var drawnWide = false;
  function draw(keep) {
    drop(); drawnWide = wide();
    if (!st.data) app.innerHTML = login();
    else { var k = route(); app.innerHTML = k && ((k !== 'complete' && k !== 'free') || group(k)) ? collection(k) : home(); hydrate(app); }
    if (!keep) { window.scrollTo(0, 0); var h = app.querySelector('h1'); if (h && st.data) h.focus({ preventScroll: true }); }
  }
  function enter(who, quiet) {
    st.busy = true; st.error = ''; if (!quiet) draw(true);
    return fetch('/api/library', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(who) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.ok) { st.data = d; st.email = who.email || ''; save(who); }
        else { if (d.code === 'not_found') save(null); st.error = quiet && !who.order ? '' : d.error; }
      })
      .catch(function () { st.error = 'Something went wrong. Please try again.'; })
      .then(function () { st.busy = false; draw(); });
  }

  function joinList() {
    st.joining = true; st.joinError = ''; paint();
    fetch('/api/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: st.email }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d.ok) { var s = saved() || {}; s.news = st.joined = true; save(s); } else st.joinError = d.error; })
      .catch(function () { st.joinError = 'Something went wrong. Please try again.'; })
      .then(function () { st.joining = false; paint(); });
    function paint() { var el = app.querySelector('.convite'); if (el) el.outerHTML = join(); }   // só o cartão: as artes não recarregam
  }

  app.addEventListener('submit', function (e) {
    e.preventDefault();
    st.email = e.target.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(st.email)) { st.error = 'Please check the email you typed.'; draw(true); document.getElementById('email').focus(); return; }
    enter({ email: st.email });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-do],[data-join],[data-screen],[data-zoom],[data-z],[data-baixar]'); if (!b) { if (zoomEl && e.target.classList.contains('z-meio')) closeZoom(); return; }
    if (b.hasAttribute('data-do')) { save(null); st.data = null; st.fresh = st.joined = false; st.email = ''; st.error = ''; history.replaceState(null, '', location.pathname); draw(); document.getElementById('email').focus(); }
    else if (b.hasAttribute('data-join')) joinList();
    else if (b.hasAttribute('data-screen')) { st.screen[b.parentNode.getAttribute('data-de')] = b.getAttribute('data-screen'); draw(true); var on = app.querySelector('.tela[aria-pressed="true"]'); if (on) on.focus({ preventScroll: true }); }
    else if (b.hasAttribute('data-zoom')) openZoom(+b.getAttribute('data-zoom'));
    else if (b.hasAttribute('data-baixar')) starting(b);
    else if (b.getAttribute('data-z') === 'x') closeZoom();
    else show(zoomAt + (+b.getAttribute('data-z')));
  });
  document.addEventListener('keydown', function (e) {
    if (!zoomEl) return;
    if (e.key === 'Escape') closeZoom();
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') show(zoomAt + (e.key === 'ArrowLeft' ? -1 : 1));
    else if (e.key === 'Tab') { var f = [].filter.call(zoomEl.querySelectorAll('button,a'), function (x) { return x.offsetWidth; }), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });
  // No celular, arrastar para o lado troca de arte (menos com a página ampliada pelos dedos)
  var touch = null;
  document.addEventListener('touchstart', function (e) { touch = zoomEl && e.touches.length === 1 && e.target.closest('.z-meio') ? e.touches[0] : null; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!zoomEl || !touch || (window.visualViewport && window.visualViewport.scale > 1.05)) return;
    var end = e.changedTouches[0], x = end.clientX - touch.clientX, y = end.clientY - touch.clientY; touch = null;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) show(zoomAt + (x < 0 ? 1 : -1));
  }, { passive: true });
  window.addEventListener('popstate', function (e) { if (!(e.state && e.state.zoom)) closed(); });
  window.addEventListener('hashchange', function () { if (st.data) draw(); });
  var mq = window.matchMedia && window.matchMedia('(min-width:1024px)');
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (st.data && !zoomEl) draw(true); });

  /* ---------- começo ---------- */
  var order = qs.get('order'), c = qs.get('c'), old = saved();
  var free = !order && qs.get('free'), known = old && (old.email || old.order);
  st.fresh = !!((order || free) && qs.get('new'));
  if (order || free) {
    // o link do pack grátis abre quem já entrou neste aparelho (comprador vai direto para o presente)
    if (free) { st.fresh = st.fresh && !(known && !old.free); c = known && !old.free ? 'free' : ''; }
    history.replaceState(null, '', location.pathname + (c && /^[a-z-]+$/.test(c) ? '#/c/' + c : ''));
    enter(order ? { order: order } : known ? old : { free: true }, true);
  } else if (old && (known || old.free)) enter(old, true);
  else draw();
})();
