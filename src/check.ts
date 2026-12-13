// check.ts — 개발할 때만 실행하는 확인. 처음 데이터(여덟 건)로 함수의 결과를 확인한다.
import { ROLES, STAGES } from './types';
import type { Job } from './types';
import { countBy, countWhere, daysUntil, filterByStage, isOpen, isUrgent, sortByDeadline, stepStage, updateJob } from './data';
import { loadSeed } from './api';
import { parseAssist, parseJobs } from './validate';

const SEED = await loadSeed();
const ids = (list: Job[]) => list.map((j) => j.id).join(',');

console.assert(SEED.length === 8, '처음 데이터는 여덟 건');
console.assert(ids(filterByStage(SEED, '관심')) === '2,4,5,8', '관심은 2 · 4 · 5 · 8번');
// @ts-expect-error — 정해진 단계가 아니면 실행하기 전의 오류다
filterByStage(SEED, '보류');
console.assert(countWhere(SEED, isOpen) === 7, '진행 중 일곱 건(결과 제외)');
console.assert(countWhere(SEED, (j) => isUrgent(j)) === 3, '마감 임박 세 건(관심 · 마감까지 3일 이하)');
console.assert(daysUntil('2026-03-12') === 2 && daysUntil('2026-03-08') === -2, '마감까지 남은 날');
console.assert(ids(sortByDeadline(filterByStage(SEED, '관심'))) === '8,4,2,5', '관심 — 마감이 가까운 순');
console.assert(stepStage('관심', 1, STAGES) === '지원' && stepStage('관심', -1, STAGES) === '관심', '단계 이동 — 처음에서 앞으로는 그대로');
console.assert(stepStage('결과', 1, STAGES) === '결과', '단계 이동 — 끝에서 뒤로는 그대로');
console.assert(
  ROLES.map((r) => `${r} ${countBy(SEED, 'role')[r] ?? 0}`).join(' · ') === '프론트엔드 3 · 백엔드 2 · 풀스택 2 · 데이터 1 · 기타 0',
  '직무별 — 정한 순서 · 없는 직무는 0',
);
console.assert(updateJob(SEED, 1, { priority: '낮음' })[0].stage === SEED[0].stage, '우선순위만 바꾼다');
// @ts-expect-error — 바꿀 수 없는 속성(company)은 전달할 수 없다
updateJob(SEED, 1, { company: '다른 회사' });
const old = parseJobs([{ id: 1, company: '예전 회사', position: '개발자', role: '기타', stage: '관심', deadline: '2026-03-20' }]);
console.assert(old !== null && old[0].priority === '보통', '우선순위가 없는 예전 글은 보통으로 받는다');
console.assert(parseJobs([{ ...SEED[0], deadline: '3월 20일' }]) === null, '날짜 형식이 아니면 받지 않는다');
console.assert(parseAssist({ role: '디자인', draft: '…' }) === null, '정해진 직무가 아닌 답은 받지 않는다');
console.log('확인을 실행했다 — 위에 Assertion failed 가 없으면 모두 통과');
