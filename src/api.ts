// api.ts — 네트워크 요청만 작성한다. 받은 응답은 확인한 뒤에 반환한다.
import type { Assist, Job } from './types';
import { isRecord, parseAssist, parseJobs } from './validate';

const SERVER = 'http://localhost:3000';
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

type JobText = Pick<Job, 'company' | 'position' | 'note'>;

// 배포한 화면에는 서버가 없다 — 준비된 응답 가운데 낱말이 들어 있는 첫 응답을 반환한다(마지막 응답의 낱말은 빈 글)
async function askSample({ company, position, note }: JobText): Promise<Assist> {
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

// 개발할 때는 내 PC 의 서버(10일차 · 경로 /api/draft)를 거쳐 실제 AI 를 호출한다 · 빌드한 화면은 준비된 응답
export async function askAssist({ company, position, note }: JobText): Promise<Assist> {
  if (import.meta.env.PROD) {
    return askSample({ company, position, note });
  }
  const response = await fetch(`${SERVER}/api/draft`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ company, position, note }),
  });
  const data: unknown = await response.json();
  if (!response.ok) {
    throw new Error(isRecord(data) && typeof data.error === 'string' ? data.error : `서버 오류 (${response.status})`);
  }
  const answer = parseAssist(data);
  if (answer === null) {
    throw new Error('서버의 응답이 정해진 형식이 아닙니다.');
  }
  return answer;
}
