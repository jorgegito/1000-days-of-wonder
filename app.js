/* 1000 Days of Wonder · app.js (versión 1)
   Lee contenido/catalogo.json y contenido/etapa-NN.md; no lleva texto de tarjetas incrustado. */
(function () {
  'use strict';
  var P = window.D1000Parser, M = P.mdInline;
  var S = { lang: 'es', cat: null, data: {}, cur: 1, media: {}, opener: null };
  var CONTENT = 'contenido/';

  function bi(es, en) { return '<span class="es">' + es + '</span><span class="en">' + en + '</span>'; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function stripDot(s) { return (s || '').replace(/\.\s*$/, ''); }

  /* ---------- acceso ---------- */
  function acceso(id, n) {
    var t = (S.cat.tarjetas || {})[id];
    if (t && t.acceso) return t.acceso;
    return (S.cat.acceso_defecto || [])[n - 1] || 'por_definir';
  }
  function showsTeaser(k) { return (S.cat.adelanto || []).indexOf(k) !== -1; }

  /* ---------- tarjetas ---------- */
  var TAG = { libre: ['Abierta', 'Open'], suscripcion: ['Suscripción', 'Subscription'], por_definir: ['Por definir', 'To be defined'] };

  function langBody(c, lang) {
    var T = lang === 'es'
      ? { hacer: 'Qué hacer', tip: 'Tip opcional', porque: 'Por qué funciona' }
      : { hacer: 'What to do', tip: 'Optional tip', porque: 'Why it works' };
    var h = '<h5>' + T.hacer + '</h5><ol>';
    c.pasos.forEach(function (s) {
      h += '<li>' + M(s.t);
      if (s.sub.length) h += '<ul>' + s.sub.map(function (x) { return '<li>' + M(x) + '</li>'; }).join('') + '</ul>';
      h += '</li>';
    });
    h += '</ol>';
    if (c.tip) h += '<div class="tip-box"><strong>' + T.tip + ':</strong> ' + M(c.tip) + '</div>';
    if (c.porque) h += '<div class="science-note"><strong>' + T.porque + ':</strong> ' + M(c.porque) + '</div>';
    return h;
  }

  function cardHTML(es, en) {
    var id = es.id, ac = acceso(id, es.n), tg = TAG[ac] || TAG.por_definir;
    var icon = ac === 'libre' ? '✓' : '🔒';
    var h = '<article class="strategy-card card-' + ac + '" id="t-' + id + '" data-id="' + id + '">';
    h += '<span class="card-tag tag-' + ac + '"><span aria-hidden="true">' + icon + '</span> ' +
         bi('Tarjeta ' + id + ' · ' + tg[0], 'Card ' + id + ' · ' + tg[1]) + '</span>';
    h += '<h4>' + bi(M(es.titulo), M(en.titulo)) + '</h4>';

    var meta = [];
    if (ac === 'libre' || showsTeaser('duracion')) meta.push('⏱ ' + bi(M(stripDot(es.duracion)), M(stripDot(en.duracion))));
    if (es.periodo) meta.push(bi(M(es.periodo), M(en.periodo || es.periodo)));
    if (meta.length) h += '<p class="card-meta">' + meta.join(' · ') + '</p>';

    if (ac === 'libre' || showsTeaser('rutina')) {
      h += '<p class="card-routine"><strong>' + bi('Rutina diaria:', 'Daily routine:') + '</strong> ' + bi(M(es.rutina), M(en.rutina)) + '</p>';
    }

    if (ac === 'libre') {
      h += '<button type="button" class="btn-toggle" data-action="toggle" aria-expanded="false" aria-controls="body-' + id + '">' +
           '<span class="lbl-open">' + bi('Ver la tarjeta', 'Open the card') + '</span>' +
           '<span class="lbl-close">' + bi('Ocultar tarjeta', 'Hide card') + '</span></button>';
      h += '<div class="card-body" id="body-' + id + '" hidden>' +
           '<div class="es">' + langBody(es, 'es') + '</div><div class="en">' + langBody(en, 'en') + '</div>' +
           '<div class="media-box" data-media="' + id + '"></div></div>';
    } else {
      var plan = (ac === 'suscripcion' ? 'Membresía · Tarjeta ' : 'Lista de interés · Tarjeta ') + id;
      h += '<div class="blurred-preview" aria-hidden="true">' +
           bi('Aquí encontrarás los pasos de la tarjeta, un consejo opcional y el fundamento detrás de esta práctica de tres minutos. Disponible para miembros.',
              'Here you will find the card steps, an optional tip, and the rationale behind this three-minute practice. Available to members.') + '</div>';
      h += '<div class="lock-overlay-box"><p>' +
           (ac === 'suscripcion' ? bi('Parte del acceso completo de la etapa.', 'Part of the stage’s full access.')
                                 : bi('Modalidad de acceso por definir.', 'Access option to be defined.')) + '</p>' +
           '<button type="button" class="btn-unlock" data-action="unlock" data-plan="' + plan + '">' +
           (ac === 'suscripcion' ? bi('Desbloquear con la Membresía', 'Unlock with Membership')
                                 : bi('Avísame cuando esté disponible', 'Notify me when available')) + '</button></div>';
    }
    return h + '</article>';
  }

  /* ---------- etapa ---------- */
  function renderPills() {
    var h = '';
    S.cat.etapas.forEach(function (e) {
      var on = e.id === S.cur;
      h += '<button type="button" class="stage-pill' + (on ? ' active' : '') + '" data-action="stage" data-stage="' + e.id + '" aria-pressed="' + on + '">' +
           bi(e.pill.es, e.pill.en) + '</button>';
    });
    $('#stage-pills').innerHTML = h;
  }

  function renderStage() {
    var view = $('#active-stage-view'), meta = S.cat.etapas.filter(function (e) { return e.id === S.cur; })[0];
    var st = S.data[S.cur];
    if (!st) {
      view.innerHTML = '<p class="state-msg error">' + bi('No se pudo cargar el contenido de esta etapa (' + meta.archivo + ').', 'This stage’s content could not be loaded (' + meta.archivo + ').') + '</p>';
      return;
    }
    var es = st.es, en = st.en.cards.length ? st.en : st.es, free = 0, pro = 0, tbd = 0;
    es.cards.forEach(function (c) {
      var a = acceso(c.id, c.n);
      if (a === 'libre') free++; else if (a === 'suscripcion') pro++; else tbd++;
    });

    var h = '<div class="app-stage-header">';
    h += '<span class="badge" style="margin-bottom:6px">' + bi('Regla 3x1 · 3 Minutos Diarios', '3x1 Rule · 3 Minutes Daily') + '</span>';
    h += '<h3>' + bi(M(es.stage.titulo), M(en.stage.titulo)) + '</h3>';
    h += '<p class="app-stage-focus">' + bi(M(es.stage.focus), M(en.stage.focus)) + '</p>';
    h += '<div class="stage-counts">';
    if (free) h += '<span class="chip free">' + bi(free + ' abiertas', free + ' open') + '</span>';
    if (pro) h += '<span class="chip pro">' + bi(pro + ' con suscripción', pro + ' with subscription') + '</span>';
    if (tbd) h += '<span class="chip">' + bi(tbd + ' por definir', tbd + ' to be defined') + '</span>';
    h += '</div>';
    if (es.stage.intro.length) {
      var introEs = es.stage.intro.map(function (p) { return '<p>' + M(p) + '</p>'; }).join('');
      var introEn = en.stage.intro.map(function (p) { return '<p>' + M(p) + '</p>'; }).join('');
      h += '<details class="stage-intro"><summary>' + bi(M(es.stage.introTitulo), M(en.stage.introTitulo || es.stage.introTitulo)) + '</summary>' +
           '<div class="es">' + introEs + '</div><div class="en">' + introEn + '</div></details>';
    }
    if (meta.aviso_salud) {
      h += '<p class="health-note">' + bi('Contenido educativo: no sustituye la valoración ni las indicaciones de tu profesional de salud.',
        'Educational content: it does not replace the assessment or advice of your health professional.') + '</p>';
    }
    h += '</div><div class="cards-deck">';
    es.cards.forEach(function (c, i) { h += cardHTML(c, en.cards[i] || c); });
    h += '</div><div class="stage-nav">';
    var idx = S.cat.etapas.indexOf(meta), prev = S.cat.etapas[idx - 1], next = S.cat.etapas[idx + 1];
    h += prev ? '<button type="button" class="btn-secondary" data-action="stage" data-stage="' + prev.id + '">← ' + bi('Etapa anterior', 'Previous stage') + '</button>' : '<span></span>';
    h += next ? '<button type="button" class="btn-secondary" data-action="stage" data-stage="' + next.id + '">' + bi('Siguiente etapa', 'Next stage') + ' →</button>' : '<span></span>';
    h += '</div>';
    view.innerHTML = h;
  }

  function selectStage(id, keepScroll) {
    S.cur = +id;
    renderPills(); renderStage();
    try {
      var u = new URL(location.href); u.searchParams.set('etapa', S.cur); u.searchParams.delete('tarjeta');
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) {}
    if (!keepScroll) { var top = $('#stage-pills'); if (top && top.scrollIntoView) top.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }

  /* ---------- video y audio por convención de nombre ---------- */
  function exists(url) {
    if (url in S.media) return Promise.resolve(S.media[url]);
    return fetch(url, { method: 'HEAD', cache: 'no-cache' }).then(function (r) {
      var ct = r.headers.get('content-type') || '';
      var ok = r.ok && !/text\/html/i.test(ct);
      S.media[url] = ok; return ok;
    }).catch(function () { S.media[url] = false; return false; });
  }
  function loadMedia(id, box) {
    if (!box || box.getAttribute('data-loaded')) return;
    box.setAttribute('data-loaded', '1');
    var v = 'media/video/' + id + '.mp4', a = 'media/audio/' + id + '.mp3';
    Promise.all([exists(v), exists(a)]).then(function (r) {
      var h = '';
      h += r[0] ? '<div><div class="media-label">🎬 ' + bi('Mini-video', 'Mini video') + '</div><video controls preload="metadata" playsinline src="' + v + '"></video></div>'
                : '<p class="media-soon">🎬 ' + bi('Mini-video: próximamente', 'Mini video: coming soon') + '</p>';
      h += r[1] ? '<div><div class="media-label">🎧 ' + bi('Audio de Maricarmen', 'Audio by Maricarmen') + '</div><audio controls preload="none" src="' + a + '"></audio></div>'
                : '<p class="media-soon">🎧 ' + bi('Audio: próximamente', 'Audio: coming soon') + '</p>';
      box.innerHTML = h;
    });
  }
  function toggleCard(id, force) {
    var art = $('#t-' + CSS.escape(id)); if (!art) return;
    var btn = $('.btn-toggle', art), body = $('.card-body', art); if (!btn || !body) return;
    var open = typeof force === 'boolean' ? force : btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open); body.hidden = !open; art.classList.toggle('open', open);
    if (open) { loadMedia(id, $('.media-box', body)); setTimeout(function () { art.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); }
  }

  /* ---------- idioma ---------- */
  function setLang(lang) {
    S.lang = lang === 'en' ? 'en' : 'es';
    document.body.className = 'lang-' + S.lang;
    document.documentElement.lang = S.lang;
    $('#btn-es').classList.toggle('active', S.lang === 'es'); $('#btn-es').setAttribute('aria-pressed', S.lang === 'es');
    $('#btn-en').classList.toggle('active', S.lang === 'en'); $('#btn-en').setAttribute('aria-pressed', S.lang === 'en');
    try { localStorage.setItem('d1000-lang', S.lang); } catch (e) {}
  }

  /* ---------- ventana de solicitud ---------- */
  function focusables(root) { return $$('button, input, select, a[href]', root).filter(function (x) { return !x.disabled && x.offsetParent !== null; }); }
  function openModal(plan, opener) {
    S.opener = opener || document.activeElement;
    $('#inq-plan').value = plan;
    $('#inquiry-modal').classList.add('open');
    setTimeout(function () { $('#inq-name').focus(); }, 30);
  }
  function closeModal() {
    $('#inquiry-modal').classList.remove('open');
    if (S.opener && S.opener.focus) S.opener.focus();
  }
  function sendInquiry(e) {
    e.preventDefault();
    var name = $('#inq-name').value, stage = $('#inq-stage').value, plan = $('#inq-plan').value;
    var subject = encodeURIComponent('1000 Days of Wonder · ' + plan + ' (' + name + ')');
    var body = S.lang === 'en'
      ? 'Hello Maricarmen,\n\nI am ' + name + '. I am interested in: ' + plan + '.\nCurrent stage: ' + stage + '.\n\nI would love to receive more information.\n\nBest regards.'
      : 'Hola Maricarmen,\n\nSoy ' + name + '. Me interesa: ' + plan + '.\nEtapa actual: ' + stage + '.\n\nMe encantaría recibir más información.\n\nSaludos.';
    window.location.href = 'mailto:maricarmen.mariabonita@gmail.com?subject=' + subject + '&body=' + encodeURIComponent(body);
    closeModal();
  }
  function downloadVCard() {
    var lines = ['BEGIN:VCARD', 'VERSION:3.0',
      'FN:Miss Maricarmen Martínez Gutierrez', 'N:Martínez Gutierrez;Maricarmen;;Miss;',
      'ORG:1000 Days of Wonder', 'TITLE:Fundadora y Directora Académica',
      'EMAIL;TYPE=INTERNET:maricarmen.mariabonita@gmail.com',
      'NOTE:Programa Educativo Bilingüe para los primeros 1,000 días de vida (Regla 3x1).', 'END:VCARD'];
    var blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8;' });
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'Maricarmen_1000_Days_of_Wonder.vcf';
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  }

  /* ---------- contadores del sitio (no escribir cifras a mano) ---------- */
  function updateCounts() {
    var total = 0, libre = 0, etapas = S.cat.etapas.length;
    S.cat.etapas.forEach(function (e) {
      var d = S.data[e.id]; if (!d) return;
      d.es.cards.forEach(function (c) { total++; if (acceso(c.id, c.n) === 'libre') libre++; });
    });
    $$('[data-count]').forEach(function (n) {
      var k = n.getAttribute('data-count');
      n.textContent = k === 'total' ? total : k === 'libre' ? libre : etapas;
    });
  }

  /* ---------- arranque ---------- */
  function fail(msg) {
    $('#stage-pills').innerHTML = '';
    $('#active-stage-view').innerHTML = '<p class="state-msg error">' + msg + '</p>';
  }
  function getJSON(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); }); }
  function getText(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(url + ' ' + r.status); return r.text(); }); }

  function init() {
    try { var saved = localStorage.getItem('d1000-lang'); if (saved) setLang(saved); } catch (e) {}
    $('#year').textContent = new Date().getFullYear();
    if (location.protocol === 'file:') {
      fail(bi('Para ver las tarjetas abre el sitio desde GitHub Pages o desde un servidor local (los navegadores no permiten leer archivos desde el disco).',
              'To see the cards, open the site from GitHub Pages or a local server (browsers do not allow reading files from disk).'));
      return;
    }
    getJSON(CONTENT + 'catalogo.json').then(function (cat) {
      S.cat = cat;
      return Promise.all(cat.etapas.map(function (e) {
        return getText(CONTENT + e.archivo).then(function (t) { S.data[e.id] = P.parseStageFile(t); })
          .catch(function () { S.data[e.id] = null; });
      }));
    }).then(function () {
      updateCounts();
      var q = new URLSearchParams(location.search), e = +q.get('etapa'), t = q.get('tarjeta');
      if (t && !e) e = +String(t).split('.')[0];
      S.cur = (e >= 1 && e <= S.cat.etapas.length) ? e : 1;
      renderPills(); renderStage();
      if (t) {
        toggleCard(t, true);
        var art = $('#t-' + CSS.escape(t)); if (art) setTimeout(function () { art.scrollIntoView({ block: 'center' }); }, 50);
      }
    }).catch(function () {
      fail(bi('No se pudo cargar el catálogo de contenido. Inténtalo de nuevo en unos minutos.', 'The content catalog could not be loaded. Please try again in a few minutes.'));
    });
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-action]');
    if (t) {
      var a = t.getAttribute('data-action');
      if (a === 'stage') selectStage(t.getAttribute('data-stage'));
      else if (a === 'toggle') toggleCard(t.closest('.strategy-card').getAttribute('data-id'));
      else if (a === 'unlock') openModal(t.getAttribute('data-plan'), t);
      return;
    }
    if (ev.target.id === 'inquiry-modal') closeModal();
  });
  document.addEventListener('keydown', function (ev) {
    var m = $('#inquiry-modal'); if (!m.classList.contains('open')) return;
    if (ev.key === 'Escape') { closeModal(); return; }
    if (ev.key === 'Tab') {
      var f = focusables(m); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
  });

  window.setLang = setLang; window.openModal = openModal; window.closeModal = closeModal;
  window.sendInquiry = sendInquiry; window.downloadVCard = downloadVCard;
  init();
})();
