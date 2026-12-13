import type { GameState } from '../types';
import { dayKey } from './sun';

/**
 * Goose letters: a white goose brings one letter a day (50 in all). Each letter asks for something you can do
 * on the island; progress counts from the day the letter arrived. Finishing it unlocks a gift (shells, rest and
 * a stamp for the collection). The next letter comes the day after a gift is opened.
 */
export interface GooseQuest {
  id: string; from: string; icon: string; title: string; body: string;
  goal: { key: string; n: number; label: string };
  reward: { shells: number; rest?: number }; stamp: string;
}

const q = (id: number, from: string, icon: string, title: string, body: string, key: string, n: number, label: string, shells: number, stamp: string, rest = 0): GooseQuest =>
  ({ id: `goose_${String(id).padStart(2, '0')}`, from, icon, title, body, goal: { key, n, label }, reward: { shells, rest }, stamp });

export const GOOSE_QUESTS: GooseQuest[] = [
  q(1, '퇴사한 회사 팀장님', '💼', '갑자기 연락해서 미안해요', '인수인계 문서에서 도저히 못 찾는 게 있어서요… 딱 한 번만 일 좀 도와줄 수 있을까요? 커피는 제가 쏠게요.', 'act:work', 1, '노마드 워크 1번 하기', 10, '☕'),
  q(2, '오랜 친구', '🎨', '너 이거 디자인 좀 해줄 수 있어?', '우리 가게 메뉴판을 새로 만들고 싶은데 네 감각이 필요해! 아이콘이든 시안이든 하나만 부탁해.', 'tag:designer', 1, '프로덕트 디자이너 일 1번 하기', 12, '🖌️'),
  q(3, '전 직장 동료', '📿', '팔찌 5개가 필요해!', '팀 워크숍 기념품으로 다 같이 맞춰 차고 싶어. 네가 만든 비즈 팔찌면 다들 좋아할 거야!', 'act:craft:bracelet', 5, '파스텔 비즈 팔찌 5개 만들기', 18, '📿'),
  q(4, '엄마', '🍚', '밥은 잘 챙겨 먹니?', '섬에서 혼자 지낸다고 굶지 말고! 오늘은 꼭 한 끼 든든하게 먹었다고 답장해 줘.', 'act:eat', 1, '테이블에서 식사 1번 하기', 8, '🍚', 10),
  q(5, '요가 선생님', '🧘', '숨 고르기 숙제', '요즘 어깨가 굳어 있진 않나요? 매트 위에서 딱 두 번만 몸을 풀어 봐요.', 'act:yoga', 2, '요가 2번 하기', 10, '🪷', 10),
  q(6, '이웃 섬 할머니', '🍵', '차 한 잔 하러 와요', '할미가 보낸 찻잎 받았지? 따뜻하게 한 잔 우려서 마셔 보렴.', 'act:tea', 1, '티타임 1번 하기', 8, '🍵', 10),
  q(7, '등대지기 아저씨', '🎣', '오늘 저녁 반찬', '등대에 손님이 와서 생선이 모자라네. 낚시 세 번만 해 줄 수 있겠나?', 'act:fish', 3, '낚시 3번 하기', 12, '🐟'),
  q(8, '러닝 크루 리더', '🏃', '같이 달려요!', '이번 주 크루 챌린지예요. 섬 한 바퀴씩 두 번만 달리고 인증해 줘요!', 'act:run', 2, '러닝 2번 하기', 12, '🏅'),
  q(9, '동생', '📚', '책 추천해 줘', '언니(누나)가 요즘 읽는 책 궁금해. 다 읽고 재밌으면 알려 줘!', 'act:read', 3, '책 3번 읽기', 10, '📖'),
  q(10, '바다 거북 보호센터', '🐢', '봉사자를 찾습니다', '이번 주 아기 거북이들이 깨어났어요. 방생을 도와주실 분을 찾고 있어요.', 'act:volunteer:turtles', 1, '아기 거북이 방생 1번', 14, '🐢'),
  q(11, '퇴사한 회사 팀장님', '🐛', '한 번만 더…', '지난번엔 정말 고마웠어요. 근데 다크모드 버그가 또… 프론트엔드 일 한 번만 봐 줄래요?', 'tag:frontend', 1, '프론트엔드 일 1번 하기', 12, '🐞'),
  q(12, '카페 사장님', '🧶', '코스터가 다 떨어졌어요', '손님들이 뜨개 코스터를 너무 좋아해서 금방 없어지네요. 세 개만 떠 줄 수 있나요?', 'act:craft:coaster', 3, '뜨개 코스터 3개 만들기', 14, '🧶'),
  q(13, '오랜 친구', '🌅', '노을 사진 보내 줘', '도시는 오늘도 흐려… 섬 노을 보면서 멍하니 있다가 이야기해 줘.', 'act:sunset', 1, '노을 보기 1번', 8, '🌅', 10),
  q(14, '서핑 스쿨 코치', '🏄', '파도가 좋아요', '이번 주는 파도가 딱 좋아요. 두 번만 타 보면 금방 늘 거예요!', 'act:surf', 2, '서핑 2번 하기', 12, '🌊'),
  q(15, '엄마', '💤', '푹 자는 게 최고야', '요즘 피곤해 보이더라. 오늘은 낮잠이라도 꼭 자.', 'act:nap', 1, '낮잠 1번 자기', 6, '🌙', 15),
  q(16, '전 직장 동료', '🔑', '키링 주문이요!', '지난번 팔찌 대박이었어! 이번엔 조개 키링 두 개만 부탁해도 될까?', 'act:craft:keyring', 2, '조개 비즈 키링 2개 만들기', 14, '🐚'),
  q(17, '마을 화가', '🖼️', '바다를 그려 볼래요?', '섬의 바다는 매일 색이 달라요. 오늘의 바다를 한 장 그려 보세요.', 'act:paint', 1, '바다 그림 1장 그리기', 10, '🎨'),
  q(18, '유리병 편지 친구', '💌', '답장 기다릴게', '바다에서 네 편지를 주웠어! 또 한 줄 편지를 띄워 줄래?', 'act:letter', 2, '편지 쓰기 2번', 10, '💌', 5),
  q(19, '스노클 다이버', '🤿', '산호 구경 가요', '오늘 물이 정말 맑아요. 스노클링 한 번 하고 어떤 물고기를 봤는지 알려 줘요.', 'act:snorkel', 1, '스노클링 1번', 10, '🐠'),
  q(20, '동생', '📸', '셀카 보내 줘', '섬에서 잘 지내는지 얼굴 좀 보자! 사진 두 장만 찍어 줘.', 'act:photo', 2, '사진 2장 찍기', 8, '📸'),
  q(21, '퇴사한 회사 팀장님', '📋', '기획 회의 들어와 줄 수 있어요?', '새 기능 방향이 안 잡혀서… 예전처럼 PM 일을 한 번만 도와주면 정말 든든할 것 같아요.', 'tag:pm', 1, '프로덕트 매니저 일 1번 하기', 12, '🗂️'),
  q(22, '해변 클린업 모임', '🧹', '해변을 반짝이게', '이번 주말 해변 정화 활동이 있어요. 쓰레기 줍기 두 번만 함께해요!', 'act:volunteer:cleanup', 2, '해변 쓰레기 줍기 2번', 14, '♻️'),
  q(23, '이웃 섬 할머니', '🍠', '군고구마 생각나네', '모닥불에 뭘 구워 먹으면 겨울이 따뜻해진단다. 한 번 구워 먹어 보렴.', 'act:roast', 1, '모닥불에 구워 먹기 1번', 8, '🔥', 10),
  q(24, '오랜 친구', '🎶', '노래 한 곡 들려줘', '우쿨렐레 배운다며? 한 곡만 연주해서 들려줘!', 'act:uke', 1, '우쿨렐레 1곡 연주하기', 10, '🎸'),
  q(25, '별 관측 동호회', '🔭', '오늘 밤 유성우', '오늘 밤 하늘이 맑대요. 별을 보며 소원 하나 빌어 봐요.', 'act:stars', 1, '별 보기 1번', 10, '⭐', 10),
  q(26, '카페 사장님', '👛', '파우치 선물 세트', '단골손님 선물로 린넨 파우치 두 개가 필요해요. 부탁드려도 될까요?', 'act:craft:pouch', 2, '린넨 파우치 2개 만들기', 14, '👛'),
  q(27, '러닝 크루 리더', '🏅', '기록 경신 주간', '이번 주는 세 번 달리기가 목표예요! 꾸준함이 최고의 기록이에요.', 'act:run', 3, '러닝 3번 하기', 16, '👟'),
  q(28, '요가 선생님', '🌬️', '마음 비우기', '오늘은 명상으로 마음을 비워 봐요. 두 번이면 충분해요.', 'act:meditate', 2, '명상 2번 하기', 10, '🕊️', 10),
  q(29, '전 직장 동료', '📊', '숫자가 안 맞아…', '대시보드 숫자가 하나도 안 맞아서 울고 있어. 데이터 일 한 번만 봐 줄래?', 'tag:data', 1, '데이터 분석가 일 1번 하기', 12, '📈'),
  q(30, '바다 거북 보호센터', '🪸', '산호를 심어요', '산호 묘목을 심을 다이버를 찾고 있어요. 한 그루만 심어 주세요.', 'act:volunteer:coral', 1, '산호 묘목 심기 1번', 14, '🪸'),
  q(31, '엄마', '🐟', '붕어빵 사 먹었니?', '겨울엔 붕어빵이지! 하나 구워 먹고 무슨 맛이었는지 알려 줘.', 'act:bungeo', 1, '붕어빵 굽기 1번', 8, '🐟', 5),
  q(32, '오랜 친구', '🎬', '영화 같이 보자', '같은 영화 보고 이야기하자! 섬 극장에서 한 편 봐 줘.', 'act:movie', 1, '영화 1편 보기', 10, '🍿', 10),
  q(33, '서핑 스쿨 코치', '🏊', '수영 대회 연습', '다음 달 섬 수영 대회가 있어요. 레인 한 번만 왕복해 봐요!', 'act:swimrace', 1, '수영 시합 1번', 12, '🏊'),
  q(34, '마을 화가', '🪁', '연을 날려요', '바람이 좋은 날엔 연이 최고죠. 하늘에 한 번 띄워 봐요.', 'act:kite', 1, '연 날리기 1번', 8, '🪁'),
  q(35, '퇴사한 회사 팀장님', '🤖', 'AI 좀 알려 줘요', '요즘 다들 AI 이야기만 하네요. AI 엔지니어 일 한 번만 같이 해 줄 수 있어요?', 'tag:ai', 1, 'AI 엔지니어 일 1번 하기', 14, '🤖'),
  q(36, '해변 클린업 모임', '🐚', '보물 찾기', '파도가 밀어 온 예쁜 것들을 찾아봐요. 해변 산책 두 번이면 뭔가 나올 거예요!', 'act:beachcomb', 2, '해변 보물찾기 2번', 10, '🐚'),
  q(37, '동생', '💃', '춤 영상 보내 줘', '요즘 유행하는 춤 출 줄 알아? 한 번 춰 봐!', 'act:dance', 1, '춤추기 1번', 8, '🪩'),
  q(38, '이웃 섬 할머니', '🧣', '목도리가 필요하구나', '바닷바람이 차가워졌어. 포근한 목도리 하나 떠서 할미랑 나눠 하자.', 'act:craft:scarf', 1, '포근한 목도리 1개 뜨기', 16, '🧣'),
  q(39, '스노클 다이버', '🦀', '조수 웅덩이 탐험', '물이 빠지면 웅덩이에 작은 친구들이 많아요. 두 번 들여다봐 줘요.', 'act:tidepool', 2, '조수 웅덩이 관찰 2번', 10, '🦀'),
  q(40, '요가 선생님', '🧖', '나를 아끼는 시간', '오늘은 셀프케어 하는 날이에요. 거울 앞에서 나를 한 번 돌봐 줘요.', 'act:selfcare', 1, '셀프케어 1번 하기', 8, '🪞', 10),
  q(41, '전 직장 동료', '🎀', '머리끈 공구 열렸어', '팀원들이 네 곱창 머리끈을 보고 다 갖고 싶대! 네 개만 만들어 줄래?', 'act:craft:scrunchie', 4, '곱창 머리끈 4개 만들기', 16, '🎀'),
  q(42, '카페 사장님', '🍹', '시그니처 음료 개발', '여름 신메뉴를 고민 중이에요. 칵테일이나 음료 하나 만들어 보고 맛 평가해 줘요.', 'act:mix', 1, '음료 만들기 1번', 10, '🍹'),
  q(43, '등대지기 아저씨', '🛶', '노 젓는 법', '내가 젊었을 땐 카약으로 섬을 돌았지. 한 바퀴 저어 보게나.', 'act:paddle', 1, '패들링 1번', 10, '🛶'),
  q(44, '바다 거북 보호센터', '🌱', '맹그로브 숲 만들기', '맹그로브는 바다의 숲이에요. 묘목 두 그루를 심어 주세요.', 'act:volunteer:mangrove', 2, '맹그로브 묘목 심기 2번', 16, '🌿'),
  q(45, '오랜 친구', '🌺', '꽃 목걸이 만들어 줘', '결혼식 피로연에서 다 같이 꽃 목걸이를 하고 싶어! 하나만 엮어 줄래?', 'act:weave', 1, '꽃 목걸이 1번 엮기', 12, '🌺'),
  q(46, '퇴사한 회사 팀장님', '🎨', '리브랜딩 시안 부탁해요', '회사가 리브랜딩을 해요. 디자인 일 두 번만 도와주면 사례는 꼭 할게요.', 'tag:designer', 2, '프로덕트 디자이너 일 2번 하기', 18, '✨'),
  q(47, '러닝 크루 리더', '🏃', '크루 마지막 챌린지', '이번 시즌 마지막! 한 번 더 달리고 완주표 보여 줘요.', 'act:run', 1, '러닝 1번 하기', 10, '🏁'),
  q(48, '엄마', '🍵', '같이 차 마시고 싶다', '멀리 있어도 같은 시간에 차 한 잔씩 마시자. 두 잔 마시면 엄마도 두 잔!', 'act:tea', 2, '티타임 2번 하기', 12, '🫖', 10),
  q(49, '전 직장 동료', '📿', '팔찌 앙코르!', '그 팔찌 덕분에 우리 팀 별명이 "팔찌즈"가 됐어 ㅋㅋ 신입 셋 몫만 더 부탁해!', 'act:craft:bracelet', 3, '파스텔 비즈 팔찌 3개 만들기', 16, '💫'),
  q(50, '흰 기러기', '🪿', '50번째 편지', '그동안 편지를 받아 줘서 고마워요. 마지막으로, 오늘 하루는 아무것도 하지 말고 푹 쉬어 주세요.', 'act:nap', 1, '낮잠 1번 자기', 30, '🪿', 30),
];

