// storage.ts — 저장 방식(localStorage · JSON)을 이 파일에만 작성한다. 읽은 글은 확인한 뒤에 반환한다.
import type { Job } from './types';
import { parseJobs } from './validate';

// 저장 이름은 앱마다 다르게 — 같은 주소(…github.io)의 다른 앱(inquiry-desk)과 섞이지 않게
const KEY = 'job-board.jobs';

export function load(): Job[] | null {
  const text = localStorage.getItem(KEY);
  if (text === null) {
    return null;
  }
  try {
    const data: unknown = JSON.parse(text);
    return parseJobs(data);
  } catch {
    return null;
  }
}

export function save(list: Job[]): void {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function clear(): void {
  localStorage.removeItem(KEY);
}
