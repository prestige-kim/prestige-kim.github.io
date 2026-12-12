import { gradient, repeat, type Scene } from './art'

// The room uses a 160 × 100 grid. Coordinates stay integral to preserve hard pixel edges.
const colors: Record<string, string> = {
  x: '#100d27',
  d: '#2a204d',
  b: '#473376',
  v: '#8053cc',
  p: '#c588fc',
  l: '#fff5f2',
  a: '#9aeaff',
  c: '#65b8f3',
  s: '#fcad85',
  f: '#ffdbad',
  r: '#bf5770',
  o: '#ff9569',
  y: '#ffda85',
}

function sprite(x: number, y: number, rows: string[]) {
  const fills: Record<string, string> = {}
  rows.forEach((row, j) => {
    for (const run of row.matchAll(/([a-z])\1*/g)) {
      const key = run[1]
      fills[key] =
        (fills[key] || '') + `M${x + (run.index ?? 0)} ${y + j}h${run[0].length}v1h-${run[0].length}Z`
    }
  })
  return Object.entries(fills)
    .map(([color, path]) => `<path fill="${colors[color]}" d="${path}"/>`)
    .join('')
}

const head = sprite(
  26,
  34,
  [
    '........xxxxxxxxxxx.......',
    '......xxvvvvpppppppxx.....',
    '....xxbbbvvvvvvvpppppx....',
    '...xbdbbbbbbvvvvvvvvppx...',
    '..xbdbbbddddbbvvvbbvvvpx..',
    '..xdxbbddxdddbbbbbbvvvvpx.',
    '.xbxxddddxxxdddbdbbbbbvpx.',
    '.xdxxdddxxxxxdddddxddbbpx.',
    'xbdxxddxxxxxxxxdxxfxddbbx.',
    'xddxxxdxxxxxxxxxxfffxdxx..',
    'xdxxxeeeeexxxxssfffffffax.',
    'xxxxeaaaaaexxssffffffffax.',
    'xxxeaacccaexxssffffffffax.',
    'xxxecvbbbcexxrsffffffffax.',
    '.xxecbplbcexxrssfffffffax.',
    '.xxecbpvbcesssssoofffffax.',
    '..xecvbbbcesssssoofffffax.',
    '..xxeccccexxssssffffffax..',
    '...xxeeeeeexrssssfffffax..',
    '.....xxxxxrrrsssssssax....',
    '.......xrrrssrxxxxxxx.....',
  ].map((row) => row.replace(/e/g, 'x')),
)

const plant = sprite(3, 59, [
  '......c.....aa.',
  '...aa.cc...ac..',
  '...cc..c..ac...',
  '....cc.c..c..aa',
  'aa...ccc.c..ac.',
  '.acc..ccc..ac..',
  '...cc..c.cc....',
  '.....cccc......',
  '.......c.......',
  '...ppppppppp...',
  '...vvvvvvvvv...',
  '....bbbbbbb....',
  '....bbbbbbb....',
  '....ddddddd....',
])

function skyline() {
  return [29, 35, 18, 21, 27, 32, 17, 35, 24, 33, 30, 23, 29, 37, 25, 17]
    .map(
      (h, i) => `
    <g transform="translate(${10 * i} ${73 - h})">
      <path fill="${i % 3 === 0 ? '#3c337b' : '#312558'}" d="M0 0h10v${h}H0Z"/>
      <path fill="#604da2" d="M0 0h10v1H0Z"/>
      ${repeat(Math.floor(h / 4), (j) =>
        repeat(3, (k) =>
          (j * 41 + k * 17 + i * 3) % 7 < 3
            ? `<path d="M${1 + k * 3} ${j * 4 + 2}h1v2h-1Z" fill="${(j + k + i) % 4 ? '#896bdd' : '#ffc687'}"/>`
            : '',
        ),
      )}
    </g>`,
    )
    .join('')
}

const meter = (label: string, value: number, y: number, color: string) => `
  <g transform="translate(591 ${y})">
    <text fill="#ece1ff" font-size="23">${label}</text>
    ${repeat(11, (i) => `<rect x="${151 + 13 * i}" y="-18" width="9" height="21" fill="${i < value ? color : '#423957'}"/>`)}
  </g>`

