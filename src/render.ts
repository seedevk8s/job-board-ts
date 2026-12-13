// render.ts — 지원 배열과 준비된 응답을 받아 화면(숫자 카드 · 칸반 보드)을 만든다. 둘 다 바꾸지 않는다.
//
//   #stats  ┌ 전체 ┐┌ 진행 중 ┐┌ 면접 ┐┌ 마감 임박 ┐┌──── 직무별(막대) ────┐
//   #board  ┌ 관심 ──┐┌ 지원 ──┐┌ 면접 ──┐┌ 결과 ──┐   ← STAGES 를 반복한다
//           │ 카드…  ││ 카드…  ││ 카드…  ││ 카드…  │
import { PRIORITIES, ROLES, STAGES } from './types';
import type { Assist, Job, Priority, Stage } from './types';
import { countBy, countWhere, daysUntil, filterByStage, isOpen, isUrgent, sortByDeadline } from './data';
import { getElement } from './dom';

const board = getElement<HTMLDivElement>('#board');
const stats = getElement<HTMLUListElement>('#stats');

// 우선순위마다 카드에 더하는 class — 값을 추가하면 이 객체가 오류가 된다
const PRIORITY_CLASS: Record<Priority, string> = { 높음: 'is-high', 보통: 'is-normal', 낮음: 'is-low' };

function ddayText(j: Job): string {
  const left = daysUntil(j.deadline);
  if (left < 0) {
    return '마감 지남';
  }
  if (left === 0) {
    return 'D-day';
  }
  return `D-${left}`;
}

function button(className: string, text: string, label: string): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = className;
  b.textContent = text;
  b.setAttribute('aria-label', label);
  return b;
}

function createCard(j: Job, stage: Stage, a?: Assist): HTMLLIElement {
  const { id, company, position, role, priority, note } = j;
  const li = document.createElement('li');
  li.className = `card ${PRIORITY_CLASS[priority]}`;
  li.dataset.id = String(id);
  li.classList.toggle('is-urgent', isUrgent(j));

  const top = document.createElement('div');
  top.className = 'card-top';
  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = role;
  const level = document.createElement('select');
  level.className = 'priority';
  level.setAttribute('aria-label', `${company} 의 지원 의지`);
  for (const pr of PRIORITIES) {
    const option = document.createElement('option');
    option.textContent = pr;
    option.selected = pr === priority;
    level.append(option);
  }
  top.append(badge, level);
  li.append(top);

  const head = document.createElement('div');
  head.className = 'card-head';
  const h3 = document.createElement('h3');
  h3.textContent = company;
  head.append(h3);
  // 마감까지 남은 날은 아직 지원하지 않은 카드(관심)에만 — 지원한 뒤에는 마감이 뜻이 없다
  if (stage === '관심') {
    const dday = document.createElement('span');
    dday.className = 'dday';
    dday.textContent = ddayText(j);
    head.append(dday);
  }
  li.append(head);
  const p = document.createElement('p');
  p.className = 'position';
  p.textContent = position;
  li.append(p);
  if (note) {
    const n = document.createElement('p');
    n.className = 'note';
    n.textContent = note;
    li.append(n);
  }

  const tools = document.createElement('div');
  tools.className = 'tools';
  const prev = button('prev', '◀', `${company} 를 앞 단계로`);
  const next = button('next', '▶', `${company} 를 다음 단계로`);
  prev.disabled = stage === STAGES[0];
  next.disabled = stage === STAGES[STAGES.length - 1];
  tools.append(prev, next, button('ai', 'AI 초안', `${company} 의 지원 동기 초안`), button('del', '✕', `${company} 삭제`));
  li.append(tools);

  if (a) {
    const box = document.createElement('div');
    if ('error' in a) {
      box.className = 'assist fail';
      box.textContent = a.error;
    } else {
      box.className = 'assist';
      box.textContent = `추천 직무: ${a.role}\n\n${a.draft}`;
    }
    li.append(box);
  }
  return li;
}

function statCard(label: string, value: number, tone: string): HTMLLIElement {
  const li = document.createElement('li');
  li.className = `stat ${tone}`;
  const strong = document.createElement('strong');
  strong.textContent = String(value);
  const span = document.createElement('span');
  span.textContent = label;
  li.append(strong, span);
  return li;
}

function roleCard(items: Job[]): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'stat wide';
  const title = document.createElement('span');
  title.textContent = '직무별';
  li.append(title);
  const counts = countBy(items, 'role');
  const max = Math.max(1, ...Object.values(counts));
  for (const r of ROLES) {
    const row = document.createElement('div');
    row.className = 'bar';
    const name = document.createElement('span');
    name.textContent = `${r} ${counts[r] ?? 0}`;
    const fill = document.createElement('i');
    fill.style.width = `${((counts[r] ?? 0) / max) * 100}%`;
    row.append(name, fill);
    li.append(row);
  }
  return li;
}

export function render(items: Job[], assist: Record<number, Assist> = {}): void {
  stats.replaceChildren(
    statCard('전체', items.length, 'is-all'),
    statCard('진행 중', countWhere(items, isOpen), 'is-open'),
    statCard('면접', countBy(items, 'stage')['면접'] ?? 0, 'is-meet'),
    statCard('마감 임박', countWhere(items, (j) => isUrgent(j)), 'is-urgent'),
    roleCard(items),
  );
  board.replaceChildren();
  for (const stage of STAGES) {
    const column = document.createElement('section');
    column.className = 'column';
    column.dataset.stage = stage;
    const head = document.createElement('h2');
    const inStage = sortByDeadline(filterByStage(items, stage));
    head.textContent = `${stage} `;
    const count = document.createElement('span');
    count.textContent = String(inStage.length);
    head.append(count);
    const ul = document.createElement('ul');
    ul.className = 'cards';
    for (const j of inStage) {
      ul.append(createCard(j, stage, assist[j.id]));
    }
    if (inStage.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = '비어 있음';
      ul.append(li);
    }
    column.append(head, ul);
    board.append(column);
  }
}
