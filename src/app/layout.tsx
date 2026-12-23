import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import localFont from 'next/font/local';
import { ThemeProvider } from '@/context/ThemeContext';
import { CatalogProvider } from '@/context/CatalogContext';
import { getCatalog } from '@/lib/catalog';
import { AppShell } from '@/components/layout/AppShell';
import './globals.css';

  const plusJakartaSans = localFont({
    src: './fonts/plus-jakarta-sans-latin.woff2',
    weight: '200 800',
    variable: '--font-plus-jakarta',
    display: 'swap',
  });

    const outfit = localFont({
      src: './fonts/outfit-latin.woff2',
      weight: '100 900',
      variable: '--font-outfit',
      display: 'swap',
    });

      const spaceGrotesk = localFont({
        src: './fonts/space-grotesk-latin.woff2',
        weight: '300 700',
        variable: '--font-space-grotesk',
        display: 'swap',
      });

      export const viewport: Viewport = {
        themeColor: '#7A0C2E',
        width: 'device-width',
        initialScale: 1,
      };

      export const metadata: Metadata = {
        metadataBase: new URL('https://imart-devices.tech'),
        title: {
          default: 'iMart Devices - Premium iPhones, Smartphones & Trade-In Store Lagos',
          template: '%s | iMart Devices',
        },
        description:
          'Shop Brand New & UK-Used iPhones, Samsung Galaxy, Google Pixels and swap your device with instant valuation. Computer Village delivered to your screen.',
        keywords: [
          'iPhone Lagos',
          'UK Used iPhone Computer Village',
          'Buy iPhone 15 Pro Max Lagos',
          'Buy iPhone 16 Lagos',
          'Phone Swap Trade-In Nigeria',
          'Samsung Galaxy Lagos',
          'MacBook M2 M3 Lagos',
          'iMart Devices',
        ],
        authors: [{ name: 'iMart Devices' }],
        creator: 'iMart Devices',
        publisher: 'iMart Devices',
        formatDetection: {
          telephone: true,
          address: true,
          email: true,
        },
        icons: {
          icon: '/favicon.svg',
          apple: '/icon-192x192.png',
        },
        manifest: '/manifest.json',
        appleWebApp: {
          capable: true,
          statusBarStyle: 'black-translucent',
          title: 'iMart Devices',
        },
        openGraph: {
          type: 'website',
          locale: 'en_NG',
          url: 'https://imart-devices.tech',
          siteName: 'iMart Devices',
          title: 'iMart Devices - Premium iPhones, Smartphones & Trade-In Store Lagos',
          description:
            'Shop Brand New & UK-Used iPhones, Samsung Galaxy, Pixels and swap your device with instant valuation. Computer Village delivered to your screen.',
          images: [
            {
              url: '/og-image.jpg',
              width: 1200,
              height: 630,
              alt: 'iMart Devices - gadgets you can trust',
            },
          ],
        },
        twitter: {
          card: 'summary_large_image',
          title: 'iMart Devices - Premium iPhones, Smartphones & Trade-In Store',
          description:
            'Shop Brand New & UK-Used iPhones, Samsung Galaxy, Pixels and swap your device with instant valuation.',
          images: ['/og-image.jpg'],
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
      };

      export default async function RootLayout({
        children,
      }: {
        children: React.ReactNode;
      }) {
      const products = await getCatalog();
      const localBusinessSchema = {
        '@context': 'https://schema.org',
        '@type': 'ElectronicsStore',
        name: 'iMart Devices',
        description:
          'Retailer of Brand New & UK-Used iPhones, Samsung Galaxy, Google Pixel smartphones, MacBooks, and trade-in device swap services in Lagos, Nigeria.',
        url: 'https://imart-devices.tech',
        telephone: '+2348136344061',
        priceRange: '₦₦ - ₦₦₦₦',
        image: 'https://imart-devices.tech/og-image.jpg',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Ikeja',
          addressRegion: 'Lagos',
          addressCountry: 'NG',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 6.5964,
          longitude: 3.3424,
        },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
            ],
            opens: '08:30',
            closes: '18:30',
          },
        ],
        sameAs: [
          'https://instagram.com/imartdevices',
          'https://twitter.com/imartdevices',
        ],
      };

      return(
    <html
      lang = "en"
      className = {`${plusJakartaSans.variable} ${outfit.variable} ${spaceGrotesk.variable} antialiased bg-white dark:bg-black`}
      suppressHydrationWarning
      >
      <head>
        {/* Check if splash was already shown in this active browser session to prevent flash on reload */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem('imart_splash_seen')){document.documentElement.classList.add('splash-dismissed')}}catch(_){}`,
          }}
        />
      </head>
      <body
        className="bg-white text-slate-900 dark:bg-black dark:text-slate-100 antialiased selection:bg-rose-800 selection:text-white transition-colors duration-200 min-h-screen"
        suppressHydrationWarning
      >
        <Script
          id="schema-local-business"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessSchema),
          }}
        />
        {/* OneSignal Web Push SDK: loaded after hydration so it is ready before prompts are clicked */}
        <Script
          src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"
          strategy="afterInteractive"
        />
        <Script
          id="onesignal-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.OneSignalDeferred = window.OneSignalDeferred || [];
              OneSignalDeferred.push(async function(OneSignal) {
                try {
                  await OneSignal.init({
                    appId: "870c9e13-6e98-4b92-bd3e-6ccd86c65f8c",
                    allowLocalhostAsSecureOrigin: true,
                  });

                  // If permission is already granted in the browser, register subscription with OneSignal backend
                  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
                    if (OneSignal.User && OneSignal.User.PushSubscription) {
                      await OneSignal.User.PushSubscription.optIn();
                    }
                  }

                  // Listen for permission change events
                  if (OneSignal.Notifications && OneSignal.Notifications.addEventListener) {
                    OneSignal.Notifications.addEventListener('permissionChange', async function(permission) {
                      if (permission) {
                        try {
                          await OneSignal.User.PushSubscription.optIn();
                        } catch (e) {}
                      }
                    });
                  }
                } catch (err) {
                  console.info('OneSignal Web SDK notice:', err?.message || err);
                }
              });
            `,
          }}
        />
        <ThemeProvider>
          <CatalogProvider products={products}><AppShell>{children}</AppShell></CatalogProvider>
        </ThemeProvider>
      </body>
    </html >
  );
}
