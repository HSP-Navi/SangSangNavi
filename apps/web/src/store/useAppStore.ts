import { create } from 'zustand';

/** 앱 상태. 자주 쓰는 값만 적었다. 전체 목록은 AppCore의 처음 상태에 있다 */
export interface AppState {
  /** 학기마다 담은 과목과 활동. did는 확인한 맡은 일 */
  rows: { n: string; did: string[] }[][];
  /** 목표 직업. 정하지 않았으면 빈 글 */
  goal: string;
  tr1: string;
  tr2: string;
  nm: string;
  /** 지금 고른 학기 */
  sel: number;
  dark: boolean;
  [key: string]: any;
}

/**
 * 새 컴포넌트는 app을 내려받지 말고 이 훅으로 필요한 값만 읽는다.
 * 예: const goal = useAppStore((s) => s.goal)
 */
export const useAppStore = create<AppState>(() => ({}) as AppState);
