// data.ts — 지원 데이터를 다루는 함수만 작성한다(처음 데이터는 data/seed.json). 화면(DOM)을 모른다.
import type { Job, Stage } from './types';

export const TODAY = '2026-03-10';
const URGENT_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

export function daysUntil(dateText: string, today: string = TODAY): number {
  return Math.round((new Date(dateText).getTime() - new Date(today).getTime()) / DAY_MS);
}

export function isOpen(j: Job): boolean {
  return j.stage !== '결과';
}

type UrgentOptions = { today?: string; limit?: number };

// 마감 임박 — 아직 지원하지 않았고(관심) 마감까지 limit 일 이하(지난 것은 제외)
export function isUrgent(j: Job, { today = TODAY, limit = URGENT_DAYS }: UrgentOptions = {}): boolean {
  const left = daysUntil(j.deadline, today);
  return j.stage === '관심' && left >= 0 && left <= limit;
}

export function filterByStage(list: Job[], stage: Stage | '전체'): Job[] {
  if (stage === '전체') {
    return list;
  }
  return list.filter((j) => j.stage === stage);
}

export function sortByDeadline(list: Job[]): Job[] {
  return list.toSorted((a, b) => daysUntil(a.deadline) - daysUntil(b.deadline) || a.id - b.id);
}

export function countWhere<T>(list: T[], test: (item: T) => boolean): number {
  return list.filter((item) => test(item)).length;
}

function nextId(list: Job[]): number {
  return list.reduce((max, j) => Math.max(max, j.id), 0) + 1;
}

export function countBy(list: Job[], key: 'stage' | 'role' | 'priority'): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const j of list) {
    counts[j[key]] = (counts[j[key]] ?? 0) + 1;
  }
  return counts;
}

export type NewJob = Pick<Job, 'company' | 'position' | 'role' | 'deadline' | 'note'>;

export function addJob(list: Job[], { company, position, role, deadline, note }: NewJob): Job[] {
  const added: Job = { id: nextId(list), company, position, role, deadline, note, stage: '관심', priority: '보통' };
  return [...list, added];
}

export function removeJob(list: Job[], id: number): Job[] {
  return list.filter((j) => j.id !== id);
}

// 바꿀 수 있는 속성만 · 그 가운데 일부만 전달해도 된다
export type JobChange = Partial<Pick<Job, 'stage' | 'priority'>>;

export function updateJob(list: Job[], id: number, change: JobChange): Job[] {
  return list.map((j) => (j.id === id ? { ...j, ...change } : j));
}

// 한 단계 앞으로(◀) · 뒤로(▶) — 처음과 끝에서는 그대로
export function stepStage(stage: Stage, step: -1 | 1, stages: readonly Stage[]): Stage {
  const next = stages.indexOf(stage) + step;
  return stages[next] ?? stage;
}
