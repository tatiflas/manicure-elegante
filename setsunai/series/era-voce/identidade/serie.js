/* Série "Era você" (君だった) — identidade, construída sobre a marca Setsunai.
   Motivo visual: duas pétalas que vêm de lados opostos e se encontram.
   Depende de ../../../identidade/marca/marca.js (window.SETSUNAI). */
(function (g) {
  const { C, petal, sky, skyline, ease, rng } = g.SETSUNAI;
  const FT = "'Shippori Mincho', serif", FB = "'Zen Kaku Gothic New', sans-serif";
  const cl = t => Math.max(0, Math.min(1, t));
  const easeIO = t => { t = cl(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const KN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  const kanjiNum = n => n <= 10 ? KN[n] : n < 20 ? '十' + KN[n - 10] : KN[Math.floor(n / 10)] + '十' + (n % 10 ? KN[n % 10] : '');

  function drift(ctx, W, H, t, n, seed, a = 1) {
    const r = rng(seed); ctx.save(); ctx.globalAlpha = a;
    for (let i = 0; i < n; i++) {
      const s = W * (.008 + r() * .016), sp = .5 + r() * .7;
      let x = r() * W * 1.3 - t * W * .09 * sp, y = r() * H + t * H * .05 * sp + Math.sin(t * 2 + i) * s;
      x = ((x % (W * 1.3)) + W * 1.3) % (W * 1.3) - W * .15;
      petal(ctx, x, y, s, r() * 6.3 + t * sp, .45 + r() * .4, i % 4 === 0);
    }
    ctx.restore();
  }

  /* Logotipo: "Era" pequeno em cima, "você" grande, 君だった na vertical à direita
     e as duas pétalas encostadas sobre o "Era". Retorna a geometria. */
  function logo(ctx, cx, cy, size, o = {}) {
    const a = o.alpha ?? 1, aEra = o.era ?? 1, wipe = o.wipe ?? 1, aJp = o.jp ?? 1, glow = o.glow ?? 1, pet = o.petals ?? 1;
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = `800 ${size}px ${FT}`; const wV = ctx.measureText('você').width, x0 = cx - wV / 2;
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    // "você"
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - size * .2, cy - size, (wV + size * .4) * wipe, size * 1.4); ctx.clip();
    ctx.shadowColor = 'rgba(244,182,194,.8)'; ctx.shadowBlur = size * .14 * glow; ctx.fillStyle = C.creme;
    ctx.fillText('você', x0, cy); ctx.shadowBlur = 0; ctx.fillText('você', x0, cy); ctx.restore();
    // "Era"
    ctx.globalAlpha = a * aEra; ctx.font = `500 ${size * .42}px ${FT}`; ctx.fillStyle = C.rosaTexto;
    const eraY = cy - size * .86; ctx.fillText('Era', x0 + size * .04, eraY);
    const wE = ctx.measureText('Era').width;
    // pétalas que se encontram
    const mx = x0 + size * .04 + wE + size * .26, my = eraY - size * .14;
    if (pet > 0) { petal(ctx, mx - size * .07, my, size * .085, -.9, a * pet); petal(ctx, mx + size * .07, my, size * .085, .9, a * pet, true); }
    // 君だった na vertical
    ctx.globalAlpha = a * aJp; ctx.font = `500 ${size * .2}px ${FT}`; ctx.fillStyle = C.sakura; ctx.textAlign = 'center';
    const jx = x0 + wV + size * .22;[...'君だった'].forEach((c, i) => ctx.fillText(c, jx, cy - size * .62 + i * size * .22));
    ctx.restore();
    return { x0, wV, mx, my };
  }

  const S = {};

  S.logo = (ctx, W, H, t, o = {}) => {
    if (!o.transparent) { ctx.fillStyle = C.noite; ctx.fillRect(0, 0, W, H); }
    logo(ctx, W / 2 - W * .03, H * .58, W * .26);
  };

  /* Abertura: 3,0 s. */
  S.abertura = (ctx, W, H, t) => {
    sky(ctx, W, H, W / 2, H * .74, H * .55);
    skyline(ctx, W, H, H * .86, W * .06, 7);
    drift(ctx, W, H, t, 26, 31, .9);
    ctx.fillStyle = `rgba(26,15,23,${.85 - .5 * ease(t / 1.4)})`; ctx.fillRect(0, 0, W, H);
    const size = W * .26, cx = W / 2 - W * .03, cy = H * .5;
    ctx.save(); ctx.font = `800 ${size}px ${FT}`; const wV = ctx.measureText('você').width; ctx.font = `500 ${size * .42}px ${FT}`; const wE = ctx.measureText('Era').width; ctx.restore();
    const x0 = cx - wV / 2, mx = x0 + size * .04 + wE + size * .26, my = cy - size * 1.0;
    const meet = 1.2, pA = easeIO(t / meet), pB = easeIO((t - .1) / (meet - .1));
    if (t < meet) {
      petal(ctx, -W * .1 + (mx - size * .07 + W * .1) * pA, H * .15 + (my - H * .15) * pA + Math.sin(pA * 7) * W * .05 * (1 - pA), size * .085, -.9 + (1 - pA) * 6, 1);
      petal(ctx, W * 1.1 - (W * 1.1 - mx - size * .07) * pB, H * .8 - (H * .8 - my) * pB + Math.sin(pB * 6) * W * .05 * (1 - pB), size * .085, .9 - (1 - pB) * 5, 1, true);
    }
    const f = cl((t - meet) / .5) * (1 - cl((t - meet - .3) / .7));
    if (f > 0) { const gr = ctx.createRadialGradient(mx, my, 0, mx, my, W * .9); gr.addColorStop(0, `rgba(255,236,240,${.85 * f})`); gr.addColorStop(1, 'rgba(244,182,194,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); }
    logo(ctx, cx, cy, size, {
      alpha: 1, petals: t >= meet ? 1 : 0, era: ease((t - 1.3) / .4), wipe: easeIO((t - 1.45) / .65),
      jp: ease((t - 1.95) / .45), glow: 1 + 2 * (1 - ease((t - 1.6) / .8))
    });
  };
  S.abertura.dur = 3.0;

  /* Cartela do capítulo: 1,6 s. o = {n, titulo} */
  S.capitulo = (ctx, W, H, t, o = {}) => {
    const n = o.n || 1, tit = o.titulo ?? 'O primeiro encontro';
    const inA = ease(t / .35), out = 1 - ease((t - 1.3) / .3);
    const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, C.ameixa); bg.addColorStop(1, C.vinho);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); drift(ctx, W, H, t, 14, 5, .5);
    ctx.save(); ctx.globalAlpha = inA * out; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `500 ${W * .045}px ${FT}`; ctx.fillStyle = C.sakura; ctx.fillText(`第${kanjiNum(n)}話`, W / 2, H * .4);
    ctx.font = `800 ${W * .11}px ${FT}`; ctx.fillStyle = C.creme; ctx.fillText(`Capítulo ${n}`, W / 2, H * .47 + W * .03 * (1 - inA));
    const lw = W * .5 * easeIO((t - .15) / .6); ctx.strokeStyle = C.dourado; ctx.lineWidth = W * .003;
    ctx.beginPath(); ctx.moveTo(W / 2 - lw / 2, H * .53); ctx.lineTo(W / 2 + lw / 2, H * .53); ctx.stroke();
    if (lw > 0) petal(ctx, W / 2 + lw / 2 + W * .015, H * .53, W * .014, 1.2, 1);
    ctx.globalAlpha = inA * out * ease((t - .35) / .4); ctx.font = `400 ${W * .045}px ${FT}`; ctx.fillStyle = C.rosaTexto;
    if (tit) ctx.fillText(tit, W / 2, H * .58);
    ctx.restore();
  };
  S.capitulo.dur = 1.6;

  /* "Continua…": 2,0 s, por cima do último quadro da cena (o.base = função que desenha o fundo). */
  S.continua = (ctx, W, H, t, o = {}) => {
    if (o.base) o.base(ctx, W, H); else { sky(ctx, W, H, W / 2, H * .7, H * .5); skyline(ctx, W, H, H * .82, W * .06, 4); }
    ctx.fillStyle = `rgba(26,15,23,${.62 * ease(t / .4)})`; ctx.fillRect(0, 0, W, H);
    drift(ctx, W, H, t, 18, 44, .8);
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const e = ease((t - .2) / .5); ctx.globalAlpha = e;
    ctx.font = `800 ${W * .1}px ${FT}`; ctx.fillStyle = C.creme; ctx.shadowColor = 'rgba(244,182,194,.7)'; ctx.shadowBlur = W * .03;
    ctx.fillText('Continua…', W / 2, H * .46); ctx.shadowBlur = 0;
    ctx.globalAlpha = ease((t - .6) / .5); ctx.font = `700 ${W * .04}px ${FB}`; ctx.fillStyle = C.rosaTexto;
    ctx.fillText(o.proximo || 'Capítulo 2 em breve', W / 2, H * .53);
    ctx.globalAlpha = ease((t - .9) / .5) * .9; ctx.font = `500 ${W * .032}px ${FT}`; ctx.fillStyle = C.sakura;
    ctx.fillText('Era você  ·  君だった', W / 2, H * .58);
    ctx.restore();
  };
  S.continua.dur = 2.0;

  /* Capa / thumbnail 9:16. Os personagens entram aqui quando estiverem desenhados. */
  S.capa = (ctx, W, H, t, o = {}) => {
    sky(ctx, W, H, W / 2, H * .66, H * .5); skyline(ctx, W, H, H * .86, W * .06, 11);
    drift(ctx, W, H, 0, 30, 77, .9);
    const v = ctx.createLinearGradient(0, 0, 0, H * .45); v.addColorStop(0, 'rgba(26,15,23,.55)'); v.addColorStop(1, 'rgba(26,15,23,0)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    logo(ctx, W / 2 - W * .03, H * .3, W * .26);
    ctx.save(); ctx.textAlign = 'center'; ctx.font = `700 ${W * .045}px ${FB}`; ctx.fillStyle = C.creme; ctx.lineJoin = 'round';
    ctx.strokeStyle = C.vinho; ctx.lineWidth = W * .012; const c = `Capítulo ${o.n || 1}`;
    ctx.strokeText(c, W / 2, H * .77); ctx.fillText(c, W / 2, H * .77);
    ctx.font = `800 ${W * .06}px ${FT}`; ctx.fillStyle = C.creme; ctx.globalAlpha = .9; ctx.fillText('切', W * .09, H * .06);
    ctx.restore();
  };

  g.ERA_VOCE = { S, logo, kanjiNum };
})(window);
