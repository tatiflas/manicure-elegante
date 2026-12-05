/* Setsunai: motor da marca do canal (direção 1, "Pétala ao entardecer").
   Tudo é desenhado em <canvas>, de forma determinística a partir do tempo t,
   para que o mesmo código gere imagens fixas e quadros de vídeo. */
(function (g) {
  const C = {
    vinho: '#5a1730', sakura: '#f4b6c2', dourado: '#e9c48a', noite: '#1a0f17',
    creme: '#fff6f2', coral: '#f08a7a', ameixa: '#2a0f22', bordo: '#8a2a45',
    silhueta1: '#3a1428', silhueta2: '#24101c', rosaTexto: '#f4d7dc'
  };
  const FT = "'Shippori Mincho', serif";
  const FB = "'Zen Kaku Gothic New', sans-serif";
  const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const cl = t => Math.max(0, Math.min(1, t));
  const ease = t => 1 - Math.pow(1 - cl(t), 3);
  const easeIO = t => { t = cl(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  /* Pétala de cerejeira com o entalhe na ponta. s = raio em px. */
  function petal(ctx, x, y, s, a, alpha = 1, deep = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.globalAlpha *= alpha;
    const gr = ctx.createLinearGradient(0, -1, 0, 1);
    gr.addColorStop(0, '#ffe6ec'); gr.addColorStop(1, deep ? '#e98aa3' : C.sakura);
    ctx.fillStyle = gr; ctx.beginPath();
    ctx.moveTo(0, 1); ctx.bezierCurveTo(.95, .55, .85, -.65, .36, -1);
    ctx.lineTo(0, -.72); ctx.lineTo(-.36, -1); ctx.bezierCurveTo(-.85, -.65, -.95, .55, 0, 1); ctx.fill();
    ctx.strokeStyle = 'rgba(190,80,115,.35)'; ctx.lineWidth = .05;
    ctx.beginPath(); ctx.moveTo(0, .85); ctx.quadraticCurveTo(.06, .2, 0, -.5); ctx.stroke();
    ctx.restore();
  }

  function sky(ctx, W, H, sunX, sunY, sunR) {
    const gr = ctx.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, C.ameixa); gr.addColorStop(.45, C.bordo); gr.addColorStop(.72, C.coral); gr.addColorStop(1, '#f6c98e');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    const sg = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR);
    sg.addColorStop(0, 'rgba(255,244,214,1)'); sg.addColorStop(.35, 'rgba(255,213,154,.75)'); sg.addColorStop(1, 'rgba(255,213,154,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
  }

  /* Telhados em duas camadas, fios elétricos e um poste: a silhueta do bairro. */
  function skyline(ctx, W, H, base, unit, seed = 3) {
    const r = rng(seed);
    [[C.silhueta1, base, 1], [C.silhueta2, base + unit * .9, 1.25]].forEach(([col, y0, k]) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); let x = 0;
      while (x < W) {
        const w = unit * (1.2 + r() * 2.2) * k, h = unit * (r() * 1.6) * k;
        ctx.lineTo(x, y0 - h); ctx.lineTo(x + w, y0 - h); x += w;
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = C.silhueta2; ctx.lineWidth = Math.max(1.5, unit * .05);
    [0, .35].forEach(o => { ctx.beginPath(); ctx.moveTo(-10, base - unit * (2.4 - o)); ctx.quadraticCurveTo(W / 2, base - unit * (1.5 - o), W + 10, base - unit * (2.6 - o)); ctx.stroke(); });
    const px = W * .78; ctx.fillStyle = C.silhueta2;
    ctx.fillRect(px, base - unit * 4.2, unit * .14, unit * 4.6); ctx.fillRect(px - unit * .55, base - unit * 3.9, unit * 1.25, unit * .1);
  }

  function petalField(ctx, W, H, n, sMin, sMax, seed, t = 0, wind = 0, avoid = null) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      let x0 = r() * W * 1.4, y0 = r() * H, s = sMin + r() * (sMax - sMin), a0 = r() * 6.28, sp = .6 + r() * .8, al = .55 + r() * .45;
      let x = x0 - wind * sp, y = y0 + t * H * .08 * sp + Math.sin(t * 3 + i) * s;
      x = ((x % (W * 1.4)) + W * 1.4) % (W * 1.4) - W * .2;
      if (avoid && x > avoid[0] && x < avoid[2] && y > avoid[1] && y < avoid[3]) continue;
      petal(ctx, x, y, s, a0 + t * 2 * sp, al, i % 5 === 0);
    }
  }

  function kanji(ctx, x, y, size, alpha = 1, glow = 1) {
    ctx.save(); ctx.globalAlpha *= alpha; ctx.font = `800 ${size}px ${FT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(244,182,194,.75)'; ctx.shadowBlur = size * .12 * glow;
    ctx.fillStyle = C.creme; ctx.fillText('切', x, y);
    ctx.shadowBlur = 0; ctx.fillText('切', x, y); ctx.restore();
  }
  /* Onde a pétala "pousa": logo acima do gancho do 刀 (lado direito do kanji). */
  const perch = (x, y, size) => [x + size * .36, y - size * .34];

  function wordmark(ctx, cx, y, size, prog = 1, color = C.creme) {
    const txt = 'SETSUNAI', sp = size * .42;
    ctx.save(); ctx.font = `500 ${size}px ${FT}`; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
    const ws = [...txt].map(c => ctx.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (txt.length - 1);
    let x = cx - tot / 2;
    [...txt].forEach((c, i) => {
      const e = typeof prog === 'number' ? 1 : ease(prog(i));
      ctx.globalAlpha = e; ctx.fillText(c, x, y + size * .3 * (1 - e)); x += ws[i] + sp;
    });
    ctx.restore(); return tot;
  }
  function tagline(ctx, cx, y, size, alpha = 1, txt = '切ない  ·  o amor que dói') {
    ctx.save(); ctx.globalAlpha = alpha; ctx.font = `400 ${size}px ${FB}`; ctx.letterSpacing = `${size * .25}px`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.rosaTexto; ctx.fillText(txt, cx, y); ctx.restore();
  }

  /* ---------- Peças ---------- */
  const D = {};

  D.logo = (ctx, W, H, t, opt = {}) => {
    if (!opt.transparent) { ctx.fillStyle = C.noite; ctx.fillRect(0, 0, W, H); }
    const S = Math.min(W, H), cx = W / 2, ky = H * .4, ks = S * .46;
    kanji(ctx, cx, ky, ks);
    const [px, py] = perch(cx, ky, ks); petal(ctx, px, py, S * .035, .7);
    wordmark(ctx, cx, ky + ks * .78, S * .072);
    tagline(ctx, cx, ky + ks * 1.02, S * .03);
  };

  D.marcaDagua = (ctx, W, H) => {
    const S = Math.min(W, H), cx = W / 2, cy = H / 2;
    ctx.save(); ctx.globalAlpha = .9; kanji(ctx, cx, cy, S * .82, 1, .6);
    const [px, py] = perch(cx, cy, S * .82); petal(ctx, px, py, S * .07, .7); ctx.restore();
  };

  D.avatar = (ctx, W, H) => {
    const S = W;
    ctx.save(); ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2, 0, 7); ctx.clip();
    sky(ctx, S, S, S / 2, S * .86, S * .6);
    ctx.globalAlpha = .55; petalField(ctx, S, S, 14, S * .012, S * .028, 5, 0, 0, [S * .2, S * .15, S * .8, S * .8]); ctx.globalAlpha = 1;
    const v = ctx.createRadialGradient(S / 2, S / 2, S * .3, S / 2, S / 2, S * .55);
    v.addColorStop(0, 'rgba(26,15,23,0)'); v.addColorStop(1, 'rgba(26,15,23,.45)'); ctx.fillStyle = v; ctx.fillRect(0, 0, S, S);
    kanji(ctx, S / 2, S * .5, S * .6);
    const [px, py] = perch(S / 2, S * .5, S * .6); petal(ctx, px, py, S * .045, .7);
    ctx.restore();
  };

  D.banner = (ctx, W, H) => {
    sky(ctx, W, H, W / 2, H * .78, H * .75);
    skyline(ctx, W, H, H * .86, H * .07, 9);
    petalField(ctx, W, H, 60, H * .008, H * .02, 12, 0, 0, [W * .25, H * .3, W * .75, H * .7]);
    const cy = H / 2, ks = H * .24, kx = W / 2 - H * .36;
    kanji(ctx, kx, cy, ks);
    const [px, py] = perch(kx, cy, ks); petal(ctx, px, py, H * .016, .7);
    ctx.save(); ctx.textAlign = 'left'; ctx.restore();
    const wx = W / 2 + H * .12;
    wordmark(ctx, wx, cy - H * .035, H * .075);
    tagline(ctx, wx, cy + H * .06, H * .024, 1, 'Novelas de anime sobre o amor que dói');
  };

  /* Vinheta de assinatura: 2,0 s. */
  D.assinatura = (ctx, W, H, t) => {
    const bg = ctx.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, H * .75);
    bg.addColorStop(0, C.vinho); bg.addColorStop(1, C.noite); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, H * 1.05, 0, W / 2, H * 1.05, H * .6);
    glow.addColorStop(0, `rgba(240,138,122,${.55 * ease(t / 1.2)})`); glow.addColorStop(1, 'rgba(240,138,122,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    const wind = W * 1.1 * ease(t / 1.1) + W * .12 * t;
    ctx.globalAlpha = 1 - .35 * ease((t - 1) / .6);
    petalField(ctx, W, H, 46, W * .012, W * .03, 21, t, wind - W * .5, [W * .08, H * .62, W * .92, H * .76]);
    ctx.globalAlpha = 1;
    const cx = W / 2, ky = H * .44, ks = W * .5, k = ease((t - .2) / .55);
    ctx.save(); ctx.translate(cx, ky); const sc = 1.1 - .1 * k; ctx.scale(sc, sc); ctx.translate(-cx, -ky);
    kanji(ctx, cx, ky, ks, k, 1 + 1.5 * (1 - ease((t - .5) / .6))); ctx.restore();
    const [px, py] = perch(cx, ky, ks), lp = easeIO((t - .45) / .7);
    if (t > .45) petal(ctx, px + (W * .45) * (1 - lp), py - H * .22 * (1 - lp) + Math.sin(lp * 6) * W * .02 * (1 - lp), W * .028, .7 + (1 - lp) * 4, cl((t - .45) / .15));
    wordmark(ctx, cx, ky + ks * .8, W * .07, i => (t - .8 - i * .05) / .35);
    tagline(ctx, cx, ky + ks * 1.04, W * .03, ease((t - 1.25) / .4));
  };
  D.assinatura.dur = 2.0;

  /* Estilo de legenda (para os capítulos). y = centro da linha de baixo. */
  D.legenda = (ctx, W, txt, y, size = W * .05) => {
    ctx.save(); ctx.font = `700 ${size}px ${FB}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const maxW = W * .72, words = txt.split(' '), lines = []; let cur = '';
    words.forEach(w => { const tst = cur ? cur + ' ' + w : w; if (ctx.measureText(tst).width > maxW && cur) { lines.push(cur); cur = w; } else cur = tst; });
    lines.push(cur);
    lines.forEach((l, i) => {
      const ly = y - (lines.length - 1 - i) * size * 1.25;
      ctx.shadowColor = 'rgba(26,15,23,.6)'; ctx.shadowBlur = size * .3;
      ctx.strokeStyle = C.vinho; ctx.lineWidth = size * .2; ctx.strokeText(l, W / 2, ly);
      ctx.shadowBlur = 0; ctx.fillStyle = '#ffffff'; ctx.fillText(l, W / 2, ly);
    });
    ctx.restore();
  };

  /* Quadro de exemplo 9:16 com zonas seguras das redes. */
  D.zonas = (ctx, W, H) => {
    sky(ctx, W, H, W / 2, H * .7, H * .5); skyline(ctx, W, H, H * .8, W * .06, 4);
    petalField(ctx, W, H, 22, W * .01, W * .022, 8);
    ctx.fillStyle = 'rgba(0,0,0,.38)';
    ctx.fillRect(0, 0, W, H * .11); ctx.fillRect(0, H * .8, W, H * .2); ctx.fillRect(W * .86, H * .45, W * .14, H * .35);
    ctx.strokeStyle = C.dourado; ctx.setLineDash([W * .02, W * .012]); ctx.lineWidth = W * .004;
    ctx.strokeRect(W * .08, H * .11, W * .78, H * .69); ctx.setLineDash([]);
    ctx.font = `700 ${W * .03}px ${FB}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText('Barra superior do app', W / 2, H * .06);
    ctx.fillText('Nome, descrição e música', W / 2, H * .9);
    ctx.save(); ctx.translate(W * .93, H * .625); ctx.rotate(-Math.PI / 2); ctx.fillText('Botões', 0, W * .012); ctx.restore();
    ctx.fillStyle = C.dourado; ctx.fillText('Área segura para rostos e textos', W * .47, H * .14);
    D.legenda(ctx, W, 'Por que você nunca me disse o que sentia?', H * .74);
  };

  g.SETSUNAI = { C, D, petal, sky, skyline, kanji, wordmark, tagline, ease, rng };
})(window);
