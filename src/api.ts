// api.ts — 네트워크 요청만 작성한다. 받은 응답은 확인한 뒤에 반환한다.
import type { Assist, Job } from './types';
import { isRecord, parseAssist, parseJobs } from './validate';

const SAMPLE = 'data/assist-sample.json';

export async function loadSeed(): Promise<Job[]> {
  const response = await fetch('data/seed.json');
  if (!response.ok) {
    throw new Error(`응답 ${response.status} — ${response.url}`);
  }
  const data: unknown = await response.json();
  const list = parseJobs(data);
  if (list === null) {
    throw new Error('처음 데이터가 정해진 형식이 아닙니다.');
  }
  return list;
}

// 이 데모에는 서버가 없다 — 준비된 응답 가운데 낱말이 들어 있는 첫 응답을 반환한다(마지막 응답의 낱말은 빈 글)
export async function askAssist({ company, position, note }: Pick<Job, 'company' | 'position' | 'note'>): Promise<Assist> {
  const response = await fetch(SAMPLE);
  if (!response.ok) {
    throw new Error(`응답 ${response.status} — ${response.url}`);
  }
  const data: unknown = await response.json();
  const samples = Array.isArray(data) ? data.filter(isRecord) : [];
  const text = `${position} ${note ?? ''}`;
  const found = samples.find((s) => typeof s.keyword === 'string' && text.includes(s.keyword));
  const answer = parseAssist(found);
  if (answer === null || 'error' in answer) {
    throw new Error('준비된 응답이 정해진 형식이 아닙니다.');
  }
  return { role: answer.role, draft: `(준비된 응답) ${company} 지원 동기 — ${answer.draft}` };
}
