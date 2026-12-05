// Lighthouse CI on the built site (lighthouserc.cjs). Needs `pnpm build`
// first. Uses CHROME_PATH when set; on Windows without it, Microsoft Edge
// (Chromium), so no browser download is needed locally.
//
//   pnpm test:lighthouse [-- lhci args]

import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const env = { ...process.env };
if (!env.CHROME_PATH && process.platform === 'win32') {
  const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
  if (edge) env.CHROME_PATH = edge;
}
if (!existsSync('dist/client/en/index.html')) throw new Error('No build in dist/ — run `pnpm build` first');
execSync(`pnpm exec lhci autorun --config=lighthouserc.cjs ${process.argv.slice(2).join(' ')}`, { stdio: 'inherit', env });
