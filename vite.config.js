import { defineConfig } from 'vite'
import { cards, experience, contact } from './src/content.js'
import data from './src/data/github.json' with { type: 'json' }

export default defineConfig({
  server: { watch: { ignored: ['**/work/**', '**/outputs/**'] } },
  plugins: [
    {
      name: 'prerender-public-profile',
      apply: 'build',
      transformIndexHtml(html) {
        return html
          .replace('<div id="cards"></div>', () => `<div id="cards">${cards(data, 'ko')}</div>`)
          .replace(
            'id="experience"></section>',
            () => `id="experience">${experience(data, 'ko')}</section>`,
          )
          .replace('id="contact"></footer>', () => `id="contact">${contact(data, 'ko')}</footer>`)
      },
    },
  ],
})
