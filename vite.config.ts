import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [
      {
        name: 'copy-static-invitation-files',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, 'dist');
          if (!fs.existsSync(distDir)) {
            return;
          }
          for (const file of ['style.css', 'script.js', 'config.js']) {
            const srcFile = path.resolve(rootDir, file);
            if (fs.existsSync(srcFile)) {
              fs.copyFileSync(srcFile, path.resolve(distDir, file));
            }
          }
          const imagesDir = path.resolve(rootDir, 'images');
          if (fs.existsSync(imagesDir)) {
            fs.cpSync(imagesDir, path.resolve(distDir, 'images'), {
              recursive: true,
              force: true,
            });
          }
        },
      },
    ],
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
