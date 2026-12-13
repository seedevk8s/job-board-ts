/*
 * main.ts — 파일을 연결하고 이벤트를 처리한다(고객 문의 관리의 main.ts 와 같은 구조).
 *
 *   main.ts ─┬─ data.ts      지원 데이터와 함수(DOM 없음)
 *            ├─ storage.ts   저장 · 읽기 ─┐
 *            ├─ api.ts       준비된 응답 ─┴─ validate.ts  밖에서 온 값의 확인
 *            ├─ render.ts    배열 → 화면 ─── dom.ts       요소 찾기
 *            ├─ theme.ts     화면 테마(about.html 도 가져온다)
 *            └─ types.ts     타입과 정해진 값(STAGES · ROLES · PRIORITIES)
 */
import { STAGES } from './types';
import type { Assist, Job } from './types';
import { addJob, removeJob, stepStage, updateJob } from './data';
import { load, save, clear } from './storage';
import { render } from './render';
import { loadSeed, askAssist } from './api';
import { getElement } from './dom';
import { isDateText, isPriority, isRole } from './validate';
import './theme';

let jobs: Job[] = [];
let assist: Record<number, Assist> = {};

const form = getElement<HTMLFormElement>('#form');
const companyInput = getElement<HTMLInputElement>('#form [name=company]');
const positionInput = getElement<HTMLInputElement>('#form [name=position]');
const roleSelect = getElement<HTMLSelectElement>('#form [name=role]');
const deadlineInput = getElement<HTMLInputElement>('#form [name=deadline]');
const noteInput = getElement<HTMLTextAreaElement>('#form [name=note]');
const board = getElement<HTMLDivElement>('#board');
const errorBox = getElement<HTMLParagraphElement>('#error');
const resetButton = getElement<HTMLButtonElement>('#reset');
const stateBox = getElement<HTMLParagraphElement>('#state');

function setItems(items: Job[]): void {
  jobs = items;
  save(items);
  render(items, assist);
}

function idOf(target: HTMLElement): number | null {
  const card = target.closest<HTMLElement>('.card');
  return card === null ? null : Number(card.dataset.id);
}

board.addEventListener('click', async (e) => {
  if (!(e.target instanceof HTMLButtonElement)) {
    return;
  }
  const id = idOf(e.target);
  const j = jobs.find((x) => x.id === id);
  if (id === null || j === undefined) {
    return;
  }
  if (e.target.matches('.del')) {
    setItems(removeJob(jobs, id));
  }
  if (e.target.matches('.prev, .next')) {
    const step = e.target.matches('.next') ? 1 : -1;
    setItems(updateJob(jobs, id, { stage: stepStage(j.stage, step, STAGES) }));
  }
  if (e.target.matches('.ai')) {
    try {
      assist = { ...assist, [id]: await askAssist(j) };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      assist = { ...assist, [id]: { error: `요청하지 못했습니다 — ${message}` } };
    }
    render(jobs, assist);
  }
});

board.addEventListener('change', (e) => {
  if (!(e.target instanceof HTMLSelectElement) || !e.target.matches('.priority')) {
    return;
  }
  const id = idOf(e.target);
  const value = e.target.value;
  if (id !== null && isPriority(value)) {
    setItems(updateJob(jobs, id, { priority: value }));
  }
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const company = companyInput.value.trim();
  const position = positionInput.value.trim();
  const role = roleSelect.value;
  const deadline = deadlineInput.value;
  const note = noteInput.value.trim() || undefined;
  if (company === '' || position === '' || !isRole(role) || !isDateText(deadline)) {
    errorBox.textContent = '회사 · 포지션 · 직무 · 마감일을 모두 입력하세요.';
    return;
  }
  errorBox.textContent = '';
  form.reset();
  setItems(addJob(jobs, { company, position, role, deadline, note }));
});

async function start(): Promise<void> {
  const saved = load();
  if (saved !== null) {
    jobs = saved;
    render(jobs, assist);
    return;
  }
  stateBox.textContent = '처음 데이터를 받는 중…';
  stateBox.classList.remove('fail');
  try {
    jobs = await loadSeed();
    stateBox.textContent = '';
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    stateBox.textContent = `처음 데이터를 받지 못했습니다 — ${message}`;
    stateBox.classList.add('fail');
  }
  render(jobs, assist);
}

resetButton.addEventListener('click', () => {
  assist = {};
  clear();
  start();
});

start();

// 확인(check.ts)은 개발할 때만 가져온다 — 빌드한 파일에는 들어가지 않는다
if (import.meta.env.DEV) {
  import('./check');
}
