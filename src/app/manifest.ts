import type { MetadataRoute } from 'next';

/**
 * The installable app's identity. Served by Next at /manifest.webmanifest with
 * the right content type, so Chrome and Safari read it without a proxy.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'عروض الشرقية — عروض وخصومات محلية',
    short_name: 'عروض الشرقية',
    description: 'كل عروض وخصومات المتاجر والمطاعم في محافظتك، في مكان واحد.',
    lang: 'ar',
    dir: 'rtl',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#fffdf9',
    theme_color: '#0f6b58',
    categories: ['shopping', 'food'],
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
