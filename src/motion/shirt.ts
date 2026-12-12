import { gradient, repeat, shadow, type Scene } from './art'

const features = [
  [271, 210],
  [386, 186],
  [92, 237],
  [149, 280],
  [402, 283],
  [462, 330],
  [401, 337],
  [502, 383],
  [174, 474],
  [451, 437],
]

export const shirt: Scene = {
  artwork: (t) => `
    <defs>
      ${gradient('ice', ['#e5f1ff', '#a4bbfa', '#6881d2'], 'x1="0" x2="1" y2="1"')}
      ${gradient('laser', ['#74f3ff00', '#32e1ff60', '#a3feffbb'])}
      ${shadow('lift', '#243d86', 0.43, 20, 24)}
      ${shadow('match', '#183068', 0.25, 14, 13)}
    </defs>
    <rect width="960" height="600" fill="url(#@ice)"/>
    <g transform="translate(311 408) rotate(-8)">
      <image href="/scenes/varsity.webp" x="-400" y="-400" width="800" height="800" filter="url(#@lift)"/>
    </g>
    <g fill="none" stroke="#113db2">
      <rect x="72" y="144" width="493" height="394" rx="12" stroke-opacity=".54" stroke-width="2"/>
      <path stroke-width="7" d="M72 193v-37q0-12 12-12h37m395 0h37q12 0 12 12v37M72 489v37q0 12 12 12h37m395 0h37q12 0 12-12v-37"/>
    </g>
    <rect x="69" y="97" width="134" height="42" rx="8" fill="#123daa"/>
    <text class="scene-reel-mono" x="86" y="126" font-size="22" fill="white" font-weight="600">ID · 01</text>
    <g class="scene-scan" opacity="0">
      <rect x="76" y="80" width="485" height="64" fill="url(#@laser)"/>
      <path d="M76 144H561" stroke="white" stroke-width="4"/>
    </g>
    ${features
      .map(
        ([x, y]) => `<g class="scene-point">
      <circle cx="${x}" cy="${y}" r="8" fill="#002b97" stroke="#fff" stroke-width="2"/>
      <circle cx="${x}" cy="${y}" r="4.5" fill="#83fffa"/>
    </g>`,
      )
      .join('')}
    <path d="M566 350h130" stroke="white" stroke-width="3" stroke-dasharray="7 5"/>
    <circle cx="565" cy="350" r="9" stroke="white" stroke-width="3" fill="#113db2"/>
    <g transform="translate(787 300)">
      ${repeat(
        3,
        (i) => `<g transform="translate(0 ${(i - 1) * 189})">
        <g class="scene-${i === 1 ? 'selected' : 'option'}">
          <rect x="-100" y="-84" width="200" height="168" rx="28" fill="#f0f6ff" opacity="${i === 1 ? 1 : 0.64}" filter="url(#@match)"/>
          <image href="/scenes/${['navy', 'varsity', 'stripe'][i]}.webp" width="146" height="146" x="-73" y="-73"/>
          <rect x="-100" y="-84" width="200" height="168" rx="28" fill="none" stroke="${i === 1 ? '#1347dc' : '#effaff'}" stroke-width="${i === 1 ? 6 : 2}"/>
          ${
            i === 1
              ? `<g>
            <rect x="-129" y="42" width="156" height="48" rx="24" fill="#1347dc"/>
            <path d="M-110 65l8 8 14-16" fill="none" stroke="white" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
            <text x="-35" y="74" text-anchor="middle" fill="white" font-size="23" font-weight="640">${t('Match', '일치')}</text>
          </g>`
              : ''
          }
        </g>
      </g>`,
      )}
    </g>`,
  animate(tl, q) {
    tl.to(q('.scene-scan'), { opacity: 1, duration: 0.2 }, 0.7)
      .to(q('.scene-scan'), { y: 390, ease: 'power1.inOut', duration: 1.7 }, 0.7)
      .to(q('.scene-scan'), { opacity: 0, duration: 0.23 }, 2.14)
      .to(
        q('.scene-point'),
        { scale: 1.52, transformOrigin: 'center', stagger: 0.075, duration: 0.26, repeat: 1, yoyo: true },
        1.15,
      )
      .to(
        q('.scene-selected'),
        {
          scale: 1.105,
          transformOrigin: 'center',
          duration: 0.55,
          ease: 'back.out(1.6)',
          repeat: 1,
          repeatDelay: 1.05,
          yoyo: true,
        },
        2.26,
      )
      .to(
        q('.scene-option'),
        { opacity: 0.53, duration: 0.48, repeat: 1, repeatDelay: 1.2, yoyo: true },
        2.26,
      )
  },
}
