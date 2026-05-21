import type { NextConfig } from 'next';
import path from 'node:path';

/**
 * Webpack/Watchpack Windows'da driveroot system fayllarini (pagefile.sys,
 * DumpStack.log.tmp, hiberfil.sys, System Volume Information) lstat qila
 * olmaydi va EINVAL bilan crash bo'ladi. Bu module manifest'ni korrupt
 * qiladi → keyin chunklar 404 / __webpack_modules__[id] is not a function.
 *
 * Yechim: outputFileTracingRoot + watchOptions.ignored.
 */
const monorepoRoot = path.resolve(__dirname, '../..');

const config: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@edupulse/shared', '@edupulse/utils'],
  typedRoutes: false,

  // Monorepo root'ni aniq belgilash — Next traversal D:\ ga chiqib ketmaydi.
  outputFileTracingRoot: monorepoRoot,

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: 'localhost' },
    ],
  },

  experimental: {
    optimizePackageImports: ['lucide-react', '@tanstack/react-query', 'sonner'],
  },

  // Turbopack QASDDAN sozlanmaydi.
  //
  // Windows + monorepo + tez-tez fayl o'zgarishlari (papka o'chirish, modul rename)
  // Turbopack manifest generation'ini sindiradi → prerender-manifest.json,
  // pages-manifest.json fayllari yo'q xatosi → barcha sahifa 500.
  //
  // `next dev`'ni Webpack rejimida saqlash uchun (a) `--turbopack` flag YO'Q,
  // (b) bu yerda `turbopack: {}` bloki YO'Q. Next.js qisqa ogohlantirish beradi
  // ("Webpack is configured while Turbopack is not"), lekin u zararsiz.
  //
  // Production build (`next build`) har holda Webpack ishlatadi.
  webpack: (cfg, { dev }) => {
    if (dev) {
      cfg.watchOptions = {
        ...cfg.watchOptions,
        ignored: [
          '**/node_modules/**',
          '**/.next/**',
          '**/.git/**',
          '**/dist/**',
          '**/.turbo/**',
          // Windows root system files — root cause of EINVAL crashes
          '**/DumpStack.log.tmp',
          '**/pagefile.sys',
          '**/hiberfil.sys',
          '**/swapfile.sys',
          '**/System Volume Information/**',
          '**/$Recycle.Bin/**',
        ],
      };
    }
    return cfg;
  },
};

export default config;
