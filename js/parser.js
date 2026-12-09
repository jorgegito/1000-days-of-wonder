/* Lector de etapa-NN.md  ·  1000 Days of Wonder
   Funciona en el navegador (window.D1000Parser) y en Node (pruebas). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.D1000Parser = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var RX = {
    card:  /^#+\s*\**\s*(Tarjeta|Card)\s+(\d+)\.(\d+)\s*[·\-–:]\s*(.+?)\s*\**\s*$/i,
    stage: /^#+\s*\**\s*(Etapa|Stage)\s+(\d+)\s*[·\-–:]\s*(.+?)\s*\**\s*$/i,
    intro: /^#+\s*\**\s*(¿Qué está pasando|What is happening)/i,
    group: /^#+\s*\**\s*(Muestra Gratuita|Acceso Completo|Free Sample|Full Access)\b/i,
    brand: /^#+\s*\**\s*1000 Days of Wonder\s*\**\s*$/i,
    label: /^[*-]\s+\*\*(.+?)\*\*\s*(.*)$/,
    step:  /^\s+(\d+)\.\s+(.*)$/,
    sub:   /^\s+[*-]\s+(.*)$/
  };

  function clean(s) {               // residuos de exportación (por si vuelven)
    return s.replace(/\\([!\[\]()+<>#.\-_{}|~`*])/g, '$1');
  }
  function strip(s) { return s.replace(/\*\*/g, '').trim(); }

  function labelKey(label) {
    var l = label.toLowerCase();
    if (/rutina|routine/.test(l)) return 'rutina';
    if (/duraci|duration/.test(l)) return 'duracion';
    if (/qu[eé] hacer|what to do/.test(l)) return 'pasos';
    if (/tip/.test(l)) return 'tip';
    if (/por qu[eé] funciona|why it works/.test(l)) return 'porque';
    return null;
  }

  function splitLang(text) {
    text = text.replace(/\r\n?/g, '\n');
    var parts = text.split(/<!--\s*lang:(es|en)\s*-->/i);
    if (parts.length >= 5) {
      var out = {};
      for (var i = 1; i < parts.length; i += 2) out[parts[i].toLowerCase()] = parts[i + 1];
      return out;
    }
    // respaldo: el segundo encabezado "1000 Days of Wonder" inicia el inglés
    var lines = text.split('\n'), idx = [];
    lines.forEach(function (l, i) { if (RX.brand.test(clean(l))) idx.push(i); });
    if (idx.length >= 2) {
      return { es: lines.slice(0, idx[1]).join('\n'), en: lines.slice(idx[1]).join('\n') };
    }
    return { es: text, en: '' };
  }

  function parseBlock(block) {
    var stage = { titulo: '', focus: '', introTitulo: '', intro: [] };
    var cards = [], card = null, key = null, mode = '', periodo = '';
    block.split('\n').forEach(function (raw) {
      var line = clean(raw.replace(/\s+$/, ''));
      if (!line.trim() || /^\s*-{3,}\s*$/.test(line) || /page-?break/i.test(line)) return;

      var m;
      if (RX.brand.test(line)) return;
      if ((m = line.match(RX.stage))) { stage.titulo = strip(m[1] + ' ' + m[2] + ' · ' + m[3]); mode = 'stage'; card = null; return; }
      if (RX.intro.test(line)) { stage.introTitulo = strip(line.replace(/^#+\s*/, '')); mode = 'intro'; card = null; return; }
      if (RX.group.test(line)) {
        var g = line.match(/·\s*(.+?)\s*\((Tarjetas|Cards)\s/i);
        periodo = g ? strip(g[1]) : '';
        mode = 'group'; card = null; return;
      }
      if ((m = line.match(RX.card))) {
        card = { id: m[2] + '.' + m[3], etapa: +m[2], n: +m[3], titulo: strip(m[4]), periodo: periodo,
                 rutina: '', duracion: '', pasos: [], tip: '', porque: '' };
        cards.push(card); key = null; mode = 'card'; return;
      }
      if (/^#/.test(line)) { mode = ''; card = null; return; }

      if (mode === 'stage' || mode === 'intro') {
        if (mode === 'stage' && /^\*+(Enfoque|Focus):/i.test(line.trim())) {
          stage.focus = line.trim().replace(/^\*+\s*(Enfoque|Focus):\s*/i, '').replace(/\*+$/, '').trim();
        } else if (mode === 'intro') stage.intro.push(line.trim());
        return;
      }
      if (mode === 'card' && card) {
        if ((m = line.match(RX.label))) {
          key = labelKey(m[1]);
          if (key && key !== 'pasos') card[key] = m[2].trim();
          return;
        }
        if (key === 'pasos') {
          if ((m = line.match(RX.step))) { card.pasos.push({ t: m[2].trim(), sub: [] }); return; }
          if ((m = line.match(RX.sub)) && card.pasos.length) { card.pasos[card.pasos.length - 1].sub.push(m[1].trim()); return; }
          if (card.pasos.length) { card.pasos[card.pasos.length - 1].t += ' ' + line.trim(); return; }
        } else if (key) {
          card[key] += ' ' + line.trim();
        }
      }
    });
    return { stage: stage, cards: cards };
  }

  function parseStageFile(text) {
    var l = splitLang(text);
    return { es: parseBlock(l.es || ''), en: parseBlock(l.en || '') };
  }

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function mdInline(s) {
    return esc(s || '')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
  }

  return { parseStageFile: parseStageFile, mdInline: mdInline, esc: esc };
});
