export type Localize = (en: string, ko: string) => string
export type Scene = {
  artwork: (t: Localize) => string
  animate: (timeline: gsap.core.Timeline, target: (selector: string) => Element[]) => void
}

export const repeat = (count: number, fn: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => fn(i)).join('')

export const gradient = (id: string, colors: string[], axis = 'x2="0" y2="1"') =>
  `<linearGradient id="@${id}" ${axis}>${colors
    .map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`)
    .join('')}</linearGradient>`

export const shadow = (id: string, color: string, opacity: number, y: number, blur: number) =>
  `<filter id="@${id}" x="-60%" y="-60%" width="220%" height="240%" color-interpolation-filters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation="${blur}"/>
    <feOffset dy="${y}" result="blur"/>
    <feFlood flood-color="${color}" flood-opacity="${opacity}"/>
    <feComposite in2="blur" operator="in"/>
    <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`
