import { gradient, repeat, shadow, type Scene } from './art'

const teeth = repeat(26, () => 'l8 -7 8 7')
const bars = [34, 61, 52, 85, 72, 101, 87, 106, 116, 94, 122, 151]
const ink = '#2d2621'

export const spot: Scene = {
  artwork: (t) => `
    <defs>
      ${gradient('paper', ['#fffef8', '#fef8e9', '#f8eddb', '#fffaec'], 'x1="0" x2="1" y1=".25" y2=".5"')}
      ${gradient('chart', ['#ffffff', '#fffaf3'])}
      ${gradient('hot', ['#ff7044', '#ff3b05'])}
      ${shadow('sheet', '#851700', 0.44, 30, 27)}
      ${shadow('overlay', '#631402', 0.32, 18, 20)}
    </defs>
    <rect width="960" height="600" fill="#ff5329"/>
    <g transform="translate(116 72) rotate(-8 208 230)" fill="${ink}">
      <g class="scene-receipt">
        <path d="M0 0${teeth}v468${repeat(26, () => 'l-8 7 -8 -7')}Z" fill="url(#@paper)" filter="url(#@sheet)"/>
        <g font-size="22" class="scene-reel-mono">
          <path d="M34 64V48h9v16zm15 0V37h9v27zm15 0V27h9v37z"/>
          <text x="86" y="62" font-size="32" font-weight="830" letter-spacing="-1.6">SPOTLINE</text>
          <text x="381" y="59" text-anchor="end">06/01</text>
          <path d="M32 89H384M32 311H384M32 388H384" stroke="${ink}" stroke-dasharray="7 6" stroke-width="2"/>
          <text x="32" y="131">${t('Forecast example', '방문 예측 예시')}</text>
          <text x="33" y="351">MAE</text>
          <text x="97" y="352" font-size="31" font-weight="700">5.96</text>
        </g>
        <text x="25" y="279" font-size="162" letter-spacing="-6" font-weight="720">46</text>
        <text x="${t('244', '237')}" y="277" font-size="${t('23', '29')}" font-weight="560">${t('guests', '명')}</text>
        <path d="${repeat(71, (i) => `M${34 + i * 4.9} 409v${i % 13 < 2 ? 38 : 32}`)}" stroke="${ink}" stroke-width="1.5"/>
        <path d="${repeat(28, (i) => `M${37 + ((i * 103) % 340)} 409v32`)}" stroke="${ink}" stroke-width="3.2"/>
      </g>
    </g>
    <g transform="translate(471 152) rotate(7 204 156)">
      <g class="scene-forecast" fill="${ink}">
        <rect width="410" height="314" rx="32" fill="#ebd7c9" y="4" filter="url(#@overlay)"/>
        <rect width="410" height="314" rx="32" fill="url(#@chart)"/>
        <text x="31" y="54" font-size="25" font-weight="660" letter-spacing="-.9">${t('Ridge regression', '릿지 회귀')}</text>
        <rect x="282" y="23" width="99" height="42" rx="21" fill="#ffe6da"/>
        <text x="332" y="51" text-anchor="middle" fill="#cf3610" font-size="21" font-weight="690">α 2.0</text>
        <path d="M32 97H378M32 144H378M32 191H378M32 238H378" stroke="#e7ded6" stroke-width="2" stroke-dasharray="5 5"/>
        ${bars.map((height, i) => `<rect class="scene-bar" x="${33 + i * 29.5}" y="${238 - height}" width="20" height="${height}" rx="8" fill="${i === 11 ? 'url(#@hot)' : '#ffb495'}"/>`).join('')}
        <path d="M43 196C76 193 88 166 119 166S169 139 193 143S236 119 271 136S325 98 367 94" fill="none" stroke="#c93204" stroke-width="6" stroke-linecap="round"/>
        <g class="scene-beacon"><circle cx="367" cy="94" r="20" fill="#ff572a" opacity=".2"/>
          <circle cx="367" cy="94" r="11" fill="#ff4614" stroke="#fff" stroke-width="4"/></g>
        <text x="32" y="281" font-size="22" font-weight="620">R² 0.6552</text>
        <text x="378" y="281" font-size="18" text-anchor="end" fill="#786c65">${t('Illustrative chart', '그래프 예시')}</text>
      </g>
    </g>`,
  animate(tl, q) {
    tl.to(
      q('.scene-receipt'),
      {
        y: -12,
        x: -8,
        rotation: -2,
        transformOrigin: 'center',
        duration: 2.4,
        repeat: 1,
        yoyo: true,
        ease: 'sine.inOut',
      },
      0,
    )
      .to(
        q('.scene-forecast'),
        {
          x: 19,
          y: 22,
          rotation: 2,
          transformOrigin: 'center',
          duration: 2.4,
          repeat: 1,
          yoyo: true,
          ease: 'sine.inOut',
        },
        0,
      )
      .to(
        q('.scene-bar'),
        {
          scaleY: 0.65,
          transformOrigin: 'center bottom',
          duration: 0.47,
          stagger: 0.085,
          ease: 'power1.inOut',
          repeat: 1,
          yoyo: true,
        },
        0.27,
      )
      .to(
        q('.scene-beacon'),
        { scale: 1.39, transformOrigin: 'center', duration: 0.46, yoyo: true, repeat: 3, ease: 'sine.inOut' },
        2.22,
      )
  },
}
