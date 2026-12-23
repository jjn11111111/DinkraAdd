import React from "react"
import type { Metadata, Viewport } from 'next'
import { Bebas_Neue, Jost, Oswald } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { AuthProvider } from '@/components/auth-provider'
import { StableUiRoot } from '@/components/stable-ui-root'
import { StudioAccessProvider } from '@/components/studio-access-provider'
import { AuthReturnRedirect } from '@/components/auth-return-redirect'
import { SupabaseRuntimeConfig } from '@/components/supabase-runtime-config'
import { CANONICAL_SITE_URL, FUSION_HEADLINE, FUSION_TAGLINE, SITE_NAME } from '@/lib/site-brand'
import { getConfiguredSiteOrigin, getCanonicalSiteOrigin } from '@/lib/site-config'

const bebasNeue = Bebas_Neue({ 
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-bebas"
});

const oswald = Oswald({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-oswald"
});

/** Geometric sans for long-form / AI panels — mid-century tone without serif script */
const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jost",
});

const siteUrl =
  getConfiguredSiteOrigin() ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : getCanonicalSiteOrigin());

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${SITE_NAME} | ${FUSION_HEADLINE}`,
  description: FUSION_TAGLINE,
  alternates: {
    canonical: CANONICAL_SITE_URL,
  },
  openGraph: {
    title: `${SITE_NAME} | Tarot + Adinkra`,
    description: FUSION_HEADLINE,
    url: CANONICAL_SITE_URL,
    siteName: SITE_NAME,
    type: "website",
  },
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#07060d',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const stableUi = process.env.NEXT_PUBLIC_ADINKRAROTA_STABLE_UI !== "0";
  return (
    <html lang="en" className="dark" {...(stableUi ? { "data-stable-ui": "1" } : {})}>
      <body className={`${bebasNeue.variable} ${oswald.variable} ${jost.variable} font-sans antialiased`}>
        <SupabaseRuntimeConfig />
        <StableUiRoot />
        <AuthReturnRedirect />
        <AuthProvider>
          <StudioAccessProvider>{children}</StudioAccessProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  )
}
