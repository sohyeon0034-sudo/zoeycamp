/** Tea time at a table: the stages a brew goes through (fractions of the job) and the teas on offer. */
export const TEA_STAGES = { pour: 0.28, steep: 0.62, serve: 0.78 } as const;
export type TeaStage = 'pour' | 'steep' | 'serve' | 'sip';
export const teaStage = (k: number): TeaStage => k < TEA_STAGES.pour ? 'pour' : k < TEA_STAGES.steep ? 'steep' : k < TEA_STAGES.serve ? 'serve' : 'sip';
export const TEA_STAGE_TEXT: Record<TeaStage, string> = { pour: '주전자로 뜨거운 물을 붓는 중', steep: '찻잎이 천천히 우러나는 중', serve: '찻잔에 쪼르륵 따르는 중', sip: '따뜻한 차를 한 모금씩' };

export const TEAS = [
  { id: 'tea_green', name: '제주 녹차', icon: '🍵', color: '#b8c96a', leaf: '#6f8f3a', note: '풋풋하고 맑은 맛' },
  { id: 'tea_chamomile', name: '캐모마일', icon: '🌼', color: '#f2cf6b', leaf: '#f7e7a6', note: '자기 전에 마음이 순해져요' },
  { id: 'tea_earl', name: '얼그레이', icon: '🫖', color: '#b9763f', leaf: '#4a3426', note: '베르가못 향이 은은해요' },
  { id: 'tea_hibiscus', name: '히비스커스', icon: '🌺', color: '#c8233a', leaf: '#8a1f33', note: '새콤하고 붉은 빛' },
  { id: 'tea_puer', name: '보이차', icon: '🍂', color: '#6b3a1f', leaf: '#3b2416', note: '깊고 구수한 맛' },
];
export const findTea = (id?: string) => TEAS.find(t => t.id === id) ?? TEAS[0];

/** Shared with the player rig so the arms follow the brew. */
export const teaSession = { start: 0, end: 0 };
export const teaProgress = (now = Date.now()) => teaSession.end > teaSession.start ? Math.min(1, Math.max(0, (now - teaSession.start) / (teaSession.end - teaSession.start))) : 0;
