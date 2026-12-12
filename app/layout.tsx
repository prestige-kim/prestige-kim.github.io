import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './globals.css'

const title = '김명성 · Myeongseong Kim — AI Developer'
const description =
  'AI 개발자 김명성의 포트폴리오. 머신러닝, 컴퓨터 비전, macOS 앱 프로젝트와 연구, GitHub 활동을 살펴보세요.'
export const metadata: Metadata = {
  metadataBase: new URL('https://prestige-kim.github.io/'),
  title,
  description,
  alternates: { canonical: '/' },
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    title,
    description,
    url: '/',
    locale: 'ko_KR',
    alternateLocale: ['en_US'],
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Myeongseong Kim · AI Developer' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og.png'] },
}
export const viewport: Viewport = { themeColor: '#f7f6f2' }

const profilePage = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: 'https://prestige-kim.github.io/',
  mainEntity: {
    '@type': 'Person',
    name: '김명성',
    alternateName: 'Myeongseong Kim',
    jobTitle: 'AI Developer',
    url: 'https://prestige-kim.github.io/',
    sameAs: [
      'https://github.com/prestige-kim',
      'https://www.linkedin.com/in/myeongseong-kim-b87038402',
      'https://drum-computer.tistory.com/',
    ],
    knowsAbout: ['Machine learning', 'Computer vision', 'Time series forecasting', 'macOS'],
  },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePage) }}
        />
        {children}
      </body>
    </html>
  )
}
