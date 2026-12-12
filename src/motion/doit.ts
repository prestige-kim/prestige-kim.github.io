import { gradient, shadow, type Scene } from './art'

export const doit: Scene = {
  artwork: (t) => `
    <defs>
      ${gradient('noir', ['#030306', '#151419'])}
      ${shadow('notch', '#080424', 0.43, 18, 21)}
      ${shadow('pointer', '#171324', 0.5, 5, 4)}
    </defs>
    <image href="/scenes/iris.webp" width="960" height="600"/>
    <path d="M0 0H960V54H0Z" fill="#ede4ff" fill-opacity=".55"/>
    <path d="M0 0H960V7H0Z" fill="#030306"/>
    <g font-size="21" font-weight="580" fill="#20192f">
      <text x="26" y="38" font-weight="760">DoIt</text>
      <text x="95" y="38">${t('File', '파일')}</text>
      <text x="909" y="38" text-anchor="middle">9:41</text>
      <path d="M794 26q13-13 26 0m-21 5q8-8 16 0m-11 5q3-3 6 0" stroke="#20192f" stroke-linecap="round" stroke-width="3" fill="none"/>
      <rect x="828" y="22" width="33" height="16" rx="4" fill="none" stroke="#20192f" stroke-width="1.8"/>
      <rect x="831" y="25" width="25" height="10" rx="2"/><rect x="863" y="27" width="2" height="6" rx="1"/>
    </g>
    <g filter="url(#@notch)">
      <path d="M163 5H797Q772 5 772 29V415Q772 466 720 466H240Q188 466 188 415V29Q188 5 163 5" fill="url(#@noir)"/>
    </g>
    <circle cx="480" cy="27" r="11" fill="#0e0d12"/>
    <circle cx="480" cy="27" r="6.5" fill="#181b2a"/>
    <circle cx="478" cy="25" r="2" fill="#363753"/>
    <g font-weight="550" font-size="26" fill="#f9f9fb">
      <text x="225" y="88" font-size="34" font-weight="730" letter-spacing="-1.3">DoIt</text>
      <text x="315" y="87" font-size="21" fill="#b4b2bb">${t('Mon, Nov 9', '11/9 (월)')}</text>
      <g stroke="#dedee3" stroke-width="2.5" fill="none" stroke-linejoin="round" stroke-linecap="round">
        <rect x="601" y="65" width="27" height="25" rx="5"/>
        <path d="M601 73h27m-20-12v7m13-7v7M670 66h-11q-4 0-4 4v15q0 5 5 5h15q5 0 5-5v-9M666 80l1-5 13-13 4 4-13 13z"/>
        <circle cx="721" cy="76" r="5"/><circle cx="721" cy="76" r="11" stroke-width="5" stroke-dasharray="5 4"/>
      </g>
      <rect x="222" y="113" width="515" height="58" rx="16" fill="#212126"/>
      <path d="M242 142h20m-10-10v20" stroke="#c7c7cc" stroke-width="2.5" stroke-linecap="round"/>
      <text x="280" y="150" font-size="23" fill="#a5a5aa">${t('Add a task…', '할 일 추가…')}</text>
      <text x="689" y="149" text-anchor="end" font-size="20" fill="#c0c0c7">${t('Today', '오늘')}</text>
      <path d="M702 139l6 6 6-6" fill="none" stroke="#a5a5aa" stroke-width="2.5"/>
      <g font-size="21" font-weight="650">
        <text x="229" y="216" fill="#86b2fe">${t('LMS assignments', 'LMS 과제')}</text>
        <text x="229" y="357" fill="#6fdca7">${t('My tasks', '내 할 일')}</text>
      </g>
      <path d="M225 317H734" stroke="#343338" stroke-width="1.5"/>
      <circle cx="244" cy="265" r="15" fill="none" stroke="#6e9bff" stroke-width="3"/>
      <text x="283" y="261">${t('Regression report', '회귀 분석 보고서')}</text>
      <text x="283" y="290" font-size="20" fill="#aaaab3">${t('Statistics', '통계학')}</text>
      <text x="729" y="274" text-anchor="end" font-size="23" font-weight="650" fill="#fe826e">D-Day</text>
      <circle cx="244" cy="404" r="15" fill="none" stroke="#797981" stroke-width="3"/>
      <g class="scene-complete" opacity="0">
        <circle cx="244" cy="404" r="17" fill="#3fbf7f"/>
        <path d="M236 404l6 6 11-13" fill="none" stroke="white" stroke-linecap="round" stroke-width="3.7" stroke-linejoin="round"/>
      </g>
      <g class="scene-task">
        <text x="283" y="413">${t('Prepare team slides', '팀 발표 준비')}</text>
        <text x="729" y="412" text-anchor="end" font-size="23" fill="#b6b5be">D-1</text>
      </g>
      <path class="scene-strike" d="M280 405H${t('538', '424')}" stroke="#adadb3" stroke-width="2.5" opacity="0"/>
    </g>
    <g transform="translate(684 472)">
      <g class="scene-pointer"><path d="M0 0L3 61 18 45 30 70 43 63 31 39 52 38Z" fill="#090a0c" stroke="#fff" stroke-width="4.5" stroke-linejoin="round" filter="url(#@pointer)"/></g>
    </g>`,
  animate(tl, q) {
    tl.to(q('.scene-pointer'), { x: -435, y: -63, duration: 1.15, ease: 'power3.inOut' }, 0.14)
      .to(q('.scene-pointer'), { scale: 0.82, duration: 0.14, yoyo: true, repeat: 1 }, 1.25)
      .to(q('.scene-complete'), { opacity: 1, duration: 0.12 }, 1.38)
      .fromTo(
        q('.scene-complete'),
        { scale: 0.38, transformOrigin: 'center' },
        { scale: 1, ease: 'back.out(2.3)', duration: 0.45 },
        1.38,
      )
      .to(q('.scene-task'), { opacity: 0.48, duration: 0.3 }, 1.42)
      .fromTo(q('.scene-strike'), { scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4 }, 1.45)
      .to(q('.scene-pointer'), { x: 0, y: 0, duration: 1.14, ease: 'power2.inOut' }, 1.86)
      .to(q('.scene-complete,.scene-strike'), { opacity: 0, duration: 0.45 }, 4.35)
      .to(q('.scene-task'), { opacity: 1, duration: 0.45 }, 4.35)
  },
}