export type GooseMail = { qi: number; day: string; base: number; claimed: boolean; unread: boolean; stamps: string[] };

export const questCount = (state: GameState, key: string) => state.questCounts?.[key] ?? 0;
export const currentQuest = (state: GameState) => state.gooseMail ? GOOSE_QUESTS[state.gooseMail.qi] : undefined;
export function questProgress(state: GameState) {
  const m = state.gooseMail, quest = currentQuest(state);
  if (!m || !quest) return { quest, have: 0, done: false };
  const have = Math.min(quest.goal.n, Math.max(0, questCount(state, quest.goal.key) - m.base));
  return { quest, have, done: have >= quest.goal.n };
}

/** Bump the counters an activity completion feeds (act:<id>, act:<id>:<course>, tag:<tag>). */
export function countQuest(state: GameState, keys: string[]): GameState {
  const qc = { ...(state.questCounts ?? {}) };
  keys.forEach(k => { qc[k] = (qc[k] ?? 0) + 1; });
  return { ...state, questCounts: qc };
}

/** The first letter, and a new one each day after the last gift was opened. Same object when nothing changes. */
export function rollGooseMail(state: GameState, now = Date.now()): GameState {
  const today = dayKey(now), m = state.gooseMail;
  if (!m) return { ...state, gooseMail: { qi: 0, day: today, base: questCount(state, GOOSE_QUESTS[0].goal.key), claimed: false, unread: true, stamps: [] } };
  if (!m.claimed || m.day === today || m.qi + 1 >= GOOSE_QUESTS.length) return state;
  const qi = m.qi + 1;
  return { ...state, gooseMail: { ...m, qi, day: today, base: questCount(state, GOOSE_QUESTS[qi].goal.key), claimed: false, unread: true } };
}

export const allLettersDone = (state: GameState) => !!state.gooseMail && state.gooseMail.claimed && state.gooseMail.qi + 1 >= GOOSE_QUESTS.length;
