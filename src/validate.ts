// validate.ts — 밖에서 온 값(저장소 · 파일 · 화면의 입력)을 실행 중에 확인한다. 통과한 값만 타입을 갖는다.
import { PRIORITIES, ROLES, STAGES } from './types';
import type { Assist, Job, Priority, Role, Stage } from './types';

export function isStage(v: unknown): v is Stage {
  return STAGES.some((s) => s === v);
}

export function isRole(v: unknown): v is Role {
  return ROLES.some((r) => r === v);
}

export function isPriority(v: unknown): v is Priority {
  return PRIORITIES.some((p) => p === v);
}

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

export function isDateText(v: unknown): v is string {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(new Date(v).getTime());
}

export function isJob(v: unknown): v is Job {
  return (
    isRecord(v) &&
    typeof v.id === 'number' &&
    typeof v.company === 'string' &&
    typeof v.position === 'string' &&
    isRole(v.role) &&
    isStage(v.stage) &&
    isPriority(v.priority) &&
    isDateText(v.deadline) &&
    (v.note === undefined || typeof v.note === 'string')
  );
}

// 지원 의지(priority)가 없는 글은 기본값 '보통' 을 채운 뒤에 확인한다 — 형식이 바뀌어도 저장한 글을 잃지 않게
function toJob(v: unknown): Job | null {
  if (!isRecord(v)) {
    return null;
  }
  const filled = { priority: '보통', ...v };
  return isJob(filled) ? filled : null;
}

export function parseJobs(v: unknown): Job[] | null {
  if (!Array.isArray(v)) {
    return null;
  }
  const list: Job[] = [];
  for (const item of v) {
    const j = toJob(item);
    if (j === null) {
      return null;
    }
    list.push(j);
  }
  return list;
}

export function parseAssist(v: unknown): Assist | null {
  if (!isRecord(v)) {
    return null;
  }
  if (isRole(v.role) && typeof v.draft === 'string') {
    return { role: v.role, draft: v.draft };
  }
  return null;
}
