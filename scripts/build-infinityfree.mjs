import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const htdocsDir = path.join(rootDir, 'infinityfree', 'htdocs');

console.log('1/3 Building ZSFilm Production frontend in InfinityFree PHP mode (VITE_BACKEND_MODE=php)...');
execSync('npx vite build', {
  cwd: rootDir,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_BACKEND_MODE: 'php',
  },
});

if (!fs.existsSync(distDir)) {
  throw new Error('Build output directory (dist/) was not generated.');
}

console.log('2/3 Preparing infinityfree/htdocs/ while preserving api/, uploads/, and .htaccess...');
fs.mkdirSync(htdocsDir, { recursive: true });
fs.mkdirSync(path.join(htdocsDir, 'uploads', 'media'), { recursive: true });
fs.mkdirSync(path.join(htdocsDir, 'uploads', 'private'), { recursive: true });

// Remove stale compiled frontend files without touching api/, uploads/, or .htaccess
const preserved = new Set(['api', 'uploads', '.htaccess']);
for (const entry of fs.readdirSync(htdocsDir)) {
  if (preserved.has(entry)) continue;
  fs.rmSync(path.join(htdocsDir, entry), { recursive: true, force: true });
}

console.log('3/3 Copying compiled SPA files into infinityfree/htdocs/...');
fs.cpSync(distDir, htdocsDir, { recursive: true });

console.log('\nDone! InfinityFree deployment folder is ready at: infinityfree/htdocs/');
console.log('Next: Copy infinityfree/config.example.php -> infinityfree/htdocs/api/config.php, fill in MySQL credentials, and upload infinityfree/htdocs/ to your hosting htdocs/ folder.');