export const lab: Scene = {
  artwork: () => `
    <defs>
      ${gradient('night', ['#130d2f', '#493a9b', '#ab71e3', '#ff9b99'])}
      ${gradient('wall', ['#19122f', '#312752'])}
    </defs>
    <g transform="scale(6)" shape-rendering="crispEdges">
      <rect width="160" height="100" fill="url(#@wall)"/>
      <rect width="160" height="66" fill="url(#@night)"/>
      ${repeat(52, (i) => `<path fill="${i % 2 ? '#dfbbff' : '#9387e2'}" d="M${(i * i * 79 + i * 23 + 5) % 160} ${(i * 13 + i * i * 11 + 8) % 43}h1v1h-1Z"/>`)}
      <path fill="#ffefca" d="M24 10h4v1h-2v2h-1v6h1v2h3v1h5v-1h2v2h-1v1h-2v1h-9v-1h-2v-2h-2v-2h-1v-5h1v-2h2v-2h2Z"/>
      <path class="scene-spark" fill="white" d="M41 14h1v2h2v1h-2v2h-1v-2h-2v-1h2ZM75 30h1v2h2v1h-2v2h-1v-2h-2v-1h2Z"/>
      <path fill="#9a69d3" d="M0 38h14v-2h5v-2h8v2h6v1h8v2H0ZM55 28h6v-1h8v-1h7v2h10v1H55Z"/>
      ${skyline()}
      <path fill="#191630" d="M0 0h160v3H0ZM7 0h3v66H7ZM56 0h3v66H56ZM148 0h4v66h-4ZM0 65h160v9H0Z"/>
      <path fill="#7856a5" d="M0 65h160v1H0ZM10 3h1v62h-1ZM59 3h1v62h-1Z"/>
      <path fill="#100d27" d="M0 73h160v27H0Z"/>
      <path fill="#f5a784" d="M0 73h160v2H0Z"/>
      <path fill="#693d6e" d="M0 75h160v3H0Z"/>
      <path fill="#35264d" d="M0 78h160v1H0ZM144 79h6v21h-6ZM73 79h4v21h-4Z"/>
      ${plant}
      <g>
        <path fill="#100d27" d="M75 68h11v5H75ZM59 46h24v20H73v5h5v2H65v-2h4v-5H59Z"/>
        <path fill="#574795" d="M62 46h21v1H62ZM82 47h1v19h-1ZM69 67h1v4h-1Z"/>
        <path fill="#8a6dc3" d="M60 47h20v17H60Z"/>
        <path fill="#211d43" d="M61 48h18v15H61Z"/>
        <path fill="#76deff" d="M62 50h7v1h-7ZM64 53h8v1h-8ZM64 59h5v1h-5Z"/>
        <path fill="#ffab9a" d="M64 55h10v1H64ZM67 57h9v1h-9Z"/>
        <path class="scene-prompt" fill="#eee3ff" d="M70 59h2v2h-2Z"/>
        <path fill="#685797" d="M45 71h16v2H45Z"/>
        <path fill="#ffcb98" d="M85 67h6v6h-6Zm6 1h2v3h-2Z"/>
        <path fill="#e97375" d="M85 68h5v5h-5Z"/>
        <path class="scene-steam" fill="#e5befb" d="M87 65h1v-2h-1v-2h1v-1h-2v4h1Z"/>
      </g>
      <path fill="#544080" d="M19 54h13v4h4v19h11v12H25V70h-6Z"/>
      <path fill="#100d27" d="M20 55h11v5h4v17h13v10H25V70h-5Z"/>
      <g class="scene-coder">
        <path fill="#19102d" d="M28 54h15v4h3v8h5v10h4v21H45V86H31V73h-4Z"/>
        <path fill="#7b55bf" d="M29 55h13v2h2v6h-2v12H27V59h2Z"/>
        <path fill="#443175" d="M26 61h12v3h-4v7h3v4H26Z"/>
        <path fill="#b07eec" d="M27 56h15v2h-5v1H27Z"/>
        ${head}
        <path class="scene-eye" fill="#17122b" d="M46 46h2v4h-2Z"/>
        <path fill="#393064" d="M35 62h6v5h4v6H35Z"/>
        <g class="scene-arm">
          <path fill="#b48bfc" d="M35 61h5v2h2v3h8v6H35Z"/>
          <path fill="#9367d4" d="M35 63h5v2h1v3h8v4H35Z"/>
          <path fill="#ffca94" d="M50 67h5v1h2v3h-7Z"/>
        </g>
      </g>
      <path fill="#141027" d="M18 65h8v17h19v6H34v8h9v3H21v-3h9v-8h-7V76h-5Z"/>
      <path fill="#574284" d="M18 65h4v13h2v5h21v2H23v-2h-2v-5h-3Z"/>
      <path fill="#312755" d="M87 99h65v1H87Z"/>
      <path fill="#291f49" d="M0 97h160v3H0Z"/>
      <path fill="#4c366b" d="M0 97h15v1H0ZM65 97h33v1H65ZM130 97h12v1h-12Z"/>
      <path fill="#09081a" d="M15 98h46v1H15ZM106 98h24v1h-24Z"/>
      <path fill="#835ba7" d="M45 94h10v1h4v2H45Z"/>
      <path fill="#e8b7ee" d="M45 97h14v1H45Z"/>
      <path fill="#584883" d="M82 79v5h2v3h2v1h9v-1h2v-3h2v-5h-1v4h-2v3H85v-3h-2v-4Z"/>
      <path fill="#382958" d="M108 81h18v17h-18Z"/>
      <path fill="#201835" d="M109 82h16v16h-16Z"/>
      <path fill="#a36dcd" d="M111 84h7v1h-7ZM111 86h11v1h-11Z"/>
      <path class="scene-prompt" fill="#85e9ff" d="M121 84h2v1h-2Z"/>
      <path fill="#514572" d="M111 92h11v1h-11ZM111 94h11v1h-11Z"/>
      <path fill="#a07bdf" d="M97 16H149V18H151V68H149V70H95V68H93V18H95V16Z"/>
      <path fill="#100e22" d="M95 17h54v2h1v48h-2v2H96v-2h-2V19h1Z"/>
      <path fill="#392952" d="M94 27h56v1H94Z"/>
      <path fill="#ff9279" d="M98 21h2v2h-2Z"/>
      <path fill="#ffe099" d="M102 21h2v2h-2Z"/>
      <path fill="#86e7d8" d="M106 21h2v2h-2Z"/>
    </g>
    <g class="scene-reel-mono" font-weight="550">
      <text x="672" y="141" fill="#cdb9fe" font-size="23">lab-monitor</text>
      ${meter('5h', 4, 215, '#ab87fe')}
      ${meter('Weekly', 7, 255, '#ab87fe')}
      ${meter('Context', 5, 295, '#ab87fe')}
      <path d="M591 319H885" stroke="#403751" stroke-width="2" stroke-dasharray="8 5"/>
      <text x="591" y="369" fill="#83f1e4" font-size="23">CPU</text>
      ${repeat(20, (i) => `<rect class="scene-activity" x="${674 + i * 10.5}" y="${378 - [12, 24, 18, 36, 28, 13, 11, 16, 29, 22][i % 10]}" width="7" height="${[12, 24, 18, 36, 28, 13, 11, 16, 29, 22][i % 10]}" fill="#83f1e4"/>`)}
    </g>`,
  animate(tl, q) {
    tl.to(q('.scene-arm'), { y: -1, duration: 0.15, repeat: 17, yoyo: true, ease: 'steps(1)' }, 0.25)
      .to(
        q('.scene-eye'),
        { scaleY: 0.25, transformOrigin: 'center', duration: 0.07, yoyo: true, repeat: 1 },
        1.13,
      )
      .to(
        q('.scene-coder'),
        { x: -4, y: 1, duration: 0.55, ease: 'steps(4)', yoyo: true, repeat: 1, repeatDelay: 0.7 },
        3,
      )
      .to(
        q('.scene-eye'),
        { scaleY: 0.25, transformOrigin: 'center', duration: 0.18, yoyo: true, repeat: 1, repeatDelay: 0.82 },
        3.25,
      )
      .to(q('.scene-prompt'), { opacity: 0, duration: 0.35, ease: 'steps(1)', repeat: 11, yoyo: true }, 0)
      .to(
        q('.scene-activity'),
        {
          scaleY: 0.34,
          transformOrigin: 'center bottom',
          duration: 0.31,
          stagger: { each: 0.046, repeat: 9, yoyo: true },
          ease: 'steps(4)',
        },
        0.23,
      )
      .to(q('.scene-steam'), { y: -4, opacity: 0, duration: 1.15, ease: 'steps(5)', repeat: 3 }, 0.16)
      .to(q('.scene-spark'), { opacity: 0.2, duration: 1.2, ease: 'steps(4)', repeat: 3, yoyo: true }, 0)
  },
}
