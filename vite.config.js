// vite.config.js — 개발 서버의 주소 · 배포할 파일을 만드는 방법
import { defineConfig } from 'vite';

export default defineConfig({
  // 배포한 주소는 사이트의 아래 폴더(…github.io/job-board-ts/)다 — 묶은 파일의 주소를 이 문서 기준으로 작성한다
  base: './',
  server: { host: '127.0.0.1', port: 5500, strictPort: true },
  build: {
    outDir: 'docs', // GitHub Pages 가 제공하는 폴더
    rollupOptions: { input: ['index.html', 'about.html'] },
  },
});
