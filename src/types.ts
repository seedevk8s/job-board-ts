// src/types.ts — 취업 지원 현황의 데이터 타입(화면 · 저장 · 준비된 응답이 모두 이 정의를 따른다)
export const STAGES = ['관심', '지원', '면접', '결과'] as const;
export const ROLES = ['프론트엔드', '백엔드', '풀스택', '데이터', '기타'] as const;
export const PRIORITIES = ['높음', '보통', '낮음'] as const;

export type Stage = (typeof STAGES)[number];
export type Role = (typeof ROLES)[number];
export type Priority = (typeof PRIORITIES)[number];

export type Job = {
  readonly id: number;
  company: string;
  position: string;
  role: Role;
  stage: Stage;
  priority: Priority;
  deadline: string;
  note?: string;
};

export type Assist = { role: Role; draft: string } | { error: string };
