/*
 * case-visuals.js — bespoke SVG schematics for the three case studies of Prototype 6 (Act 03).
 *
 * Every case study has four drawings, one per phase: problem, approach, solution, result. Each
 * drawing exists in two layouts, "wide" (landscape) and "tall" (portrait); both are rendered and a
 * container query in styles.css shows the one that fits, so labels stay legible from 390px upwards.
 *
 * Labels are short forms of the wording in data.js (problem, approach, solution, result, lessons,
 * constraints, technologies). Nothing here is invented: no client names, no hostnames or addresses,
 * no metrics. The drawings are abstract on purpose, like the case studies themselves.
 *
 * Colours come exclusively from the CSS tokens in styles.css (.cv-* classes), so both themes work
 * without a repaint. Classic script (no modules) so the prototype also runs from file://.
 */
(function () {
  'use strict';

  const PHASES = ['problem', 'approach', 'solution', 'result'];
  const TONES = ['ink', 'brass', 'blue', 'danger', 'ok'];
  // JetBrains Mono advances 0.6em per glyph, which makes label widths computable without measuring.
  const KEY_W = 7; // .cv-k: 10px + 0.1em tracking
  const MONO_W = 6.4; // .cv-s / .cv-note: 10.5px
  let serial = 0;

  const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
  const esc = (value) => String(value).replace(/[&<>"]/g, (char) => ESCAPES[char]);
  const r1 = (n) => Math.round(n * 10) / 10;
  // "|" marks a line break inside a label; one() is the single-line form.
  const lines = (value) => (value == null || value === '' ? [] : String(value).split('|'));
  const one = (value) => String(value).replace(/\|/g, ' ');

  function roundPath(pts, radius) {
    let d = 'M' + r1(pts[0][0]) + ' ' + r1(pts[0][1]);
    for (let i = 1; i < pts.length - 1; i += 1) {
      const p = pts[i - 1];
      const c = pts[i];
      const n = pts[i + 1];
      const d1 = Math.hypot(c[0] - p[0], c[1] - p[1]);
      const d2 = Math.hypot(n[0] - c[0], n[1] - c[1]);
      const r = Math.min(radius, d1 / 2, d2 / 2);
      if (!r) {
        d += 'L' + r1(c[0]) + ' ' + r1(c[1]);
      } else {
        const ax = c[0] - ((c[0] - p[0]) / d1) * r;
        const ay = c[1] - ((c[1] - p[1]) / d1) * r;
        const bx = c[0] + ((n[0] - c[0]) / d2) * r;
        const by = c[1] + ((n[1] - c[1]) / d2) * r;
        d += 'L' + r1(ax) + ' ' + r1(ay) + 'Q' + r1(c[0]) + ' ' + r1(c[1]) + ' ' + r1(bx) + ' ' + r1(by);
      }
    }
    const last = pts[pts.length - 1];
    return d + 'L' + r1(last[0]) + ' ' + r1(last[1]);
  }

  // ------------------------------------------------------------------ painter

  function painter(id, locale) {
    const out = [];
    const up = (value) => String(value).toLocaleUpperCase(locale);
    const toneOf = (o) => (o.tone ? ' is-' + o.tone : '');
    const partOf = (o) => (o.part ? ' data-part="' + o.part + '"' : '');

    function tx(klass, x, y, value, o) {
      const opt = o || {};
      const anchor = opt.anchor === 'm' ? ' text-anchor="middle"' : opt.anchor === 'e' ? ' text-anchor="end"' : '';
      const fit = opt.fit ? ' data-fit="' + r1(opt.fit) + '"' : '';
      const knock = opt.knock ? ' data-knock="1"' : '';
      return '<text class="' + klass + '" x="' + r1(x) + '" y="' + r1(y) + '"' + anchor + fit + knock + '>' + esc(value) + '</text>';
    }

    // Status glyphs are drawn, not typed: the self-hosted fonts are Latin subsets without the not-equal, check and loop symbols.
    function glyph(kind, cx, cy) {
      const at = ' transform="translate(' + r1(cx) + ' ' + r1(cy) + ')"';
      if (kind === 'x') return '<path class="cv-ico is-danger"' + at + ' d="M-3.5-3.5L3.5 3.5M3.5-3.5L-3.5 3.5"/>';
      if (kind === 'check') return '<path class="cv-ico is-ok"' + at + ' d="M-4 .4L-1.3 3.2L4-3"/>';
      if (kind === 'neq') return '<path class="cv-ico is-danger"' + at + ' d="M-4-2H4M-4 2H4M2.4-4.8L-2.4 4.8"/>';
      if (kind === 'loop') return '<path class="cv-ico is-ok"' + at + ' d="M3.9-1.4A4.1 4.1 0 1 0 3.2 2.6M4.3-4.6V-1.3H1"/>';
      if (kind === 'q') return tx('cv-g is-danger', cx, cy + 4.2, '?', { anchor: 'm' });
      return '';
    }

    // Ground-coloured plate behind a label that sits on a line or on hatching.
    function plate(left, baseline, width) {
      return '<rect class="cv-knock" x="' + r1(left - 6) + '" y="' + r1(baseline - 11) + '" width="' + r1(width + 12) + '" height="16"/>';
    }
    const leftOf = (x, width, anchor) => (anchor === 'm' ? x - width / 2 : anchor === 'e' ? x - width : x);

    const P = {
      out,
      raw(markup) {
        out.push(markup);
      },

      // A labelled box. Boxes with an id keep their identity between the problem and the solution
      // drawing of a case, which lets the stage glide them from one place to the other.
      node(nodeId, x, y, w, h, o) {
        const opt = o || {};
        const main = lines(opt.label);
        const sub = lines(opt.sub);
        const lhMain = opt.lg ? 18 : 15;
        const total = main.length * lhMain + sub.length * 13 + (main.length && sub.length ? 2 : 0);
        const glyphW = opt.glyph ? 22 : 0;
        const left = opt.align === 'l';
        const textX = left ? 12 : (w - glyphW) / 2;
        const anchor = left ? '' : 'm';
        const fit = w - (left ? 22 : 12) - glyphW - (opt.aside ? String(opt.aside).length * MONO_W + 10 : 0);
        let ty = (h - total) / 2;
        let s =
          '<g class="cv-n' + toneOf(opt) + (opt.dashed ? ' is-dashed' : '') + (opt.cls ? ' ' + opt.cls : '') + '"' +
          (nodeId ? ' data-id="' + nodeId + '" data-x="' + r1(x) + '" data-y="' + r1(y) + '"' : '') +
          partOf(opt) + ' transform="translate(' + r1(x) + ' ' + r1(y) + ')"><g class="cv-n-in">' +
          '<rect class="cv-box" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + (opt.rx == null ? 2 : opt.rx) + '"/>';
        main.forEach((line) => {
          ty += lhMain;
          s += tx(opt.mono ? 'cv-s' : opt.lg ? 'cv-t is-lg' : 'cv-t', textX, ty - (opt.lg ? 5 : 4), line, { anchor, fit });
        });
        if (main.length && sub.length) ty += 2;
        sub.forEach((line) => {
          ty += 13;
          s += tx('cv-s', textX, ty - 3.5, line, { anchor, fit });
        });
        if (opt.aside) s += tx('cv-s', w - 12 - glyphW, h / 2 + 3.6, opt.aside, { anchor: 'e' });
        if (opt.glyph) s += glyph(opt.glyph, w - 15, h / 2);
        out.push(s + '</g></g>');
      },

      // Connector. end: 'a' arrow head, 'dot' open end (a path that leads nowhere).
      edge(pts, o) {
        const opt = o || {};
        const tone = opt.tone || 'ink';
        const d = roundPath(pts, opt.r == null ? 5 : opt.r);
        const marker = 'url(#' + id + '-a-' + tone + ')';
        let s =
          '<g class="cv-e"' + partOf(opt) + '><path class="cv-edge is-' + tone + (opt.dashed ? ' is-dashed' : '') + (opt.bold ? ' is-bold' : '') +
          '" d="' + d + '"' + (opt.start === 'a' ? ' marker-start="' + marker + '"' : '') + (opt.end === 'a' ? ' marker-end="' + marker + '"' : '') + '/>';
        // The pulse only runs in full motion (see styles.css); in Eco mode the solid line remains.
        if (opt.flow) s += '<path class="cv-pulse is-' + tone + '" d="' + d + '"/>';
        if (opt.end === 'dot') {
          const last = pts[pts.length - 1];
          s += '<circle class="cv-end is-' + tone + '" cx="' + r1(last[0]) + '" cy="' + r1(last[1]) + '" r="3"/>';
        }
        out.push(s + '</g>');
      },

      // Round status badge that sits on a line: blocked (x), open question (q), mismatch (neq), ok.
      badge(kind, cx, cy, tone) {
        out.push(
          '<g class="cv-badge is-' + (tone || 'danger') + '"><circle cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="8"/>' + glyph(kind, cx, cy) + '</g>',
        );
      },

      // Numbered zone header: the number is the same one the legend next to the drawing uses.
      zone(n, x, y, label) {
        out.push(
          '<g class="cv-zone" data-part="' + n + '"><circle class="cv-mark" cx="' + r1(x + 9) + '" cy="' + r1(y) + '" r="9"/>' +
            tx('cv-mark-t', x + 9, y + 3.6, n, { anchor: 'm' }) + tx('cv-k', x + 25, y + 3.6, up(label)) + '</g>',
        );
      },

      frame(x, y, w, h, o) {
        const opt = o || {};
        let s = '<g class="cv-frame' + toneOf(opt) + (opt.dashed ? ' is-dashed' : '') + '"' + partOf(opt) + '>';
        if (opt.hatch) {
          s += '<rect x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="2" fill="url(#' + id + '-h-' + (opt.tone || 'ink') + ')"/>';
        }
        s += '<rect class="cv-frame-line' + (opt.solid ? ' is-solid' : '') + '" x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="2"/>';
        if (opt.label) {
          const text = up(opt.label);
          s += '<rect class="cv-knock" x="' + r1(x + 10) + '" y="' + r1(y - 7) + '" width="' + r1(text.length * KEY_W + 12) + '" height="14"/>' + tx('cv-k', x + 16, y + 3.6, text, { knock: true });
        }
        out.push(s + '</g>');
      },

      // Annotation in mono. glyph: drawn status glyph in front of the first line; knock: plate behind.
      note(x, y, value, o) {
        const opt = o || {};
        lines(value).forEach((line, index) => {
          const base = y + index * 14;
          const lead = opt.glyph && index === 0 ? 15 : 0;
          const width = line.length * MONO_W + lead;
          const left = leftOf(x, width, opt.anchor);
          if (opt.knock) out.push(plate(left, base, width));
          if (lead) {
            out.push(glyph(opt.glyph, left + 5, base - 3.6));
            out.push(tx('cv-note' + toneOf(opt), left + lead, base, line, { knock: opt.knock }));
          } else {
            out.push(tx('cv-note' + toneOf(opt), x, base, line, { anchor: opt.anchor, knock: opt.knock }));
          }
        });
      },

      key(x, y, label, o) {
        const opt = o || {};
        const text = up(label);
        if (opt.knock) out.push(plate(leftOf(x, text.length * KEY_W, opt.anchor), y, text.length * KEY_W));
        out.push(tx('cv-k' + toneOf(opt), x, y, text, { anchor: opt.anchor, knock: opt.knock }));
      },

      title(x, y, label, o) {
        out.push(tx('cv-t is-lg', x, y, label, { anchor: (o || {}).anchor }));
      },

      // Dimension line with end ticks, as on a construction drawing; the label knocks out the line.
      dim(x1, x2, y, label, o) {
        const opt = o || {};
        const tone = opt.tone || 'ink';
        out.push('<path class="cv-edge is-' + tone + '" d="M' + r1(x1) + ' ' + r1(y) + 'H' + r1(x2) + 'M' + r1(x1) + ' ' + r1(y - 5) + 'v10M' + r1(x2) + ' ' + r1(y - 5) + 'v10"/>');
        P.note((x1 + x2) / 2, y + 3.6, label, { tone, anchor: 'm', knock: true });
      },

      // Small pill with a mono label.
      chip(x, y, w, h, label, o) {
        const opt = o || {};
        out.push(
          '<g class="cv-n cv-chip' + toneOf(opt) + (opt.dashed ? ' is-dashed' : '') + '"' + partOf(opt) + '><rect class="cv-box" x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="' + r1(h / 2) + '"/>' +
            tx('cv-s', x + w / 2, y + h / 2 + 3.6, label, { anchor: 'm', fit: w - 10 }) + '</g>',
        );
      },

      // Wrapping row of mono chips; returns the y below the last row.
      chips(x, y, maxW, labels, o) {
        let cx = x;
        let cy = y;
        labels.forEach((label) => {
          const w = Math.ceil(String(label).length * MONO_W + 20);
          if (cx > x && cx + w > x + maxW) {
            cx = x;
            cy += 32;
          }
          P.chip(cx, cy, w, 24, label, o);
          cx += w + 8;
        });
        return cy + 24;
      },

      checks(x, y, labels, o) {
        const opt = o || {};
        const step = opt.step || 22;
        labels.forEach((label, index) => {
          const parts = lines(label);
          const base = y + index * step;
          out.push(glyph('check', x + 5, base - 3.6));
          parts.forEach((line, row) => out.push(tx('cv-s is-strong', x + 17, base + row * 13, line)));
        });
      },

      sq(cx, cy, size, o) {
        const opt = o || {};
        out.push('<rect class="cv-sq' + toneOf(opt) + (opt.dashed ? ' is-dashed' : '') + '" x="' + r1(cx - size / 2) + '" y="' + r1(cy - size / 2) + '" width="' + size + '" height="' + size + '" rx="2"/>');
      },

      dot(cx, cy, radius, o) {
        const opt = o || {};
        out.push('<circle class="cv-dot' + toneOf(opt) + (opt.hollow ? ' is-hollow' : '') + '" cx="' + r1(cx) + '" cy="' + r1(cy) + '" r="' + radius + '"/>');
      },

      // Arc around (cx, cy) from angle a0 to a1 (degrees, 0 = east, clockwise on screen).
      arc(cx, cy, radius, a0, a1, o) {
        const opt = o || {};
        const rad = (deg) => (deg * Math.PI) / 180;
        const x0 = cx + radius * Math.cos(rad(a0));
        const y0 = cy + radius * Math.sin(rad(a0));
        const x1 = cx + radius * Math.cos(rad(a1));
        const y1 = cy + radius * Math.sin(rad(a1));
        out.push(
          '<path class="cv-edge is-' + (opt.tone || 'ink') + (opt.dashed ? ' is-dashed' : '') + '" d="M' + r1(x0) + ' ' + r1(y0) + 'A' + radius + ' ' + radius + ' 0 0 1 ' + r1(x1) + ' ' + r1(y1) + '"/>',
        );
      },

      glyph(kind, cx, cy) {
        out.push(glyph(kind, cx, cy));
      },

      // Numbered detail cell of an approach sheet; content is drawn in the cell's own coordinates.
      cell(x, y, n, title, draw) {
        out.push(
          '<g class="cv-cell" data-part="' + n + '" transform="translate(' + r1(x) + ' ' + r1(y) + ')"><rect class="cv-cell-box" width="320" height="168" rx="2"/>' +
            '<circle class="cv-mark" cx="21" cy="22" r="9"/>' + tx('cv-mark-t', 21, 25.6, n, { anchor: 'm' }) + tx('cv-t', 38, 26.5, title, { fit: 272 }),
        );
        draw();
        out.push('</g>');
      },

      // Numbered principle of a result sheet.
      principle(x, y, w, h, n, label) {
        const rows = lines(label);
        let ty = (h - rows.length * 15) / 2;
        let s =
          '<g class="cv-n cv-principle" data-part="' + n + '"><rect class="cv-box" x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '" rx="2"/>' +
          '<circle class="cv-mark" cx="' + r1(x + 20) + '" cy="' + r1(y + h / 2) + '" r="9"/>' + tx('cv-mark-t', x + 20, y + h / 2 + 3.6, n, { anchor: 'm' });
        rows.forEach((line) => {
          ty += 15;
          s += tx('cv-t is-sm', x + 38, y + ty - 4, line, { fit: w - 48 });
        });
        out.push(s + '</g>');
      },
    };
    return P;
  }

  function defs(id) {
    return (
      '<defs>' +
      TONES.map(
        (tone) =>
          '<marker id="' + id + '-a-' + tone + '" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="cv-arrow is-' + tone + '" d="M1.2 1.6L9 5L1.2 8.4z"/></marker>' +
          '<pattern id="' + id + '-h-' + tone + '" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="cv-hatch is-' + tone + '" d="M0 0V7"/></pattern>',
      ).join('') +
      '</defs>'
    );
  }

  // Crop marks in the four corners: the sheet reads as a drawing, not as a card.
  function crop(w, h) {
    const m = 5;
    const l = 9;
    return (
      '<path class="cv-crop" d="M' + m + ' ' + (m + l) + 'V' + m + 'H' + (m + l) + 'M' + (w - m - l) + ' ' + m + 'H' + (w - m) + 'V' + (m + l) +
      'M' + (w - m) + ' ' + (h - m - l) + 'V' + (h - m) + 'H' + (w - m - l) + 'M' + (m + l) + ' ' + (h - m) + 'H' + m + 'V' + (h - m - l) + '"/>'
    );
  }

  // ------------------------------------------------------------------ result sheet (shared layout)

  function paintResult(P, c, v, glyphs) {
    if (v === 'wide') {
      P.frame(20, 30, 300, 112, { tone: 'danger', dashed: true, label: c.before });
      glyphs.before(P, 44, 54, 252, 68);
      P.frame(400, 30, 300, 112, { tone: 'ok', solid: true, label: c.after });
      glyphs.after(P, 424, 54, 252, 68);
      P.edge([[336, 86], [384, 86]], { tone: 'brass', end: 'a', bold: true });
      c.rows.forEach((row, index) => {
        const y = 164 + index * 46;
        P.node('', 20, y, 300, 36, { label: one(row[0]), tone: 'danger', dashed: true, align: 'l', glyph: 'x' });
        P.edge([[320, y + 18], [400, y + 18]], { tone: 'ok', end: 'a' });
        P.node('', 400, y, 300, 36, { label: one(row[1]), tone: 'ok', align: 'l', glyph: 'check' });
      });
      P.key(20, 322, c.lessons);
      c.principles.forEach((label, index) => P.principle(20 + index * 230, 334, 220, 64, index + 1, label));
      return;
    }
    P.frame(12, 26, 152, 100, { tone: 'danger', dashed: true, label: c.before });
    glyphs.before(P, 24, 46, 128, 62);
    P.frame(176, 26, 152, 100, { tone: 'ok', solid: true, label: c.after });
    glyphs.after(P, 188, 46, 128, 62);
    c.rows.forEach((row, index) => {
      const y = 146 + index * 74;
      P.node('', 12, y, 316, 28, { label: one(row[0]), tone: 'danger', dashed: true, align: 'l', glyph: 'x' });
      P.edge([[24, y + 28], [24, y + 46], [36, y + 46]], { tone: 'ok', end: 'a', r: 4 });
      P.node('', 36, y + 32, 292, 28, { label: one(row[1]), tone: 'ok', align: 'l', glyph: 'check' });
    });
    P.key(12, 384, c.lessons);
    c.principles.forEach((label, index) => P.principle(12, 396 + index * 54, 316, 46, index + 1, label));
  }

  const RESULT_SIZE = { wide: [720, 440], tall: [340, 566] };
  const CELL_SIZE = { wide: [720, 440], tall: [340, 752] };

  // Four numbered detail cells: 2 x 2 on a wide sheet, stacked on a tall one.
  function paintCells(P, c, v, cells) {
    const at = v === 'wide' ? [[28, 30], [372, 30], [28, 242], [372, 242]] : [[10, 10], [10, 198], [10, 386], [10, 574]];
    if (v === 'wide') {
      P.edge([[348, 114], [372, 114]], { end: 'a' });
      P.edge([[532, 198], [532, 220], [188, 220], [188, 242]], { end: 'a' });
      P.edge([[348, 326], [372, 326]], { end: 'a' });
    } else {
      [178, 366, 554].forEach((y) => P.edge([[170, y], [170, y + 20]], { end: 'a' }));
    }
    cells.forEach((draw, index) => P.cell(at[index][0], at[index][1], index + 1, c.parts[index], () => draw(P, c)));
  }

  // ------------------------------------------------------------------ case 1: Network Source of Truth

  const nsot = {
    problem: {
      size: { wide: [720, 440], tall: [340, 596] },
      paint(P, c, v) {
        if (v === 'wide') {
          P.zone(1, 24, 34, c.parts[0]);
          P.zone(2, 258, 34, c.parts[1]);
          P.zone(3, 530, 34, c.parts[2]);
          [[24, 62], [64, 136], [24, 210], [64, 284]].forEach((at, index) => {
            const mid = at[1] + 23;
            P.edge([[at[0] + 148, mid], [244, mid]], { dashed: true, end: 'dot', part: 1 });
            P.node('src' + (index + 1), at[0], at[1], 148, 46, { label: c.src[index], part: 1 });
          });
          [122, 196, 270].forEach((y) => {
            P.edge([[118, y - 14], [118, y + 14]], { tone: 'danger', dashed: true });
            P.badge('neq', 118, y, 'danger');
          });
          P.note(24, 356, c.drift, { tone: 'danger', glyph: 'neq' });
          P.frame(258, 62, 216, 268, { dashed: true, part: 2 });
          c.fields.forEach((label, index) => P.node('', 272, 80 + index * 60, 188, 44, { label, dashed: true, align: 'l', glyph: 'q', part: 2 }));
          P.note(366, 356, c.noview, { tone: 'danger', anchor: 'm' });
          c.use.forEach((label, index) => {
            const y = 80 + index * 80;
            P.edge([[474, y + 25], [530, y + 25]], { tone: 'danger', dashed: true, end: 'a', part: 3 });
            P.badge('x', 500, y + 25, 'danger');
            P.node('use' + (index + 1), 530, y, 166, 50, { label, part: 3 });
          });
          P.note(613, 318, c.nobase, { tone: 'danger', anchor: 'm' });
          P.dim(24, 696, 402, c.dim, { tone: 'danger' });
          return;
        }
        P.zone(1, 12, 24, c.parts[0]);
        [[12, 44], [182, 58], [12, 118], [182, 132]].forEach((at, index) => {
          P.node('src' + (index + 1), at[0], at[1], 146, 44, { label: index === 3 ? c.src4b : c.src[index], part: 1 });
        });
        P.edge([[158, 74], [182, 74]], { tone: 'danger', dashed: true });
        P.badge('neq', 170, 74, 'danger');
        P.edge([[85, 88], [85, 118]], { tone: 'danger', dashed: true });
        P.badge('neq', 85, 103, 'danger');
        P.edge([[255, 102], [255, 132]], { tone: 'danger', dashed: true });
        P.badge('neq', 255, 117, 'danger');
        P.note(170, 200, c.drift, { tone: 'danger', anchor: 'm', glyph: 'neq' });
        P.edge([[170, 210], [170, 238]], { dashed: true, end: 'dot' });
        P.zone(2, 12, 262, c.parts[1]);
        P.frame(12, 278, 316, 104, { dashed: true, part: 2 });
        P.node('', 24, 290, 118, 34, { label: c.fields[0], dashed: true, align: 'l', glyph: 'q', part: 2 });
        P.node('', 150, 290, 166, 34, { label: c.fields[1], dashed: true, align: 'l', glyph: 'q', part: 2 });
        P.node('', 24, 334, 176, 34, { label: c.fields[2], dashed: true, align: 'l', glyph: 'q', part: 2 });
        P.node('', 208, 334, 108, 34, { label: c.fields[3], dashed: true, align: 'l', glyph: 'q', part: 2 });
        P.note(170, 404, c.noview, { tone: 'danger', anchor: 'm' });
        P.edge([[280, 382], [280, 468]], { tone: 'danger', dashed: true, end: 'a', part: 3 });
        P.badge('x', 280, 426, 'danger');
        P.zone(3, 12, 450, c.parts[2]);
        c.use.forEach((label, index) => P.node('use' + (index + 1), 12, 468 + index * 36, 316, 30, { label, align: 'l', part: 3 }));
        P.note(170, 586, c.nobase, { tone: 'danger', anchor: 'm' });
      },
    },

    solution: {
      size: { wide: [720, 440], tall: [340, 596] },
      paint(P, c, v, all) {
        const p = all.problem;
        if (v === 'wide') {
          P.zone(1, 16, 34, c.parts[0]);
          P.zone(2, 284, 34, c.parts[1]);
          P.zone(3, 550, 34, c.parts[2]);
          [70, 130, 190, 250].forEach((y, index) => {
            P.edge([[118, y + 22], [136, y + 22]], { end: 'a', part: 1 });
            P.node('src' + (index + 1), 16, y, 102, 44, { label: index === 3 ? p.src4b : p.src[index], part: 1 });
          });
          P.node('gate', 136, 66, 128, 232, { tone: 'ok', part: 1 });
          P.checks(150, 130, c.gate, { step: 56 });
          P.edge([[264, 182], [288, 182]], { tone: 'blue', end: 'a', flow: true });
          P.node('hub', 288, 66, 172, 232, { tone: 'brass', part: 2 });
          P.title(374, 96, c.hub, { anchor: 'm' });
          c.model.forEach((label, index) => P.node('', 304, 114 + index * 58, 140, 46, { label, part: 2 }));
          P.edge([[460, 182], [538, 182], [538, 101], [552, 101]], { tone: 'blue', end: 'a', flow: true, part: 3 });
          P.edge([[538, 182], [538, 263], [552, 263]], { tone: 'blue', end: 'a', flow: true, part: 3 });
          P.edge([[526, 182], [552, 182]], { tone: 'blue', dashed: true, end: 'a', part: 3 });
          P.chip(468, 171, 62, 22, c.rest, { tone: 'blue', part: 3 });
          P.node('use1', 552, 76, 152, 50, { label: p.use[0], part: 3 });
          P.node('use2', 552, 157, 152, 50, { label: p.use[1], sub: c.auto, tone: 'blue', dashed: true, part: 3 });
          P.node('use3', 552, 238, 152, 50, { label: p.use[2], part: 3 });
          P.edge([[628, 288], [628, 346], [200, 346], [200, 298]], { tone: 'ok', end: 'a', flow: true });
          P.note(414, 349.6, c.loop, { tone: 'ok', anchor: 'm', glyph: 'loop', knock: true });
          P.dim(16, 704, 404, c.dim, { tone: 'ok' });
          return;
        }
        P.zone(1, 22, 24, c.parts[0]);
        [[22, 44], [180, 44], [22, 86], [180, 86]].forEach((at, index) => {
          P.node('src' + (index + 1), at[0], at[1], 148, 34, { label: p.src[index], part: 1 });
        });
        P.edge([[96, 120], [96, 144]], { end: 'a', part: 1 });
        P.edge([[254, 120], [254, 144]], { end: 'a', part: 1 });
        P.node('gate', 22, 144, 306, 44, { tone: 'ok', part: 1 });
        c.gate.forEach((label, index) => P.raw('<text class="cv-s is-strong" x="' + (73 + index * 102) + '" y="170" text-anchor="middle" data-fit="96">' + esc(label) + '</text>'));
        P.badge('check', 22, 144, 'ok');
        P.edge([[175, 188], [175, 216]], { tone: 'blue', end: 'a', flow: true });
        P.node('hub', 22, 216, 306, 116, { tone: 'brass', part: 2 });
        P.zone(2, 34, 238, c.parts[1]);
        P.title(316, 243, c.hub, { anchor: 'e' });
        c.modelTall.forEach((label, index) => P.node('', 34 + index * 96, 260, 90, 56, { label, part: 2 }));
        P.edge([[264, 332], [264, 480]], { tone: 'blue', flow: true, part: 3 });
        P.chip(233, 350, 62, 22, c.rest, { tone: 'blue', part: 3 });
        P.zone(3, 22, 386, c.parts[2]);
        P.node('use1', 22, 404, 306, 32, { label: p.use[0], align: 'l', part: 3 });
        P.node('use2', 22, 444, 306, 32, { label: p.use[1], aside: c.auto, tone: 'blue', dashed: true, align: 'l', part: 3 });
        P.node('use3', 22, 484, 306, 32, { label: p.use[2], align: 'l', part: 3 });
        P.edge([[22, 500], [8, 500], [8, 166], [22, 166]], { tone: 'ok', end: 'a', flow: true });
        P.note(22, 542, c.loop, { tone: 'ok', glyph: 'loop' });
        P.note(175, 584, c.dimTall, { tone: 'ok', anchor: 'm' });
      },
    },

    approach: {
      size: CELL_SIZE,
      paint(P, c, v) {
        paintCells(P, c, v, [
          // 1 — sort the existing sources by what they describe
          () => {
            [[18, 60], [30, 84], [20, 108]].forEach((at) => P.raw('<rect class="cv-sq is-dashed" x="' + at[0] + '" y="' + at[1] + '" width="62" height="32" rx="2"/>'));
            P.raw('<path class="cv-edge is-ink" d="M98 100H114M114 61V145M114 61H126M114 89H126M114 117H126M114 145H126"/>');
            c.bins.forEach((label, index) => P.node('', 126, 50 + index * 28, 180, 22, { label, mono: true, align: 'l', tone: index === 3 ? 'blue' : '' }));
          },
          // 2 — objects, fields, relationships
          () => {
            [16, 208].forEach((x) => {
              P.node('', x, 46, 96, 72, { tone: 'brass' });
              P.key(x + 10, 63, c.obj, { tone: 'brass' });
              P.raw('<path class="cv-edge is-brass" d="M' + x + ' 71H' + (x + 96) + '"/>');
              [88, 106].forEach((y) => {
                P.sq(x + 14, y - 3.5, 6, {});
                P.note(x + 24, y, c.field);
              });
            });
            P.edge([[112, 82], [208, 82]], { tone: 'brass' });
            P.dot(112, 82, 3, { tone: 'brass' });
            P.dot(208, 82, 3, { tone: 'brass' });
            P.note(160, 76, c.rel, { anchor: 'm' });
            P.glyph('check', 21, 135.4);
            P.note(33, 139, c.human);
            P.glyph('check', 21, 151.4);
            P.note(33, 155, c.api);
          },
          // 3 — upkeep and validation rules from the start
          () => {
            P.node('', 16, 50, 164, 96, { tone: 'ok' });
            P.key(28, 70, c.rules, { tone: 'ok' });
            P.checks(28, 98, [c.rule1, c.rule2], { step: 26 });
            P.edge([[180, 80], [202, 80]], { tone: 'ok', end: 'a' });
            P.node('', 202, 58, 104, 44, { label: c.kept, tone: 'ok' });
            P.node('', 202, 116, 104, 30, { label: c.archive, mono: true, dashed: true, tone: 'danger' });
            P.badge('x', 306, 116, 'danger');
          },
          // 4 — automation is a downstream step
          () => {
            P.node('', 16, 60, 130, 46, { label: c.first, sub: c.firstSub, tone: 'brass' });
            P.edge([[146, 83], [174, 83]], { tone: 'blue', dashed: true, end: 'a' });
            P.node('', 174, 60, 130, 46, { label: c.then, sub: c.thenSub, tone: 'blue', dashed: true });
            P.note(16, 140, c.down, { tone: 'blue' });
          },
        ]);
      },
    },

    result: {
      size: RESULT_SIZE,
      paint(P, c, v) {
        paintResult(P, c, v, {
          before(Q, x, y, w, h) {
            const at = [[0.1, 0.22], [0.36, 0.78], [0.64, 0.2], [0.9, 0.72]].map((f) => [x + f[0] * w, y + f[1] * h]);
            for (let i = 0; i < 3; i += 1) Q.edge([at[i], at[i + 1]], { tone: 'danger', dashed: true, r: 0 });
            at.forEach((p) => Q.sq(p[0], p[1], 14, { dashed: true }));
            Q.badge('q', x + w / 2, y + h / 2, 'danger');
          },
          after(Q, x, y, w, h) {
            const cx = x + w / 2;
            const cy = y + h / 2;
            [0.08, 0.36, 0.64, 0.92].forEach((f) => Q.edge([[x + 0.08 * w, y + f * h], [cx - 14, cy]], { r: 0 }));
            [0.12, 0.5, 0.88].forEach((f) => Q.edge([[cx + 14, cy], [x + 0.9 * w, y + f * h]], { tone: 'blue', end: 'a', r: 0 }));
            [0.08, 0.36, 0.64, 0.92].forEach((f) => Q.sq(x + 0.08 * w, y + f * h, 10, {}));
            Q.sq(cx, cy, 28, { tone: 'brass' });
            Q.glyph('check', cx, cy);
          },
        });
      },
    },
  };

  // ------------------------------------------------------------------ case 2: network automation

  const ansible = {
    problem: {
      size: { wide: [720, 440], tall: [340, 566] },
      paint(P, c, v) {
        if (v === 'wide') {
          P.zone(1, 24, 44, c.parts[0]);
          P.zone(2, 250, 44, c.parts[1]);
          P.zone(3, 520, 44, c.parts[2]);
          P.frame(222, 74, 64, 150, { dashed: true, tone: 'danger' });
          P.edge([[194, 113], [332, 113]], { tone: 'danger', dashed: true, end: 'a', part: 1 });
          P.edge([[194, 185], [332, 185]], { tone: 'danger', dashed: true, end: 'a', part: 1 });
          P.badge('q', 254, 149, 'danger');
          P.node('q', 24, 90, 170, 46, { label: one(c.q), part: 1 });
          P.node('chg', 24, 162, 170, 46, { label: one(c.chg), part: 1 });
          P.node('dev1', 332, 90, 140, 46, { label: c.dev[0], sub: c.devSub, part: 2 });
          P.node('dev2', 332, 162, 140, 46, { label: c.dev[1], sub: c.devSub, part: 2 });
          P.note(254, 246, c.guard, { tone: 'danger', anchor: 'm' });
          P.note(402, 232, c.unlike, { anchor: 'm' });
          P.arc(472, 149, 62, -58, 58, { tone: 'danger', dashed: true });
          P.arc(472, 149, 122, -40, 40, { tone: 'danger', dashed: true });
          P.arc(472, 149, 182, -27, 27, { tone: 'danger', dashed: true });
          [[562, 106], [574, 149], [562, 192], [622, 96], [632, 132], [632, 168], [622, 204], [680, 120], [680, 178]].forEach((at) => P.sq(at[0], at[1], 12, { tone: 'danger' }));
          P.note(600, 246, c.blast, { tone: 'danger', anchor: 'm' });
          P.dim(24, 472, 306, c.dim, { tone: 'danger' });
          c.find.forEach((label, index) => P.node('', 24 + index * 231, 346, 210, 40, { label, tone: 'danger', dashed: true, align: 'l', glyph: 'x' }));
          return;
        }
        P.zone(1, 12, 24, c.parts[0]);
        P.node('q', 12, 42, 152, 46, { label: c.q, part: 1 });
        P.node('chg', 176, 42, 152, 46, { label: c.chg, part: 1 });
        P.edge([[88, 88], [88, 110]], { tone: 'danger', dashed: true, part: 1 });
        P.edge([[252, 88], [252, 110]], { tone: 'danger', dashed: true, part: 1 });
        P.frame(12, 110, 316, 34, { dashed: true, tone: 'danger' });
        P.note(170, 130.6, one(c.guard), { tone: 'danger', anchor: 'm', glyph: 'q' });
        P.edge([[88, 144], [88, 190]], { tone: 'danger', dashed: true, end: 'a', part: 1 });
        P.edge([[252, 144], [252, 190]], { tone: 'danger', dashed: true, end: 'a', part: 1 });
        P.zone(2, 106, 168, c.parts[1]);
        P.node('dev1', 12, 190, 152, 46, { label: c.dev[0], sub: c.devSub, part: 2 });
        P.node('dev2', 176, 190, 152, 46, { label: c.dev[1], sub: c.devSub, part: 2 });
        P.arc(170, 236, 50, 28, 152, { tone: 'danger', dashed: true });
        P.arc(170, 236, 96, 38, 142, { tone: 'danger', dashed: true });
        P.arc(170, 236, 142, 50, 130, { tone: 'danger', dashed: true });
        [[134, 304], [170, 312], [206, 304], [112, 346], [150, 356], [190, 356], [228, 346], [150, 398], [190, 398]].forEach((at) => P.sq(at[0], at[1], 12, { tone: 'danger' }));
        P.zone(3, 12, 424, c.parts[2]);
        P.note(12, 446, one(c.blast), { tone: 'danger' });
        c.find.forEach((label, index) => P.node('', 12, 462 + index * 34, 316, 28, { label, tone: 'danger', dashed: true, align: 'l', glyph: 'x' }));
      },
    },

    solution: {
      size: { wide: [720, 440], tall: [340, 566] },
      paint(P, c, v, all) {
        const p = all.problem;
        if (v === 'wide') {
          P.zone(1, 20, 34, c.parts[0]);
          P.zone(2, 176, 34, c.parts[1]);
          P.zone(3, 324, 34, c.parts[2]);
          P.zone(4, 516, 34, c.parts[3]);
          P.edge([[148, 111], [176, 111]], { end: 'a', part: 1 });
          P.edge([[148, 231], [176, 231]], { end: 'a', part: 1 });
          P.node('in1', 20, 88, 128, 46, { label: c.in1, sub: c.in1s, tone: 'ok', part: 1 });
          P.node('in2', 20, 208, 128, 46, { label: c.in2, sub: c.in2s, part: 1 });
          P.node('gate', 176, 70, 116, 202, { tone: 'ok', part: 2 });
          P.checks(190, 144, c.checks, { step: 40 });
          P.edge([[292, 111], [324, 111]], { tone: 'blue', end: 'a', flow: true, part: 3 });
          P.edge([[292, 231], [324, 231]], { tone: 'brass', end: 'a', flow: true, part: 3 });
          P.edge([[312, 171], [484, 171]], { dashed: true, part: 3 });
          P.note(404, 174.6, c.border, { anchor: 'm', knock: true });
          P.node('q', 324, 86, 160, 50, { label: c.q, sub: c.qs, tone: 'blue', part: 3 });
          P.node('chg', 324, 206, 160, 50, { label: c.chg, sub: c.chgs, tone: 'brass', part: 3 });
          P.edge([[484, 111], [500, 111], [500, 164], [516, 164]], { tone: 'blue', end: 'a', flow: true, part: 3 });
          P.edge([[484, 231], [500, 231], [500, 178], [516, 178]], { tone: 'brass', end: 'a', flow: true, part: 3 });
          P.frame(516, 70, 184, 202, { solid: true, part: 4 });
          P.node('dev1', 532, 88, 152, 46, { label: p.dev[0], sub: p.devSub, part: 4 });
          P.node('dev2', 532, 208, 152, 46, { label: p.dev[1], sub: p.devSub, part: 4 });
          P.edge([[608, 272], [608, 343], [572, 343]], { tone: 'ok', end: 'a', part: 5 });
          P.edge([[396, 343], [372, 343]], { tone: 'ok', end: 'a', part: 5 });
          P.zone(5, 196, 302, c.parts[4]);
          P.node('', 396, 320, 176, 46, { label: c.r1, tone: 'ok', part: 5 });
          P.node('', 196, 320, 176, 46, { label: c.r2, tone: 'ok', part: 5 });
          P.dim(20, 700, 404, c.dim, { tone: 'brass' });
          return;
        }
        P.zone(1, 12, 24, c.parts[0]);
        P.node('in1', 12, 42, 152, 44, { label: c.in1, sub: c.in1s, tone: 'ok', part: 1 });
        P.node('in2', 176, 42, 152, 44, { label: c.in2, sub: c.in2s, part: 1 });
        P.edge([[88, 86], [88, 108]], { end: 'a', part: 1 });
        P.edge([[252, 86], [252, 108]], { end: 'a', part: 1 });
        P.node('gate', 12, 108, 316, 52, { tone: 'ok', part: 2 });
        P.zone(2, 24, 134, c.parts[1]);
        P.checks(186, 131, c.checksTall, { step: 17 });
        P.edge([[88, 160], [88, 206]], { tone: 'blue', end: 'a', flow: true, part: 3 });
        P.edge([[252, 160], [252, 206]], { tone: 'brass', end: 'a', flow: true, part: 3 });
        P.zone(3, 102, 184, c.parts[2]);
        P.node('q', 12, 206, 146, 50, { label: c.q, sub: c.qs, tone: 'blue', part: 3 });
        P.node('chg', 182, 206, 146, 50, { label: c.chg, sub: c.chgs, tone: 'brass', part: 3 });
        P.edge([[170, 198], [170, 264]], { dashed: true, part: 3 });
        P.note(170, 282, c.border, { anchor: 'm' });
        P.edge([[88, 256], [88, 304]], { tone: 'blue', end: 'a', flow: true, part: 3 });
        P.edge([[252, 256], [252, 304]], { tone: 'brass', end: 'a', flow: true, part: 3 });
        P.frame(12, 304, 316, 92, { solid: true, part: 4 });
        P.zone(4, 24, 324, c.parts[3]);
        P.node('dev1', 24, 342, 140, 42, { label: p.dev[0], sub: p.devSub, part: 4 });
        P.node('dev2', 176, 342, 140, 42, { label: p.dev[1], sub: p.devSub, part: 4 });
        P.edge([[300, 396], [300, 446]], { tone: 'ok', end: 'a', part: 5 });
        P.zone(5, 12, 424, c.parts[4]);
        P.node('', 12, 446, 316, 34, { label: one(c.r1), tone: 'ok', align: 'l', glyph: 'check', part: 5 });
        P.edge([[170, 480], [170, 496]], { tone: 'ok', end: 'a', part: 5 });
        P.node('', 12, 496, 316, 34, { label: one(c.r2), tone: 'ok', align: 'l', glyph: 'check', part: 5 });
        P.note(170, 552, c.dim, { tone: 'brass', anchor: 'm' });
      },
    },

    approach: {
      size: CELL_SIZE,
      paint(P, c, v) {
        paintCells(P, c, v, [
          // 1 — triage by risk and repeatability
          () => {
            P.raw('<rect x="184" y="98" width="116" height="42" rx="2" fill="url(#' + P.hatchId + '-h-ok)"/><rect class="cv-frame-line is-solid is-ok" x="184" y="98" width="116" height="42" rx="2"/>');
            P.raw('<rect class="cv-frame-line is-brass" x="56" y="48" width="244" height="26" rx="2"/>');
            P.edge([[44, 140], [306, 140]], { end: 'a', r: 0 });
            P.edge([[44, 140], [44, 44]], { end: 'a', r: 0 });
            [[86, 122], [124, 104], [152, 128]].forEach((at) => P.dot(at[0], at[1], 4, {}));
            [[204, 120], [234, 110], [262, 126], [284, 112]].forEach((at) => P.dot(at[0], at[1], 4, { tone: 'ok' }));
            [[72, 61], [284, 61]].forEach((at) => P.dot(at[0], at[1], 4, { tone: 'brass' }));
            P.note(178, 64.6, c.review, { tone: 'brass', anchor: 'm' });
            P.note(300, 92, c.suit, { tone: 'ok', anchor: 'e' });
            P.note(306, 156, c.axisX, { anchor: 'e' });
            P.note(52, 92, c.axisY);
          },
          // 2 — keep playbooks and interface calls small
          () => {
            P.node('', 16, 52, 92, 86, { label: c.big, dashed: true, tone: 'danger' });
            P.badge('x', 108, 52, 'danger');
            P.edge([[108, 95], [130, 95]], { end: 'a' });
            c.small.forEach((label, index) => {
              const x = 132 + index * 60;
              P.node('', x, 62, 54, 34, { tone: 'brass' });
              P.glyph('check', x + 27, 79);
              P.note(x + 27, 116, label, { anchor: 'm' });
            });
            P.raw('<path class="cv-edge is-ink" d="M132 126v6H306v-6"/>');
            P.note(219, 150, c.smallNote, { tone: 'brass', anchor: 'm' });
          },
          // 3 — validation and readability are part of the build
          () => {
            P.node('', 16, 50, 140, 100, {});
            [[64, 0], [90, 1], [56, 0], [80, 1]].forEach((row, index) => {
              const y = 70 + index * 20;
              P.raw('<path class="cv-edge is-ink is-bold" d="M30 ' + y + 'h' + row[0] + '"/>');
              if (row[1]) P.glyph('check', 138, y);
            });
            P.key(176, 62, c.part, { tone: 'ok' });
            P.edge([[156, 90], [172, 90]], { tone: 'ok', r: 0 });
            P.note(178, 93.6, c.val, { tone: 'ok', glyph: 'check' });
            P.edge([[156, 110], [172, 110]], { tone: 'ok', r: 0 });
            P.note(178, 113.6, c.read, { tone: 'ok', glyph: 'check' });
            P.note(178, 144, c.late, { tone: 'danger', glyph: 'x' });
          },
          // 4 — check against operational reality
          () => {
            P.node('', 16, 74, 92, 44, { label: c.flow });
            P.edge([[108, 96], [142, 96], [142, 66], [170, 66]], { tone: 'ok', end: 'a' });
            P.edge([[142, 96], [142, 126], [170, 126]], { tone: 'brass', end: 'a' });
            P.node('', 170, 44, 134, 44, { label: c.std, sub: c.stdSub, tone: 'ok' });
            P.node('', 170, 104, 134, 44, { label: c.rev, sub: c.revSub, tone: 'brass' });
          },
        ]);
      },
    },

    result: {
      size: RESULT_SIZE,
      paint(P, c, v) {
        paintResult(P, c, v, {
          before(Q, x, y, w, h) {
            const pts = [[0.06, 0.5], [0.2, 0.12], [0.34, 0.88], [0.5, 0.16], [0.66, 0.84], [0.8, 0.5], [0.9, 0.5]].map((f) => [x + f[0] * w, y + f[1] * h]);
            Q.edge(pts, { tone: 'danger', dashed: true, end: 'a', r: 6 });
            Q.dot(pts[0][0], pts[0][1], 4, {});
            Q.sq(x + 0.95 * w, y + 0.5 * h, 14, {});
          },
          after(Q, x, y, w, h) {
            const cy = y + h / 2;
            Q.edge([[x + 0.06 * w, cy], [x + 0.9 * w, cy]], { tone: 'brass', end: 'a', r: 0 });
            Q.dot(x + 0.06 * w, cy, 4, {});
            Q.raw('<rect class="cv-sq is-ok" x="' + r1(x + 0.2 * w - 5) + '" y="' + r1(y + 0.1 * h) + '" width="10" height="' + r1(0.8 * h) + '" rx="2"/>');
            [0.4, 0.56, 0.72].forEach((f) => {
              Q.sq(x + f * w, cy, 16, { tone: 'brass' });
              Q.glyph('check', x + f * w, cy);
            });
            Q.sq(x + 0.95 * w, cy, 14, {});
          },
        });
      },
    },
  };

  // ------------------------------------------------------------------ case 3: virtual network lab

  // Abstract lab topology: seven anonymous building blocks, no names, no addresses.
  function topology(P, cx, cy, sx, sy) {
    const at = [[-0.5, -1], [0.5, -1], [-1, 0], [0, 0], [1, 0], [-0.5, 1], [0.5, 1]].map((f) => [cx + f[0] * sx, cy + f[1] * sy]);
    [[0, 1], [0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [3, 6], [4, 6]].forEach((pair) => P.edge([at[pair[0]], at[pair[1]]], { tone: 'brass', r: 0 }));
    at.forEach((p, index) => {
      if (index < 2) P.sq(p[0], p[1], 20, { tone: 'brass' });
      else if (index < 5) P.sq(p[0], p[1], 16, {});
      else P.dot(p[0], p[1], 7, { hollow: true });
    });
  }

  const lab = {
    problem: {
      size: { wide: [720, 440], tall: [340, 600] },
      paint(P, c, v) {
        if (v === 'wide') {
          P.zone(1, 24, 44, c.parts[0]);
          P.zone(2, 238, 44, c.parts[1]);
          P.zone(3, 480, 44, c.parts[2]);
          P.frame(238, 72, 200, 242, { dashed: true, part: 2 });
          P.frame(480, 72, 216, 242, { tone: 'danger', hatch: true, solid: true, part: 3 });
          [106, 168, 230].forEach((y, index) => {
            P.edge([[196, y], [480, y]], { tone: 'danger', dashed: true, end: 'a', part: 2 });
            P.badge('q', 338, y, 'danger');
            P.node('as' + (index + 1), 24, y - 22, 172, 44, { label: c.as[index], part: 1 });
            P.node('', 496, y - 20, 184, 40, { label: c.vis[index], tone: 'danger', part: 3 });
          });
          P.node('know', 24, 270, 172, 44, { label: c.know, dashed: true, part: 1 });
          P.note(588, 290, c.only, { tone: 'danger', anchor: 'm', knock: true });
          P.dim(24, 696, 376, c.dim, { tone: 'danger' });
          return;
        }
        P.zone(1, 12, 24, c.parts[0]);
        P.node('as1', 12, 42, 152, 44, { label: c.as[0], part: 1 });
        P.node('as2', 176, 42, 152, 44, { label: c.as[1], part: 1 });
        P.node('as3', 12, 94, 152, 44, { label: c.as3b, part: 1 });
        P.node('know', 176, 94, 152, 44, { label: c.know, dashed: true, part: 1 });
        P.raw('<path class="cv-edge is-danger is-dashed" d="M12 150H328"/>');
        P.frame(12, 194, 316, 76, { dashed: true, part: 2 });
        P.edge([[284, 150], [284, 320]], { tone: 'danger', dashed: true, end: 'a', part: 2 });
        P.badge('q', 284, 232, 'danger');
        P.zone(2, 12, 174, c.parts[1]);
        P.zone(3, 12, 300, c.parts[2]);
        P.frame(12, 320, 316, 214, { tone: 'danger', hatch: true, solid: true, part: 3 });
        c.vis.forEach((label, index) => P.node('', 24, 336 + index * 52, 292, 40, { label, tone: 'danger', align: 'l', part: 3 }));
        P.note(170, 514, c.only, { tone: 'danger', anchor: 'm', knock: true });
        P.note(170, 572, c.dim, { tone: 'danger', anchor: 'm' });
      },
    },

    solution: {
      size: { wide: [720, 440], tall: [340, 600] },
      paint(P, c, v, all) {
        const p = all.problem;
        if (v === 'wide') {
          P.zone(1, 20, 34, c.parts[0]);
          P.zone(2, 212, 34, c.parts[1]);
          P.zone(3, 524, 34, c.parts[2]);
          [[p.as[0], 'as1'], [p.as[1], 'as2'], [p.as3b, 'as3'], [c.cfg, 'cfg']].forEach((item, index) => {
            const y = 60 + index * 50;
            P.edge([[186, y + 22], [212, y + 22]], { tone: 'blue', end: 'a', flow: true, part: 1 });
            P.node(item[1], 20, y, 166, 44, { label: item[0], part: 1 });
          });
          P.node('lab', 212, 58, 278, 198, { tone: 'brass', part: 2 });
          P.title(228, 84, c.lab);
          topology(P, 351, 156, 80, 44);
          P.key(228, 244, c.topo, { tone: 'brass' });
          [0, 1, 2, 3].forEach((index) => {
            const y = 60 + index * 50;
            P.edge([[490, 157], [507, 157], [507, y + 22], [524, y + 22]], { tone: 'ok', end: 'a', part: 3 });
            P.node(index === 2 ? 'know' : '', 524, y, 176, 44, { label: c.out[index], tone: 'ok', align: 'l', glyph: 'check', part: 3 });
          });
          P.zone(4, 20, 292, c.parts[3]);
          P.raw('<path class="cv-boundary" data-part="4" d="M' + r1(20 + 25 + c.parts[3].length * KEY_W + 12) + ' 292H700"/>');
          P.frame(20, 314, 680, 92, { hatch: true, solid: true, part: 4 });
          P.key(36, 342, c.real, { knock: true });
          P.note(36, 380, c.outside, { knock: true });
          c.keep.forEach((label, index) => {
            const x = 252 + index * 150;
            P.edge([[x + 64, 348], [x + 64, 300]], { tone: 'danger', dashed: true, part: 4 });
            P.badge('x', x + 64, 292, 'danger');
            P.chip(x, 348, 128, 26, label, { tone: 'danger', dashed: true, part: 4 });
          });
          return;
        }
        P.zone(1, 12, 24, c.parts[0]);
        P.node('as1', 12, 42, 152, 40, { label: p.as[0], part: 1 });
        P.node('as2', 176, 42, 152, 40, { label: p.as[1], part: 1 });
        P.node('as3', 12, 90, 152, 40, { label: p.as3b, part: 1 });
        P.node('cfg', 176, 90, 152, 40, { label: c.cfg, part: 1 });
        P.edge([[88, 130], [88, 154]], { tone: 'blue', end: 'a', flow: true, part: 1 });
        P.edge([[252, 130], [252, 154]], { tone: 'blue', end: 'a', flow: true, part: 1 });
        P.node('lab', 12, 154, 316, 164, { tone: 'brass', part: 2 });
        P.zone(2, 24, 176, c.parts[1]);
        P.title(316, 181, c.lab, { anchor: 'e' });
        topology(P, 170, 242, 76, 38);
        P.key(24, 308, c.topo, { tone: 'brass' });
        P.edge([[284, 318], [284, 362]], { tone: 'ok', end: 'a', part: 3 });
        P.zone(3, 12, 344, c.parts[2]);
        [[12, 362], [176, 362], [12, 412], [176, 412]].forEach((at, index) => {
          P.node(index === 2 ? 'know' : '', at[0], at[1], 152, 42, { label: c.out[index], tone: 'ok', part: 3 });
        });
        P.zone(4, 12, 480, c.parts[3]);
        P.raw('<path class="cv-boundary" data-part="4" d="M' + r1(12 + 25 + c.parts[3].length * KEY_W + 12) + ' 480H328"/>');
        P.frame(12, 500, 316, 92, { hatch: true, solid: true, part: 4 });
        P.key(26, 520, c.real, { knock: true });
        P.note(314, 520, c.outside, { anchor: 'e', knock: true });
        P.chips(24, 530, 292, c.keep, { tone: 'danger', dashed: true, part: 4 });
      },
    },

    approach: {
      size: CELL_SIZE,
      paint(P, c, v) {
        paintCells(P, c, v, [
          // 1 — choose scenarios by their practical value
          () => {
            c.q.forEach((label, index) => {
              const y = 48 + index * 36;
              P.edge([[166, y + 13], [196, 97]], { r: 0 });
              P.node('', 14, y, 152, 26, { label, mono: true, align: 'l' });
            });
            P.edge([[196, 97], [218, 97]], { tone: 'brass', end: 'a' });
            P.node('', 218, 75, 88, 44, { label: c.scen, sub: c.scenSub, tone: 'brass' });
          },
          // 2 — combine virtual building blocks so behaviour and dependencies stay traceable
          () => {
            const at = [[44, 70], [116, 70], [80, 124], [152, 124]];
            [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]].forEach((pair) => P.edge([at[pair[0]], at[pair[1]]], { tone: 'brass', r: 0 }));
            at.forEach((p) => P.sq(p[0], p[1], 20, { tone: 'brass' }));
            P.edge([[128, 66], [192, 66]], { dashed: true, r: 0 });
            P.note(198, 69.6, c.beh);
            P.edge([[118, 124], [142, 124]], { tone: 'ok', r: 0, bold: true });
            P.edge([[166, 124], [192, 124]], { dashed: true, r: 0 });
            P.note(198, 127.6, c.dep);
          },
          // 3 — documentation, test steps and automation ideas belong together
          () => {
            P.edge([[130, 80], [92, 112]], { tone: 'ok', r: 0 });
            P.edge([[190, 80], [228, 112]], { tone: 'ok', r: 0 });
            P.edge([[140, 128], [180, 128]], { tone: 'ok', r: 0 });
            P.node('', 98, 48, 124, 32, { label: c.tri[0] });
            P.node('', 16, 112, 124, 32, { label: c.tri[1] });
            P.node('', 180, 112, 124, 32, { label: c.tri[2] });
            P.note(160, 102, c.together, { tone: 'ok', anchor: 'm' });
          },
          // 4 — abstract production likeness: enough realism, no sensitive detail
          () => {
            P.frame(16, 48, 96, 90, { hatch: true, solid: true });
            lines(c.real).forEach((line, index) => P.key(26, 68 + index * 13, line, { knock: true }));
            P.frame(224, 48, 80, 90, { tone: 'brass', solid: true });
            P.key(234, 68, c.labk, { tone: 'brass' });
            P.raw('<path class="cv-boundary" d="M168 44V142"/>');
            P.edge([[112, 82], [224, 82]], { tone: 'ok', end: 'a', r: 0 });
            P.badge('check', 168, 82, 'ok');
            P.note(168, 68, c.realism, { tone: 'ok', anchor: 'm', knock: true });
            P.edge([[112, 116], [160, 116]], { tone: 'danger', dashed: true, r: 0 });
            P.badge('x', 168, 116, 'danger');
            P.note(168, 156, c.sens, { tone: 'danger', anchor: 'm' });
          },
        ]);
      },
    },

    result: {
      size: RESULT_SIZE,
      paint(P, c, v) {
        paintResult(P, c, v, {
          before(Q, x, y, w, h) {
            Q.raw('<rect x="' + r1(x + 0.68 * w) + '" y="' + r1(y) + '" width="' + r1(0.32 * w) + '" height="' + r1(h) + '" rx="2" fill="url(#' + Q.hatchId + '-h-danger)"/><rect class="cv-frame-line is-solid is-danger" x="' + r1(x + 0.68 * w) + '" y="' + r1(y) + '" width="' + r1(0.32 * w) + '" height="' + r1(h) + '" rx="2"/>');
            [0.18, 0.5, 0.82].forEach((f) => {
              Q.edge([[x + 0.05 * w, y + f * h], [x + 0.68 * w, y + f * h]], { tone: 'danger', dashed: true, end: 'a', r: 0 });
              Q.dot(x + 0.05 * w, y + f * h, 4, {});
            });
          },
          after(Q, x, y, w, h) {
            const cy = y + h / 2;
            Q.raw('<rect x="' + r1(x + 0.82 * w) + '" y="' + r1(y) + '" width="' + r1(0.18 * w) + '" height="' + r1(h) + '" rx="2" fill="url(#' + Q.hatchId + '-h-ink)"/><rect class="cv-frame-line is-solid" x="' + r1(x + 0.82 * w) + '" y="' + r1(y) + '" width="' + r1(0.18 * w) + '" height="' + r1(h) + '" rx="2"/>');
            Q.raw('<path class="cv-boundary" d="M' + r1(x + 0.73 * w) + ' ' + r1(y - 4) + 'V' + r1(y + h + 4) + '"/>');
            [0.18, 0.5, 0.82].forEach((f) => {
              Q.edge([[x + 0.05 * w, y + f * h], [x + 0.3 * w, y + f * h]], { tone: 'blue', end: 'a', r: 0 });
              Q.dot(x + 0.05 * w, y + f * h, 4, {});
            });
            Q.raw('<rect class="cv-sq is-brass" x="' + r1(x + 0.3 * w) + '" y="' + r1(y) + '" width="' + r1(0.34 * w) + '" height="' + r1(h) + '" rx="2"/>');
            const at = [[0.47, 0.26], [0.38, 0.72], [0.56, 0.72]].map((f) => [x + f[0] * w, y + f[1] * h]);
            [[0, 1], [0, 2], [1, 2]].forEach((pair) => Q.edge([at[pair[0]], at[pair[1]]], { tone: 'brass', r: 0 }));
            at.forEach((p) => Q.dot(p[0], p[1], 4, { tone: 'brass' }));
            Q.glyph('check', x + 0.47 * w, cy + 2);
          },
        });
      },
    },
  };

  // ------------------------------------------------------------------ copy (short forms of data.js)

  const COPY = {
    'network-source-of-truth-idoit': {
      de: {
        problem: {
          title: 'Verteilte Netzwerkdaten ohne zentrale Sicht',
          desc: 'Schema des Problems: Systeme, Exporte, Listen und Betriebsnotizen liegen verteilt und in uneinheitlicher Datenqualität vor. Eine zentrale Sicht auf Geräte, Beziehungen, Verantwortlichkeiten und Metadaten fehlt. Dokumentation, Automatisierung und Betrieb haben deshalb keine belastbare Grundlage.',
          parts: ['Verteilte Quellen', 'Zentrale Sicht fehlt', 'Betroffene Nutzung'],
          src: ['Systeme', 'Exporte', 'Listen', 'Betriebsnotizen'],
          src4b: 'Betriebs-|notizen',
          drift: 'uneinheitliche Datenqualität',
          fields: ['Geräte', 'Beziehungen', 'Verantwortlichkeiten', 'Metadaten'],
          noview: 'keine nachvollziehbare Sicht',
          use: ['Dokumentation', 'Automatisierung', 'Betrieb'],
          nobase: 'ohne belastbare Grundlage',
          dim: 'kein durchgängiger Weg von der Quelle zur Nutzung',
        },
        solution: {
          title: 'i-doit als Network Source of Truth',
          desc: 'Schema der Lösung: Die Quellen laufen über Pflegeprozess, Validierung und Datenverantwortung in i-doit als Network Source of Truth mit Objekten, Beziehungen, Feldern und Metadaten. Über die REST-Schnittstelle nutzen Dokumentation und Betrieb die Daten; Automatisierung mit Ansible ist als nachgelagerter Schritt vorbereitet. Die Pflege bleibt im Betrieb verankert.',
          parts: ['Pflege und Validierung', 'Datenmodell', 'Nutzung über REST'],
          gate: ['Pflegeprozess', 'Validierung', 'Verantwortung'],
          hub: 'i-doit · NSoT',
          model: ['Objekte', 'Beziehungen', 'Felder · Metadaten'],
          modelTall: ['Objekte', 'Bezie-|hungen', 'Felder ·|Metadaten'],
          rest: 'REST API',
          auto: 'Ansible · nachgelagert',
          loop: 'Pflege bleibt im Betrieb',
          dim: 'ein nachvollziehbarer Weg von der Quelle zur Nutzung',
          dimTall: 'ein nachvollziehbarer Weg zur Nutzung',
        },
        approach: {
          title: 'Vom Datenbestand zum pflegbaren Modell',
          desc: 'Vorgehen in vier Schritten: erstens bestehende Quellen fachlich sortieren in Gerät, Beziehung, Betriebsnotiz und automatisierungsrelevantes Attribut; zweitens Objekte, Felder und Beziehungen modellieren, lesbar für Menschen und nutzbar für Schnittstellen; drittens Pflege- und Validierungsregeln von Anfang an mitdenken, damit keine bloße Ablage entsteht; viertens Automatisierung bewusst als nachgelagerten Schritt behandeln.',
          parts: ['Quellen fachlich sortieren', 'Objekte und Beziehungen modellieren', 'Pflege und Validierung mitdenken', 'Automatisierung nachgelagert'],
          bins: ['Gerät', 'Beziehung', 'Betriebsnotiz', 'Automatisierungsattribut'],
          obj: 'Objekt',
          field: 'Feld',
          rel: 'Beziehung',
          human: 'für Menschen lesbar',
          api: 'für Schnittstellen nutzbar',
          rules: 'Von Anfang an',
          rule1: 'Pflegeregeln',
          rule2: 'Validierungsregeln',
          kept: 'gepflegte|Quelle',
          archive: 'bloße Ablage',
          first: 'Daten verstehen',
          firstSub: 'zuerst',
          then: 'Abläufe aufbauen',
          thenSub: 'danach',
          down: 'Automatisierung bleibt nachgelagert',
        },
        result: {
          title: 'Vorher und nachher: eine belastbarere Datenbasis',
          desc: 'Ergebnis im Vorher-nachher-Vergleich: Aus keiner zentralen Sicht wird eine belastbarere Datenbasis, aus unklarer Verantwortung klarere fachliche Verantwortung, aus schwer prüfbaren Annahmen besser prüfbare Annahmen. Darunter die drei Lessons Learned als Prinzipien.',
          parts: ['Erst das Datenmodell, dann das Tool', 'Automatisierung ersetzt keine Ownership', 'Pflege muss in den Betrieb passen'],
          before: 'Vorher',
          after: 'Nachher',
          lessons: 'Lessons Learned',
          rows: [
            ['Keine zentrale Sicht', 'Belastbarere Datenbasis'],
            ['Verantwortung unklar', 'Verantwortung klarer'],
            ['Annahmen schwer prüfbar', 'Annahmen besser prüfbar'],
          ],
          principles: ['Erst das Datenmodell,|dann das Tool', 'Automatisierung ersetzt|keine Ownership', 'Pflege muss in den|Betrieb passen'],
        },
      },
      en: {
        problem: {
          title: 'Scattered network data without a central view',
          desc: 'Problem schematic: systems, exports, lists and operational notes are scattered and of inconsistent data quality. A central view of devices, relationships, responsibilities and metadata is missing, so documentation, automation and operations lack a reliable foundation.',
          parts: ['Scattered sources', 'No central view', 'Affected use'],
          src: ['Systems', 'Exports', 'Lists', 'Operational notes'],
          src4b: 'Operational|notes',
          drift: 'inconsistent data quality',
          fields: ['Devices', 'Relationships', 'Responsibilities', 'Metadata'],
          noview: 'no traceable view',
          use: ['Documentation', 'Automation', 'Operations'],
          nobase: 'no reliable foundation',
          dim: 'no continuous path from source to use',
        },
        solution: {
          title: 'i-doit as the Network Source of Truth',
          desc: 'Solution schematic: the sources pass through a maintenance process, validation and data ownership into i-doit as the Network Source of Truth with objects, relationships, fields and metadata. Documentation and operations use the data through the REST interface; automation with Ansible is prepared as a downstream step. Maintenance stays anchored in operations.',
          parts: ['Upkeep and validation', 'Data model', 'Use via REST'],
          gate: ['Maintenance', 'Validation', 'Ownership'],
          hub: 'i-doit · NSoT',
          model: ['Objects', 'Relationships', 'Fields · metadata'],
          modelTall: ['Objects', 'Relation-|ships', 'Fields ·|metadata'],
          rest: 'REST API',
          auto: 'Ansible · downstream',
          loop: 'upkeep stays in operations',
          dim: 'one traceable path from source to use',
          dimTall: 'one traceable path to use',
        },
        approach: {
          title: 'From existing data to a maintainable model',
          desc: 'Approach in four steps: first, sort existing sources by meaning into device, relationship, operational note and automation-relevant attribute; second, model objects, fields and relationships so they stay readable for people and usable for interfaces; third, consider maintenance and validation rules from the start so the model does not become a static archive; fourth, deliberately treat automation as a downstream step.',
          parts: ['Sort the sources by meaning', 'Model objects and relationships', 'Plan upkeep and validation early', 'Automation comes downstream'],
          bins: ['Device', 'Relationship', 'Operational note', 'Automation attribute'],
          obj: 'Object',
          field: 'Field',
          rel: 'Relationship',
          human: 'readable for people',
          api: 'usable for interfaces',
          rules: 'From the start',
          rule1: 'Maintenance rules',
          rule2: 'Validation rules',
          kept: 'maintained|source',
          archive: 'static archive',
          first: 'Understand data',
          firstSub: 'first',
          then: 'Build workflows',
          thenSub: 'afterwards',
          down: 'automation stays a downstream step',
        },
        result: {
          title: 'Before and after: a more reliable data foundation',
          desc: 'Result as a before-and-after comparison: no central view becomes a more reliable data foundation, unclear ownership becomes clearer ownership, and assumptions that were hard to validate become easier to validate. Below, the three lessons learned as principles.',
          parts: ['First the data model, then the tool', 'Automation does not replace ownership', 'Upkeep has to fit operations'],
          before: 'Before',
          after: 'After',
          lessons: 'Lessons learned',
          rows: [
            ['No central view', 'More reliable data foundation'],
            ['Ownership unclear', 'Ownership clearer'],
            ['Assumptions hard to validate', 'Assumptions easier to validate'],
          ],
          principles: ['First the data model,|then the tool', 'Automation does not|replace ownership', 'Upkeep has to fit|operations'],
        },
      },
    },

    'network-automation-ansible': {
      de: {
        problem: {
          title: 'Manuelle Änderungen: fehleranfällig und schwer vergleichbar',
          desc: 'Schema des Problems: Wiederkehrende Abfragen und manuelle Änderungen gehen von Hand an Netzwerkgeräte von Aruba und HPE/H3C. Die Geräte verhalten sich anders als Server und brauchen vorsichtigere Guardrails. Eine Änderung kann viele abhängige Systeme treffen. Der manuelle Weg ist fehleranfällig, schwer vergleichbar und nur begrenzt nachvollziehbar.',
          parts: ['Manuelle Ausführung', 'Netzwerkgeräte', 'Abhängige Systeme'],
          q: 'Wiederkehrende|Abfrage',
          chg: 'Manuelle|Änderung',
          guard: 'vorsichtigere|Guardrails nötig',
          dev: ['Aruba', 'HPE/H3C'],
          devSub: 'Netzwerkgerät',
          unlike: 'verhalten sich|anders als Server',
          blast: 'eine Änderung kann|viele Systeme treffen',
          dim: 'manueller Weg',
          find: ['fehleranfällig', 'schwer vergleichbar', 'begrenzt nachvollziehbar'],
        },
        solution: {
          title: 'Geprüfte Eingaben, getrennte Bahnen, kleine Schritte',
          desc: 'Schema der Lösung: Validierte Inventardaten sowie Playbooks aus Git und YAML durchlaufen eine Vorabprüfung von Eingaben und erwarteten Zuständen. Danach sind Abfrage (Informationserhebung) und Änderung (kleine Playbooks) klar getrennt. Beide Bahnen berücksichtigen die Herstellerunterschiede von Aruba und HPE/H3C. Ergebnisse werden dokumentiert und bleiben im Betrieb nachvollziehbar.',
          parts: ['Eingaben', 'Vorabprüfung', 'Getrennte Bahnen', 'Hersteller im Design', 'Nachvollziehbare Changes'],
          in1: 'Inventardaten',
          in1s: 'validiert',
          in2: 'Git · YAML',
          in2s: 'Playbooks',
          checks: ['Eingaben', 'erwartete|Zustände'],
          checksTall: ['Eingaben', 'erwartete Zustände'],
          q: 'Abfrage',
          qs: 'Informationserhebung',
          chg: 'Änderung',
          chgs: 'kleine Playbooks',
          border: 'klare Grenze',
          r1: 'Ergebnisse|dokumentiert',
          r2: 'Im Betrieb|nachvollziehbar',
          dim: 'Ansible · REST · kleine, lesbare Schritte',
        },
        approach: {
          title: 'Sortieren, zerlegen, absichern, abgleichen',
          desc: 'Vorgehen in vier Schritten: erstens wiederkehrende Aufgaben nach Risiko und Wiederholbarkeit sortieren, damit zuerst die geeigneten Abläufe automatisiert werden; zweitens Playbooks und Schnittstellenaufrufe klein halten, damit Eingaben, erwartete Zustände und Ergebnisse prüfbar bleiben; drittens Validierung und Lesbarkeit als Teil der Umsetzung behandeln, nicht als nachträgliche Dokumentation; viertens mit der Betriebsrealität abgleichen, was sich sicher standardisieren lässt und was weiter bewusste Prüfung braucht.',
          parts: ['Risiko und Wiederholbarkeit sortieren', 'Playbooks klein halten', 'Validierung als Teil der Umsetzung', 'Mit dem Betrieb abgleichen'],
          axisX: 'Wiederholbarkeit',
          axisY: 'Risiko',
          suit: 'geeignet · zuerst',
          review: 'bewusste Prüfung bleibt',
          big: 'großer|Alleskönner',
          small: ['Eingabe', 'Zustand', 'Ergebnis'],
          smallNote: 'klein und prüfbar',
          part: 'Teil der Umsetzung',
          val: 'Validierung',
          read: 'Lesbarkeit',
          late: 'nicht nachträglich',
          flow: 'Ablauf',
          std: 'Standardisieren',
          stdSub: 'sicher möglich',
          rev: 'Bewusst prüfen',
          revSub: 'bleibt nötig',
        },
        result: {
          title: 'Vorher und nachher: kleinere, prüfbare Schritte',
          desc: 'Ergebnis im Vorher-nachher-Vergleich: Aus manueller Wiederholung werden stärker standardisierte Abläufe, aus schwer vergleichbaren Änderungen kleine, prüfbare Schritte, aus begrenzter Nachvollziehbarkeit dokumentierte, prüfbare Änderungen. Darunter die drei Lessons Learned als Prinzipien.',
          parts: ['Validierung an Eingaben und erwarteten Zuständen', 'Vendor-Eigenheiten früh ins Design', 'Kleine, klar benannte Playbooks'],
          before: 'Vorher',
          after: 'Nachher',
          lessons: 'Lessons Learned',
          rows: [
            ['Manuelle Wiederholung', 'Stärker standardisiert'],
            ['Schwer vergleichbar', 'Kleine, prüfbare Schritte'],
            ['Begrenzt nachvollziehbar', 'Dokumentiert und prüfbar'],
          ],
          principles: ['Validierung an Eingaben|und erwarteten Zuständen', 'Vendor-Eigenheiten|früh ins Design', 'Kleine, klar benannte|Playbooks'],
        },
      },
      en: {
        problem: {
          title: 'Manual changes: error-prone and hard to compare',
          desc: 'Problem schematic: recurring queries and manual changes reach Aruba and HPE/H3C network devices by hand. The devices behave differently from servers and need more cautious guardrails. One change can affect many dependent systems. The manual path is error-prone, hard to compare and only partly traceable.',
          parts: ['Manual execution', 'Network devices', 'Dependent systems'],
          q: 'Recurring|query',
          chg: 'Manual|change',
          guard: 'more cautious|guardrails needed',
          dev: ['Aruba', 'HPE/H3C'],
          devSub: 'network device',
          unlike: 'behave differently|from servers',
          blast: 'one change can affect|many systems',
          dim: 'manual path',
          find: ['error-prone', 'hard to compare', 'only partly traceable'],
        },
        solution: {
          title: 'Checked inputs, separate lanes, small steps',
          desc: 'Solution schematic: validated inventory data and playbooks from Git and YAML pass a pre-check of inputs and expected states. After that, querying (information gathering) and change (small playbooks) are clearly separated. Both lanes account for the vendor differences of Aruba and HPE/H3C. Outcomes are documented and remain traceable in operations.',
          parts: ['Inputs', 'Pre-check', 'Separate lanes', 'Vendors in the design', 'Traceable changes'],
          in1: 'Inventory data',
          in1s: 'validated',
          in2: 'Git · YAML',
          in2s: 'playbooks',
          checks: ['inputs', 'expected|states'],
          checksTall: ['inputs', 'expected states'],
          q: 'Query',
          qs: 'information gathering',
          chg: 'Change',
          chgs: 'small playbooks',
          border: 'clear boundary',
          r1: 'Outcomes|documented',
          r2: 'Traceable|in operations',
          dim: 'Ansible · REST · small, readable steps',
        },
        approach: {
          title: 'Sort, split, safeguard, reconcile',
          desc: 'Approach in four steps: first, sort recurring tasks by risk and repeatability so the suitable workflows are automated first; second, keep playbooks and interface calls small so inputs, expected states and outcomes stay verifiable; third, treat validation and readability as part of the implementation, not as after-the-fact documentation; fourth, check against operational reality what can be standardized safely and what still needs deliberate review.',
          parts: ['Sort by risk and repeatability', 'Keep playbooks small', 'Validation is part of the build', 'Check against operations'],
          axisX: 'repeatability',
          axisY: 'risk',
          suit: 'suitable · first',
          review: 'deliberate review stays',
          big: 'one large|all-rounder',
          small: ['input', 'state', 'outcome'],
          smallNote: 'small and verifiable',
          part: 'Part of the build',
          val: 'validation',
          read: 'readability',
          late: 'not after the fact',
          flow: 'Workflow',
          std: 'Standardize',
          stdSub: 'safely possible',
          rev: 'Deliberate review',
          revSub: 'still needed',
        },
        result: {
          title: 'Before and after: smaller, verifiable steps',
          desc: 'Result as a before-and-after comparison: manual repetition becomes more standardized workflows, hard-to-compare changes become small, verifiable steps, and limited traceability becomes documented, verifiable changes. Below, the three lessons learned as principles.',
          parts: ['Validate inputs and expected states', 'Vendor behavior early in the design', 'Small, clearly named playbooks'],
          before: 'Before',
          after: 'After',
          lessons: 'Lessons learned',
          rows: [
            ['Manual repetition', 'More standardized'],
            ['Hard to compare', 'Small, verifiable steps'],
            ['Only partly traceable', 'Documented and verifiable'],
          ],
          principles: ['Validate inputs and|expected states', 'Vendor behavior early|in the design', 'Small, clearly named|playbooks'],
        },
      },
    },

    'virtual-network-lab': {
      de: {
        problem: {
          title: 'Annahmen werden erst produktionsnah sichtbar',
          desc: 'Schema des Problems: Designannahmen, Automatisierungsideen, Dokumentationsannahmen und implizites Betriebswissen treffen ohne kontrollierten Testraum auf eine produktionsnahe Umgebung. Verhalten, Abhängigkeiten und Automatisierungsannahmen werden erst dort sichtbar; Entscheidungen lassen sich so schwer risikobewusst vorbereiten.',
          parts: ['Ungeprüfte Annahmen', 'Kein kontrollierter Testraum', 'Produktionsnahe Umgebung'],
          as: ['Designannahme', 'Automatisierungsidee', 'Dokumentationsannahme'],
          as3b: 'Dokumentations-|annahme',
          know: 'Implizites|Betriebswissen',
          vis: ['Verhalten', 'Abhängigkeiten', 'Automatisierungsannahmen'],
          only: 'erst hier sichtbar',
          dim: 'schwer risikobewusst vorzubereiten',
        },
        solution: {
          title: 'Ein kontrolliertes Lab mit klarer Abstraktionsgrenze',
          desc: 'Schema der Lösung: Designannahmen, Automatisierungsideen, Dokumentationsannahmen und Konfiguration fließen in ein virtuelles Lab auf Basis von EVE-NG und GNS3 mit abstrahierter Topologie. Daraus entstehen testbare Annahmen, wiederholbare Experimente, explizites Betriebswissen und besser vorbereitete Änderungen. Eine Abstraktionsgrenze trennt das Lab von der realen Umgebung: Netzpläne, Gerätenamen und Gerätezustände bleiben außerhalb.',
          parts: ['Annahmen und Ideen', 'Virtuelles Lab', 'Brauchbare Erkenntnisse', 'Abstraktionsgrenze'],
          cfg: 'Konfiguration',
          lab: 'EVE-NG · GNS3',
          topo: 'Abstrahierte Topologie',
          out: ['Testbare|Annahmen', 'Wiederholbare|Experimente', 'Explizites|Betriebswissen', 'Vorbereitete|Änderungen'],
          real: 'Reale Umgebung',
          outside: 'bleibt außerhalb des Labs',
          keep: ['Netzpläne', 'Gerätenamen', 'Gerätezustände'],
        },
        approach: {
          title: 'Vom Nutzen zum abstrahierten Szenario',
          desc: 'Vorgehen in vier Schritten: erstens Szenarien nach fachlichem Nutzen auswählen, ausgehend von Betriebsfrage, Designannahme oder Automatisierungsidee; zweitens virtuelle Netzwerkbausteine so kombinieren, dass Verhalten und Abhängigkeiten nachvollziehbar bleiben; drittens Dokumentation, Testschritte und Automatisierungsideen gemeinsam betrachten; viertens Produktionsnähe bewusst abstrahieren: genug Realismus, aber keine sensiblen Details.',
          parts: ['Szenarien nach Nutzen auswählen', 'Virtuelle Bausteine kombinieren', 'Dokumentation und Tests verbinden', 'Produktionsnähe abstrahieren'],
          q: ['Betriebsfrage', 'Designannahme', 'Automatisierungsidee'],
          scen: 'Szenario',
          scenSub: 'mit Nutzen',
          beh: 'Verhalten',
          dep: 'Abhängigkeiten',
          tri: ['Dokumentation', 'Testschritte', 'Automatisierung'],
          together: 'gemeinsam',
          real: 'Reale|Umgebung',
          labk: 'Lab',
          realism: 'Realismus',
          sens: 'sensible Details',
        },
        result: {
          title: 'Vorher und nachher: testbar statt implizit',
          desc: 'Ergebnis im Vorher-nachher-Vergleich: Was erst produktionsnah sichtbar wurde, ist als Annahme testbarer; implizites Betriebswissen ist expliziter; schwer vorzubereitende Änderungen sind besser vorbereitet. Darunter die drei Lessons Learned als Prinzipien.',
          parts: ['Richtige Fragen statt perfekter Kopie', 'Dokumentation mit testbaren Annahmen', 'Implizites Wissen sichtbar machen'],
          before: 'Vorher',
          after: 'Nachher',
          lessons: 'Lessons Learned',
          rows: [
            ['Sichtbar erst produktionsnah', 'Annahmen testbarer'],
            ['Betriebswissen implizit', 'Betriebswissen expliziter'],
            ['Schwer vorzubereiten', 'Änderungen besser vorbereitet'],
          ],
          principles: ['Richtige Fragen statt|perfekter Kopie', 'Dokumentation mit|testbaren Annahmen', 'Implizites Wissen|sichtbar machen'],
        },
      },
      en: {
        problem: {
          title: 'Assumptions only surface close to production',
          desc: 'Problem schematic: design assumptions, automation ideas, documentation assumptions and implicit operational knowledge meet a production-like environment without a controlled test space. Behavior, dependencies and automation assumptions only become visible there, which makes decisions hard to prepare in a risk-aware way.',
          parts: ['Untested assumptions', 'No controlled test space', 'Production-like environment'],
          as: ['Design assumption', 'Automation idea', 'Documentation|assumption'],
          as3b: 'Documentation|assumption',
          know: 'Implicit operational|knowledge',
          vis: ['Behavior', 'Dependencies', 'Automation assumptions'],
          only: 'only visible here',
          dim: 'hard to prepare in a risk-aware way',
        },
        solution: {
          title: 'A controlled lab with a clear abstraction boundary',
          desc: 'Solution schematic: design assumptions, automation ideas, documentation assumptions and configuration flow into a virtual lab based on EVE-NG and GNS3 with an abstracted topology. It yields testable assumptions, repeatable experiments, explicit operational knowledge and better prepared changes. An abstraction boundary separates the lab from the real environment: network diagrams, device names and device states stay outside.',
          parts: ['Assumptions and ideas', 'Virtual lab', 'Useful insight', 'Abstraction boundary'],
          cfg: 'Configuration',
          lab: 'EVE-NG · GNS3',
          topo: 'Abstracted topology',
          out: ['Testable|assumptions', 'Repeatable|experiments', 'Explicit operational|knowledge', 'Prepared|changes'],
          real: 'Real environment',
          outside: 'stays outside the lab',
          keep: ['Network diagrams', 'Device names', 'Device states'],
        },
        approach: {
          title: 'From practical value to an abstracted scenario',
          desc: 'Approach in four steps: first, select scenarios by practical value, starting from an operational question, a design assumption or an automation idea; second, combine virtual network building blocks so behavior and dependencies stay understandable; third, consider documentation, test steps and automation ideas together; fourth, deliberately abstract production likeness: enough realism, but no sensitive details.',
          parts: ['Select scenarios by value', 'Combine virtual building blocks', 'Link documentation and tests', 'Abstract production likeness'],
          q: ['Operational question', 'Design assumption', 'Automation idea'],
          scen: 'Scenario',
          scenSub: 'with value',
          beh: 'behavior',
          dep: 'dependencies',
          tri: ['Documentation', 'Test steps', 'Automation'],
          together: 'together',
          real: 'Real|environment',
          labk: 'Lab',
          realism: 'realism',
          sens: 'sensitive details',
        },
        result: {
          title: 'Before and after: testable instead of implicit',
          desc: 'Result as a before-and-after comparison: what only became visible close to production is now a more testable assumption; implicit operational knowledge is more explicit; changes that were hard to prepare are better prepared. Below, the three lessons learned as principles.',
          parts: ['The right questions, not a perfect copy', 'Documentation tied to testable assumptions', 'Make implicit knowledge visible'],
          before: 'Before',
          after: 'After',
          lessons: 'Lessons learned',
          rows: [
            ['Only visible close to production', 'Assumptions more testable'],
            ['Operational knowledge implicit', 'Operational knowledge more explicit'],
            ['Hard to prepare', 'Changes better prepared'],
          ],
          principles: ['The right questions,|not a perfect copy', 'Documentation tied to|testable assumptions', 'Make implicit|knowledge visible'],
        },
      },
    },
  };

  const DRAW = {
    'network-source-of-truth-idoit': nsot,
    'network-automation-ansible': ansible,
    'virtual-network-lab': lab,
  };

  // ------------------------------------------------------------------ public API

  function build(key, phase, lang, variant) {
    const sheet = DRAW[key][phase];
    const copy = COPY[key][lang];
    const size = sheet.size[variant];
    const id = 'cv' + (serial += 1);
    const P = painter(id, lang);
    P.hatchId = id;
    sheet.paint(P, copy[phase], variant, copy);
    return (
      '<svg class="cv cv-' + variant + '" viewBox="0 0 ' + size[0] + ' ' + size[1] + '" role="img" aria-labelledby="' + id + '-t ' + id + '-d" focusable="false" data-cv="' + esc(key + ':' + variant) + '">' +
      '<title id="' + id + '-t">' + esc(copy[phase].title) + '</title><desc id="' + id + '-d">' + esc(copy[phase].desc) + '</desc>' +
      defs(id) + crop(size[0], size[1]) + P.out.join('') + '</svg>'
    );
  }

  /**
   * figure('virtual-network-lab', 'solution', 'de') returns the drawing for one phase of one case:
   * { title, desc, parts: [{ n, label }], svg } or null if the case has no drawings.
   * `svg` holds both layouts; `parts` are the numbered zones, in the order of their markers.
   */
  function figure(key, phase, locale) {
    if (!DRAW[key] || PHASES.indexOf(phase) < 0) return null;
    const lang = locale === 'en' ? 'en' : 'de';
    const copy = COPY[key][lang][phase];
    return {
      title: copy.title,
      desc: copy.desc,
      parts: copy.parts.map((label, index) => ({ n: index + 1, label })),
      svg: build(key, phase, lang, 'wide') + build(key, phase, lang, 'tall'),
    };
  }

  const visibleSvg = (host) => Array.from(host.querySelectorAll('svg.cv')).find((svg) => svg.getBoundingClientRect().width > 0) || null;

  /** Positions of the identified boxes in the drawing that is on screen, for enter(). */
  function snapshot(host) {
    const svg = host && visibleSvg(host);
    if (!svg) return null;
    const pos = {};
    svg.querySelectorAll('[data-id]').forEach((node) => {
      pos[node.getAttribute('data-id')] = { x: Number(node.getAttribute('data-x')), y: Number(node.getAttribute('data-y')) };
    });
    const ghost = svg.cloneNode(true);
    ghost.querySelectorAll('[style]').forEach((n) => n.style.removeProperty('opacity'));
    ghost.removeAttribute('role');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.add('cv-ghost');
    return { key: svg.getAttribute('data-cv'), pos, ghost };
  }

  /**
   * Entrance of a freshly painted drawing. Boxes that already existed in the previous drawing of the
   * same case glide to their new place; everything else cross-fades cleanly behind them without a blank gap.
   */
  function enter(host, previous, gsap) {
    const svg = host && visibleSvg(host);
    if (!svg || !gsap) return;
    const same = previous && previous.key === svg.getAttribute('data-cv') ? previous.pos : null;
    if (previous && previous.ghost) {
      const ghost = previous.ghost;
      ghost.querySelectorAll('[data-id]').forEach((node) => {
        if (same && svg.querySelector('[data-id="' + node.getAttribute('data-id') + '"]')) {
          node.style.opacity = '0';
        }
      });
      host.appendChild(ghost);
      gsap.to(ghost, {
        opacity: 0,
        duration: 0.36,
        ease: 'power1.inOut',
        onComplete: () => ghost.remove(),
      });
    }
    const moved = [];
    const fresh = [];
    Array.from(svg.children).forEach((child) => {
      const tag = child.tagName.toLowerCase();
      if (tag === 'title' || tag === 'desc' || tag === 'defs') return;
      const from = same && child.hasAttribute('data-id') ? same[child.getAttribute('data-id')] : null;
      if (from) moved.push([child, from]);
      else fresh.push(child);
    });
    moved.forEach((entry) => {
      const inner = entry[0].firstElementChild;
      const dx = entry[1].x - Number(entry[0].getAttribute('data-x'));
      const dy = entry[1].y - Number(entry[0].getAttribute('data-y'));
      if (inner && (dx || dy)) gsap.fromTo(inner, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.65, ease: 'power3.inOut' });
    });
    if (fresh.length) {
      gsap.fromTo(
        fresh,
        { opacity: 0 },
        { opacity: 1, duration: 0.36, ease: 'power2.out', delay: moved.length ? 0.04 : 0.02, stagger: { amount: 0.1 }, clearProps: 'opacity' },
      );
    }
  }

  window.TSCaseVisuals = { phases: PHASES, figure, snapshot, enter };
})();
