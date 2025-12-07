import { BehaviorSubject } from 'rxjs'

/**
 * Posts Feature State 타입 정의
 */
export interface PostsState {
  expandedPostId: number | null
}

/**
 * Action 타입 정의
 */
export type PostsAction =
  | { type: 'TOGGLE_POST'; payload: number }
  | { type: 'COLLAPSE_ALL' }
  | { type: 'EXPAND_POST'; payload: number }

/**
 * 초기 상태
 */
export const initialState: PostsState = {
  expandedPostId: null,
}

/**
 * Reducer - 순수 함수로 상태 변환
 */
export function reducer(state: PostsState, action: PostsAction): PostsState {
  switch (action.type) {
    case 'TOGGLE_POST':
      return {
        ...state,
        expandedPostId: state.expandedPostId === action.payload ? null : action.payload,
      }

    case 'COLLAPSE_ALL':
      return {
        ...state,
        expandedPostId: null,
      }

    case 'EXPAND_POST':
      return {
        ...state,
        expandedPostId: action.payload,
      }

    default:
      return state
  }
}

/**
 * Model 클래스 - 상태 관리
 */
export class PostsModel {
  private state$ = new BehaviorSubject<PostsState>(initialState)

  /**
   * 현재 상태 Observable
   */
  get state() {
    return this.state$.asObservable()
  }

  /**
   * 현재 상태 값
   */
  get currentState() {
    return this.state$.getValue()
  }

  /**
   * Action을 dispatch하여 상태 업데이트
   */
  dispatch(action: PostsAction) {
    const newState = reducer(this.currentState, action)
    this.state$.next(newState)
  }

  /**
   * 리소스 정리
   */
  destroy() {
    this.state$.complete()
  }
}

/**
 * Model 인스턴스 생성 헬퍼
 */
export function createPostsModel() {
  return new PostsModel()
}
