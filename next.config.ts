import type { NextConfig } from 'next';
import path from 'node:path';

/** Nobody may put these pages in a frame, and links out never carry the address they came from: guest links are private. */
const headers = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const config: NextConfig = {
  // The parent folder holds other projects with their own lockfiles; pin the root to this one.
  turbopack: { root: path.resolve(__dirname) },
  // The database driver loads a compiled file at run time, which a bundler cannot follow.
  serverExternalPackages: ['@libsql/client', 'libsql'],
  // The build packs every file it sees being read. Private working files and source stay behind.
  outputFileTracingExcludes: { '/*': ['./data/**/*', './src/**/*'] },
  poweredByHeader: false,
  headers: async () => [{ source: '/:path*', headers }],
};
export default config;
