const paths = {
  globe:
    '<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4.2" ry="9.6"/><path d="M2.5 12h19"/>',
  chevron: '<path d="m5 9 7 7 7-7"/>',
  'up-right': '<path d="M5 19 19 5M5 5h14v14"/>',
  right: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  down: '<path d="M12 2v19m-6-6 6 6 6-6"/>',
  up: '<path d="M12 22V3m-6 6 6-6 6 6"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>',
  github:
    '<path fill="currentColor" stroke="none" d="M12 .5A11.8 11.8 0 0 0 8.27 23.51c.59.11.8-.25.8-.57v-2.22c-3.28.72-3.98-1.4-3.98-1.4-.54-1.36-1.31-1.72-1.31-1.72-1.07-.73.08-.72.08-.72 1.18.08 1.81 1.21 1.81 1.21 1.05 1.81 2.76 1.29 3.43.99.11-.77.41-1.29.75-1.59-2.62-.3-5.37-1.31-5.37-5.83 0-1.29.46-2.34 1.21-3.17-.12-.3-.52-1.5.12-3.13 0 0 .99-.32 3.25 1.21a11.1 11.1 0 0 1 5.91 0c2.25-1.53 3.24-1.21 3.24-1.21.65 1.63.24 2.83.12 3.13.76.83 1.21 1.88 1.21 3.17 0 4.53-2.76 5.52-5.39 5.82.43.37.8 1.09.8 2.2v3.26c0 .32.22.69.81.57A11.8 11.8 0 0 0 12 .5Z"/>',
  linkedin:
    '<path stroke="none" fill="currentColor" fill-rule="evenodd" d="M3.3 1.5h17.4a1.8 1.8 0 0 1 1.8 1.8v17.4a1.8 1.8 0 0 1-1.8 1.8H3.3a1.8 1.8 0 0 1-1.8-1.8V3.3a1.8 1.8 0 0 1 1.8-1.8ZM4.7 9.4v10h3.1v-10Zm1.6-5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 1 0 0-3.6ZM10 9.4v10h3.1v-5c0-1.34.27-2.59 1.88-2.59 1.57 0 1.63 1.46 1.63 2.7v4.89h3.11v-5.5c0-2.73-.57-4.78-3.73-4.78-1.52 0-2.55.84-2.97 1.64V9.4Z"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="3.5"/>',
  play: '<path fill="currentColor" d="m7 4 12 8-12 8Z"/>',
  repo: '<path d="M5 18V5a2.5 2.5 0 0 1 2.5-2.5H20V21H7.5a2.5 2.5 0 1 1 0-5H20M9 7v4"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 6 6"/>',
  fork: '<circle cx="6" cy="5" r="2.4"/><circle cx="18" cy="5" r="2.4"/><circle cx="12" cy="19" r="2.4"/><path d="M6 7.5v2Q6 12 12 12t6-2.5v-2M12 12v4"/>',
  star: '<path d="m12 2 3 6.4 7 1-5 4.9 1.15 6.95L12 18 5.85 21.25 7 14.3l-5-4.9 7-1Z"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  check: '<path d="m3 12 6 6L21 5"/>',
}
export const icon = (name, size = 19) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`
