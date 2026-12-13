// theme.ts — 화면 테마(라이트 · 다크). 두 페이지(index.html · about.html)가 함께 가져온다.
//   저장한 값이 있으면 그 값 · 없으면 운영체제의 설정(prefers-color-scheme) → <html data-theme="…">
//   색은 css/style.css 의 변수가 정한다 — 이 파일은 data-theme 하나만 바꾼다.
const THEME_KEY = 'job-board.theme';
type Theme = 'light' | 'dark';

function isTheme(v: unknown): v is Theme {
  return v === 'light' || v === 'dark';
}

function current(): Theme {
  const saved = localStorage.getItem(THEME_KEY);
  if (isTheme(saved)) {
    return saved;
  }
  if (matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

const button = document.querySelector<HTMLButtonElement>('#theme');

function apply(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  if (button !== null) {
    button.textContent = theme === 'dark' ? '라이트' : '다크';
  }
}

apply(current());

button?.addEventListener('click', () => {
  const next: Theme = current() === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  apply(next);
});
