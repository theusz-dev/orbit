// Cenas procedurais desenhadas UMA vez por redimensionamento em canvas 1x
// (mesma filosofia do campo estático do StarCanvas: custo de CPU zero em
// repouso e nenhuma imagem externa). Cada receita reproduz a paleta, a luz e a
// composição do wallpaper correspondente com PRNG determinístico.

const createRng = (seed) => {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const drawPuff = (ctx, x, y, rx, ry, angle, color, alpha, innerStop = 0) => {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(1, ry / Math.max(1, rx))
  const grad = ctx.createRadialGradient(0, 0, rx * innerStop, 0, 0, rx)
  grad.addColorStop(0, `rgba(${color}, ${alpha})`)
  grad.addColorStop(0.45, `rgba(${color}, ${(alpha * 0.42).toFixed(4)})`)
  grad.addColorStop(1, `rgba(${color}, 0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

const drawStar = (ctx, x, y, r, color, haloScale = 6, spikes = false) => {
  const halo = r * haloScale
  const grad = ctx.createRadialGradient(x, y, 0, x, y, halo)
  grad.addColorStop(0, `rgba(${color}, 0.95)`)
  grad.addColorStop(0.22, `rgba(${color}, 0.35)`)
  grad.addColorStop(1, `rgba(${color}, 0)`)
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(x, y, halo, 0, Math.PI * 2)
  ctx.fill()

  if (spikes) {
    const len = halo * 1.4
    ctx.save()
    ctx.strokeStyle = `rgba(${color}, 0.35)`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x - len, y)
    ctx.lineTo(x + len, y)
    ctx.moveTo(x, y - len)
    ctx.lineTo(x, y + len)
    ctx.stroke()
    ctx.restore()
  }

  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

const scatterStars = (ctx, w, h, rng, count, palette, maxAlpha = 0.65) => {
  for (let i = 0; i < count; i++) {
    const x = rng() * w
    const y = rng() * h
    const c = palette[Math.floor(rng() * palette.length)]
    const alpha = 0.08 + rng() * maxAlpha
    const size = rng() < 0.86 ? 0.9 : 1.5
    ctx.fillStyle = `rgba(${c}, ${alpha.toFixed(2)})`
    ctx.fillRect(x, y, size, size)
  }
}

// 1043504 — Supernova prismática: explosão radial em asas (esmeralda, ouro,
// carmesim, índigo, magenta) rasgando o vácuo escuro.
const drawSupernova = (ctx, w, h) => {
  const rng = createRng(1043504)
  ctx.fillStyle = '#040308'
  ctx.fillRect(0, 0, w, h)

  scatterStars(ctx, w, h, rng, 280, ['255,255,255', '210,230,255', '255,215,230'], 0.45)

  const cx = w * 0.5
  const cy = h * 0.44
  const span = Math.max(w, h)

  const wings = [
    // Asa esmeralda + ouro (inferior esquerda)
    { angle: 2.38, spread: 0.46, len: 0.58, colors: ['34, 232, 166', '255, 214, 77', '255, 92, 64'], puffs: 24 },
    // Asa carmesim (superior esquerda)
    { angle: -2.18, spread: 0.34, len: 0.54, colors: ['232, 42, 74', '255, 98, 56', '132, 24, 96'], puffs: 20 },
    // Pluma violeta-azul (topo)
    { angle: -1.42, spread: 0.32, len: 0.52, colors: ['88, 72, 255', '156, 46, 240', '48, 176, 255'], puffs: 18 },
    // Asa magenta-fúcsia (direita)
    { angle: -0.18, spread: 0.42, len: 0.56, colors: ['236, 30, 158', '132, 24, 152', '255, 72, 88'], puffs: 22 },
    // Pluma carmesim-cobre (inferior direita)
    { angle: 0.65, spread: 0.4, len: 0.5, colors: ['220, 48, 42', '255, 140, 48', '42, 214, 152'], puffs: 18 },
  ]

  ctx.globalCompositeOperation = 'screen'
  wings.forEach((wing) => {
    for (let i = 0; i < wing.puffs; i++) {
      const t = 0.08 + rng() * 0.92
      const a = wing.angle + (rng() - 0.5) * wing.spread * (0.4 + t * 0.8)
      const dist = t * span * wing.len * (0.55 + rng() * 0.45)
      const x = cx + Math.cos(a) * dist
      const y = cy + Math.sin(a) * dist
      const rx = span * (0.09 + rng() * 0.14) * (0.45 + t * 0.65)
      const ry = rx * (0.22 + rng() * 0.24)
      const color = wing.colors[Math.floor(rng() * wing.colors.length)]
      const alpha = (0.08 + (1 - t) * 0.2) * (0.65 + rng() * 0.55)
      drawPuff(ctx, x, y, rx, ry, a, color, Math.min(0.32, alpha))
    }
  })

  // Fendas de poeira escura cortando de volta em direção ao núcleo.
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 16; i++) {
    const a = rng() * Math.PI * 2
    const dist = span * (0.06 + rng() * 0.24)
    drawPuff(
      ctx,
      cx + Math.cos(a) * dist,
      cy + Math.sin(a) * dist,
      span * (0.06 + rng() * 0.09),
      span * (0.02 + rng() * 0.03),
      a + (rng() - 0.5) * 0.3,
      '6, 3, 10',
      0.55 + rng() * 0.25,
    )
  }

  // Núcleo incandescente central (dourado → carmesim).
  ctx.globalCompositeOperation = 'screen'
  drawPuff(ctx, cx, cy, span * 0.22, span * 0.16, 0.4, '255, 68, 86', 0.28)
  drawPuff(ctx, cx - span * 0.03, cy + span * 0.03, span * 0.11, span * 0.07, -0.5, '255, 224, 128', 0.32)
  ctx.globalCompositeOperation = 'source-over'
}

// 1081995 — Magma: correntes diagonais de fumaça vulcânica escura fendidas por
// lava incandescente e uma caldeira ardente no alto.
const drawMagma = (ctx, w, h) => {
  const rng = createRng(1081995)
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#130b0d')
  bg.addColorStop(0.5, '#190d0c')
  bg.addColorStop(1, '#0b0607')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  const span = Math.max(w, h)
  const diag = 0.88 // ~50° de inclinação, exatamente como as veias da imagem

  // Caldeira incandescente no terço superior centro-direita.
  ctx.globalCompositeOperation = 'screen'
  drawPuff(ctx, w * 0.58, h * 0.18, span * 0.38, span * 0.26, diag, '224, 62, 16', 0.34)
  drawPuff(ctx, w * 0.56, h * 0.16, span * 0.2, span * 0.14, diag - 0.1, '255, 138, 44', 0.36)
  drawPuff(ctx, w * 0.59, h * 0.14, span * 0.09, span * 0.07, diag, '255, 214, 118', 0.28)

  // Correntes diagonais de brasa (faixas laranja-carmesim).
  for (let i = 0; i < 34; i++) {
    const lane = (rng() - 0.5) * 1.35
    const t = rng()
    const x = w * (0.1 + t * 0.85) + lane * w * 0.22
    const y = h * (0.05 + t * 0.9) - lane * h * 0.18
    const rx = span * (0.1 + rng() * 0.18)
    const ry = rx * (0.18 + rng() * 0.2)
    const c = rng() < 0.35 ? '255, 128, 42' : rng() < 0.75 ? '214, 52, 16' : '150, 28, 12'
    drawPuff(ctx, x, y, rx, ry, diag + (rng() - 0.5) * 0.28, c, 0.09 + rng() * 0.14)
  }

  // Cristas de fumaça basáltica escura recortando a lava por cima.
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 42; i++) {
    const x = rng() * w
    const y = rng() * h
    // Mantém a caldeira superior respirando.
    const dCaldera = Math.hypot((x - w * 0.57) / w, (y - h * 0.18) / h)
    const rx = span * (0.08 + rng() * 0.16)
    const ry = rx * (0.28 + rng() * 0.26)
    const alpha = dCaldera < 0.22 ? 0.32 : 0.62 + rng() * 0.28
    const tone = rng() < 0.5 ? '14, 9, 11' : '24, 14, 15'
    drawPuff(ctx, x, y, rx, ry, diag + (rng() - 0.5) * 0.35, tone, alpha)
  }

  // Filamentos brilhantes nas bordas das cristas.
  ctx.globalCompositeOperation = 'screen'
  for (let i = 0; i < 18; i++) {
    const x = w * (0.14 + rng() * 0.76)
    const y = h * (0.08 + rng() * 0.84)
    const rx = span * (0.04 + rng() * 0.09)
    const ry = rx * 0.16
    const c = rng() < 0.35 ? '255, 190, 86' : '255, 92, 28'
    drawPuff(ctx, x, y, rx, ry, diag + (rng() - 0.5) * 0.22, c, 0.16 + rng() * 0.16)
  }
  ctx.globalCompositeOperation = 'source-over'
}

// 1304589 — Pulsar: núcleo glacial azul-gelo no centro cercado por muralhas de
// nuvens cósmicas carmesim e ferrugem em contraste térmico extremo.
const drawPulsar = (ctx, w, h) => {
  const rng = createRng(1304589)
  ctx.fillStyle = '#060304'
  ctx.fillRect(0, 0, w, h)

  scatterStars(ctx, w, h, rng, 340, ['255,255,255', '210,236,255', '255,190,170'], 0.5)

  const cx = w * 0.5
  const cy = h * 0.36
  const span = Math.max(w, h)

  // Anel externo de nuvens carmesim-ferrugem.
  ctx.globalCompositeOperation = 'screen'
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2 + (rng() - 0.5) * 0.3
    const dist = span * (0.14 + rng() * 0.36)
    const x = cx + Math.cos(a) * dist * 1.15
    const y = cy + Math.sin(a) * dist * 0.85
    const rx = span * (0.09 + rng() * 0.14)
    const ry = rx * (0.4 + rng() * 0.45)
    const c = rng() < 0.45 ? '186, 38, 22' : rng() < 0.8 ? '128, 24, 18' : '228, 72, 38'
    drawPuff(ctx, x, y, rx, ry, a + 0.5, c, 0.08 + rng() * 0.11)
  }

  // Focos carmesim nos cantos (topo-esq, esq-médio, inf-dir) como no panorama.
  drawPuff(ctx, w * 0.22, h * 0.1, span * 0.16, span * 0.08, -0.1, '218, 44, 24', 0.22)
  drawPuff(ctx, w * 0.07, h * 0.52, span * 0.12, span * 0.09, 0.3, '204, 40, 22', 0.2)
  drawPuff(ctx, w * 0.88, h * 0.72, span * 0.18, span * 0.12, -0.35, '210, 42, 32', 0.22)
  drawPuff(ctx, w * 0.74, h * 0.88, span * 0.16, span * 0.1, 0.2, '196, 52, 26', 0.18)

  // Caverna azul-glacial central.
  drawPuff(ctx, cx, cy, span * 0.22, span * 0.19, -0.2, '42, 128, 178', 0.3)
  drawPuff(ctx, cx, cy, span * 0.12, span * 0.11, 0.2, '108, 212, 255', 0.34)

  // Nuvens escuras esculpindo a borda da caverna azul.
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + rng() * 0.25
    const dist = span * (0.1 + rng() * 0.14)
    drawPuff(
      ctx,
      cx + Math.cos(a) * dist * 1.08,
      cy + Math.sin(a) * dist * 0.9,
      span * (0.055 + rng() * 0.07),
      span * (0.035 + rng() * 0.045),
      a,
      '10, 4, 5',
      0.55 + rng() * 0.25,
    )
  }

  // Estrela pulsar no coração da caverna.
  ctx.globalCompositeOperation = 'screen'
  drawStar(ctx, cx, cy, 2.2, '205, 244, 255', 16, true)
  ctx.globalCompositeOperation = 'source-over'
}

// 1344087 — Vórtice: nuvens cósmicas de alta energia (ciano, ouro, carmesim e
// magenta) convergindo em diagonais para o olho da espiral áurea.
const drawVortice = (ctx, w, h) => {
  const rng = createRng(1344087)
  const bg = ctx.createRadialGradient(w * 0.56, h * 0.36, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.85)
  bg.addColorStop(0, '#0f1b38')
  bg.addColorStop(0.55, '#070b18')
  bg.addColorStop(1, '#03050c')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  scatterStars(ctx, w, h, rng, 240, ['255,255,255', '128,224,255', '255,212,118'], 0.6)

  const cx = w * 0.56
  const cy = h * 0.36
  const span = Math.max(w, h)

  ctx.globalCompositeOperation = 'screen'
  // Raios diagonais azuis (superior-esquerdo e inferior-direito).
  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -2.45 : 0.42
    const a = side + (rng() - 0.5) * 0.5
    const dist = span * (0.14 + rng() * 0.42)
    drawPuff(
      ctx,
      cx + Math.cos(a) * dist,
      cy + Math.sin(a) * dist,
      span * (0.12 + rng() * 0.16),
      span * (0.03 + rng() * 0.05),
      a,
      rng() < 0.6 ? '56, 186, 255' : '28, 108, 224',
      0.12 + rng() * 0.12,
    )
  }

  // Plumas quentes (ouro solar, âmbar e vermelho-carmesim) no quadrante direito e base.
  for (let i = 0; i < 18; i++) {
    const a = rng() < 0.5 ? -0.45 + (rng() - 0.5) * 0.85 : 2.1 + (rng() - 0.5) * 0.9
    const dist = span * (0.1 + rng() * 0.36)
    const c = rng() < 0.4 ? '255, 190, 56' : rng() < 0.78 ? '255, 86, 36' : '226, 52, 156'
    drawPuff(
      ctx,
      cx + Math.cos(a) * dist,
      cy + Math.sin(a) * dist,
      span * (0.1 + rng() * 0.14),
      span * (0.04 + rng() * 0.06),
      a,
      c,
      0.11 + rng() * 0.13,
    )
  }

  // Olho dourado-ciano da espiral.
  drawPuff(ctx, cx, cy, span * 0.18, span * 0.18, 0, '66, 201, 255', 0.2)
  drawPuff(ctx, cx + span * 0.02, cy + span * 0.01, span * 0.09, span * 0.09, 0, '255, 206, 92', 0.32)
  drawStar(ctx, cx + span * 0.025, cy + span * 0.015, 2.4, '255, 236, 170', 14, true)
  ctx.globalCompositeOperation = 'source-over'
}

// 1345430 — Monólito: nuvens opalescentes (lavanda, pêssego, ciano e ouro)
// atravessadas por poeira estelar; as lâminas de vidro vêm em SVG por cima.
const drawMonolito = (ctx, w, h) => {
  const rng = createRng(1345430)
  ctx.fillStyle = '#090612'
  ctx.fillRect(0, 0, w, h)

  const span = Math.max(w, h)
  ctx.globalCompositeOperation = 'screen'

  const bands = [
    // Lavanda & violeta nas laterais superiores
    { x: 0.14, y: 0.28, c: '174, 98, 255', a: 0.22 },
    { x: 0.88, y: 0.34, c: '188, 92, 245', a: 0.22 },
    // Pêssego & coral quente nas bordas inferiores
    { x: 0.08, y: 0.82, c: '255, 128, 72', a: 0.24 },
    { x: 0.86, y: 0.72, c: '255, 168, 78', a: 0.22 },
    // Ciano & safira no centro-base
    { x: 0.62, y: 0.62, c: '78, 214, 230', a: 0.2 },
    { x: 0.36, y: 0.56, c: '104, 152, 246', a: 0.18 },
    // Núcleo rosa-dourado
    { x: 0.48, y: 0.44, c: '255, 108, 122', a: 0.22 },
    { x: 0.74, y: 0.34, c: '255, 178, 86', a: 0.2 },
  ]

  bands.forEach((b) => {
    for (let i = 0; i < 6; i++) {
      const x = w * (b.x + (rng() - 0.5) * 0.22)
      const y = h * (b.y + (rng() - 0.5) * 0.22)
      const rx = span * (0.12 + rng() * 0.16)
      const ry = rx * (0.35 + rng() * 0.35)
      drawPuff(ctx, x, y, rx, ry, -0.55 + (rng() - 0.5) * 0.6, b.c, b.a * (0.45 + rng() * 0.5))
    }
  })

  // Faixa densa de poeira estelar cintilante cruzando o centro.
  scatterStars(ctx, w, h, rng, 420, ['255,255,255', '238,204,255', '255,226,168', '168,242,255'], 0.75)

  // Duas estrelas de destaque: âmbar à direita e ciano-claro abaixo.
  drawStar(ctx, w * 0.74, h * 0.34, 2.5, '255, 224, 148', 12, false)
  drawStar(ctx, w * 0.71, h * 0.62, 2.0, '142, 232, 255', 11, false)
  drawStar(ctx, w * 0.49, h * 0.46, 2.2, '255, 198, 224', 11, true)
  ctx.globalCompositeOperation = 'source-over'
}

// 546083 — Abismo Azul: véus profundos de azul da Prússia e cobalto com duas
// estrelas bioluminescentes gêmeas no silêncio abissal.
const drawAbismo = (ctx, w, h) => {
  const rng = createRng(546083)
  const bg = ctx.createLinearGradient(0, h, w, 0)
  bg.addColorStop(0, '#010409')
  bg.addColorStop(0.55, '#030c1c')
  bg.addColorStop(1, '#061f3d')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  const span = Math.max(w, h)
  ctx.globalCompositeOperation = 'screen'

  // Véus azuis fluindo da direita-topo para o centro-base.
  for (let i = 0; i < 36; i++) {
    const t = rng()
    const x = w * (0.28 + t * 0.72) + (rng() - 0.5) * w * 0.2
    const y = h * (0.06 + (1 - t * 0.75) * 0.85) + (rng() - 0.5) * h * 0.2
    const rx = span * (0.1 + rng() * 0.18)
    const ry = rx * (0.3 + rng() * 0.35)
    const c = rng() < 0.5 ? '14, 96, 178' : rng() < 0.82 ? '26, 152, 232' : '22, 186, 206'
    drawPuff(ctx, x, y, rx, ry, -0.62 + (rng() - 0.5) * 0.45, c, 0.08 + rng() * 0.11)
  }

  // Pocket azul-petróleo no canto inferior esquerdo.
  drawPuff(ctx, w * 0.24, h * 0.66, span * 0.16, span * 0.1, -0.3, '18, 138, 164', 0.2)
  drawPuff(ctx, w * 0.62, h * 0.48, span * 0.22, span * 0.12, 0.65, '32, 172, 255', 0.24)

  // Sombra abissal na diagonal esquerda (preserva o contraste da imagem).
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 16; i++) {
    drawPuff(
      ctx,
      w * (0.04 + rng() * 0.42),
      h * (0.1 + rng() * 0.8),
      span * (0.09 + rng() * 0.14),
      span * (0.05 + rng() * 0.08),
      0.7,
      '2, 6, 14',
      0.55 + rng() * 0.25,
    )
  }

  scatterStars(ctx, w, h, rng, 190, ['255,255,255', '160,224,255', '128,242,240'], 0.55)

  // As duas estrelas gêmeas bioluminescentes da composição original.
  ctx.globalCompositeOperation = 'screen'
  drawStar(ctx, w * 0.58, h * 0.45, 2.4, '168, 236, 255', 16, true)
  drawStar(ctx, w * 0.24, h * 0.65, 1.9, '118, 240, 246', 14, true)
  ctx.globalCompositeOperation = 'source-over'
}

// 791016 — Pilar Estelar: coluna escura vertical no espaço azul-marinho com
// farol ciano incandescente no ápice, espinha rubra em brasa e estrelas vermelhas.
const drawPilar = (ctx, w, h) => {
  const rng = createRng(791016)
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#07152a')
  bg.addColorStop(0.5, '#050a14')
  bg.addColorStop(1, '#061224')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  const span = Math.max(w, h)

  // Bruma azul-noite nas bordas superior esquerda e inferior direita.
  ctx.globalCompositeOperation = 'screen'
  drawPuff(ctx, w * 0.16, h * 0.16, span * 0.28, span * 0.2, 0.4, '24, 92, 168', 0.2)
  drawPuff(ctx, w * 0.86, h * 0.86, span * 0.26, span * 0.18, -0.4, '22, 84, 164', 0.18)

  // Halo ciano do ápice do pilar (acima-direita do relógio, sem lavar os segundos).
  const topX = w * 0.62
  const topY = h * 0.105
  drawPuff(ctx, topX, topY, span * 0.16, span * 0.12, 0, '58, 206, 255', 0.28)
  drawPuff(ctx, topX, topY, span * 0.065, span * 0.06, 0, '210, 252, 255', 0.26)

  // Espinha rubra-alaranjada descendo pelo pilar.
  const spine = [
    [0.54, 0.24, '255, 134, 72', 0.22],
    [0.5, 0.38, '216, 68, 42', 0.2],
    [0.49, 0.56, '232, 62, 34', 0.24],
    [0.44, 0.72, '255, 72, 32', 0.32],
    [0.39, 0.85, '238, 42, 68', 0.28],
  ]
  spine.forEach(([px, py, c, a]) => {
    drawPuff(ctx, w * px, h * py, span * 0.11, span * 0.06, -0.85, c, a)
  })

  // Silhueta escura do pilar esculpida sobre os halos.
  ctx.globalCompositeOperation = 'source-over'
  const pillarPts = [
    [0.58, 0.22, 0.07],
    [0.54, 0.34, 0.085],
    [0.53, 0.48, 0.09],
    [0.49, 0.62, 0.085],
    [0.45, 0.76, 0.09],
    [0.4, 0.9, 0.11],
  ]
  pillarPts.forEach(([px, py, r]) => {
    drawPuff(ctx, w * px, h * py, span * r, span * r * 0.78, -0.5, '8, 10, 18', 0.72)
  })

  // Estrelas frias e as icônicas estrelas rubras espalhadas pela imagem.
  scatterStars(ctx, w, h, rng, 200, ['255,255,255', '170,220,255'], 0.45)

  ctx.globalCompositeOperation = 'screen'
  drawStar(ctx, topX, topY, 2.6, '178, 248, 255', 16, true)
  const rubyStars = [
    [0.56, 0.25, 2.0], [0.51, 0.57, 1.8], [0.38, 0.84, 2.4],
    [0.88, 0.14, 1.9], [0.76, 0.29, 1.4], [0.66, 0.38, 1.3],
    [0.24, 0.68, 1.3], [0.34, 0.92, 1.5], [0.71, 0.22, 1.2],
  ]
  rubyStars.forEach(([rx, ry, size]) => {
    drawStar(ctx, w * rx, h * ry, size, '255, 76, 56', 8, false)
  })
  ctx.globalCompositeOperation = 'source-over'
}

// 881506 — Nebulosa Jade: cúpula vasta de gás esmeralda, viridiana e água-marinha
// com coração luminoso turquesa e filamentos escuros de poeira verde-noite.
const drawEsmeralda = (ctx, w, h) => {
  const rng = createRng(881506)
  ctx.fillStyle = '#030a06'
  ctx.fillRect(0, 0, w, h)

  const span = Math.max(w, h)
  ctx.globalCompositeOperation = 'screen'

  // Grande cúpula nebulosa esmeralda-viridiana.
  for (let i = 0; i < 48; i++) {
    const a = rng() * Math.PI * 2
    const dist = Math.sqrt(rng()) * span * 0.4
    const x = w * 0.52 + Math.cos(a) * dist * 1.15
    const y = h * 0.46 + Math.sin(a) * dist * 0.82
    const rx = span * (0.09 + rng() * 0.16)
    const ry = rx * (0.45 + rng() * 0.4)
    const c = rng() < 0.48 ? '20, 138, 86' : rng() < 0.8 ? '38, 198, 146' : '14, 96, 62'
    drawPuff(ctx, x, y, rx, ry, rng() * Math.PI, c, 0.06 + rng() * 0.08)
  }

  // Coração água-marinha central-direito + foco verde superior direito.
  drawPuff(ctx, w * 0.58, h * 0.36, span * 0.2, span * 0.16, -0.3, '86, 242, 212', 0.28)
  drawPuff(ctx, w * 0.74, h * 0.2, span * 0.14, span * 0.11, 0.2, '72, 232, 138', 0.24)
  drawPuff(ctx, w * 0.43, h * 0.37, span * 0.08, span * 0.14, 0.2, '72, 240, 178', 0.22)

  // Filamentos de poeira verde-negra criando profundidade dentro da cúpula.
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 20; i++) {
    const x = w * (0.18 + rng() * 0.64)
    const y = h * (0.2 + rng() * 0.62)
    drawPuff(
      ctx,
      x,
      y,
      span * (0.05 + rng() * 0.09),
      span * (0.03 + rng() * 0.05),
      rng() * Math.PI,
      '4, 14, 9',
      0.42 + rng() * 0.26,
    )
  }

  scatterStars(ctx, w, h, rng, 380, ['255,255,255', '170,255,224', '140,238,220'], 0.65)
  ctx.globalCompositeOperation = 'screen'
  drawStar(ctx, w * 0.58, h * 0.35, 2.1, '168, 255, 236', 14, true)
  drawStar(ctx, w * 0.49, h * 0.83, 1.7, '118, 232, 224', 11, false)
  ctx.globalCompositeOperation = 'source-over'
}

export const CANVAS_SCENES = {
  supernova: drawSupernova,
  magma: drawMagma,
  pulsar: drawPulsar,
  vortice: drawVortice,
  monolito: drawMonolito,
  abismo: drawAbismo,
  pilar: drawPilar,
  esmeralda: drawEsmeralda,
}
