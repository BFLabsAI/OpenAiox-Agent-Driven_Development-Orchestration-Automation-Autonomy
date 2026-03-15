import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const brolian = localFont({
  src: '../../public/fonts/Brolian-Black.ttf',
  weight: '900',
  style: 'normal',
  display: 'swap',
  variable: '--font-brolian',
})

export const metadata: Metadata = {
  title: {
    default: 'Diagnostico de IA Aplicada | BF Labs',
    template: '%s | BF Labs',
  },
  description: 'Descubra como a Inteligencia Artificial pode transformar sua empresa. Faca um diagnostico gratuito e receba um plano de acao personalizado para implementar IA no seu negocio.',
  keywords: ['inteligencia artificial', 'IA', 'diagnostico', 'transformacao digital', 'automacao', 'BF Labs'],
  authors: [{ name: 'BF Labs' }],
  creator: 'BF Labs',
  publisher: 'BF Labs',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://bflabs.com.br'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Diagnostico de IA Aplicada | BF Labs',
    description: 'Descubra como a Inteligencia Artificial pode transformar sua empresa. Faca um diagnostico gratuito e receba um plano de acao personalizado.',
    url: 'https://bflabs.com.br',
    siteName: 'BF Labs',
    locale: 'pt_BR',
    type: 'website',
    images: [
      {
        url: '/images/og-image.png',
        width: 1200,
        height: 630,
        alt: 'BF Labs - Diagnostico de IA Aplicada',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Diagnostico de IA Aplicada | BF Labs',
    description: 'Descubra como a Inteligencia Artificial pode transformar sua empresa.',
    images: ['/images/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${brolian.variable}`} suppressHydrationWarning>
      <head>
        {/* Preload da fonte Brolian para headlines */}
        <link
          rel="preload"
          href="/fonts/Brolian-Black.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
      </head>
      <body className={`${inter.className} antialiased`}>
        {children}
      </body>
    </html>
  )
}
