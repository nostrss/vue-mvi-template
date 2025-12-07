import { BehaviorSubject } from 'rxjs'

/**
 * State 타입 정의
 */
export interface ExampleState {
  count: number
  items: string[]
  isLoading: boolean
  error: string | null
}

/**
 * Action 타입 정의
 */
export type ExampleAction =
  | { type: 'INCREMENT' }
  | { type: 'DECREMENT' }
  | { type: 'SET_COUNT'; payload: number }
  | { type: 'ADD_ITEM'; payload: string }
  | { type: 'REMOVE_ITEM'; payload: number }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET' }

/**
 * 초기 상태
 */
export const initialState: ExampleState = {
  count: 0,
  items: [],
  isLoading: false,
  error: null,
}

/**
 * Reducer - 순수 함수로 상태 변환
 */
export function reducer(state: ExampleState, action: ExampleAction): ExampleState {
  switch (action.type) {
    case 'INCREMENT':
      return { ...state, count: state.count + 1 }

    case 'DECREMENT':
      return { ...state, count: state.count - 1 }

    case 'SET_COUNT':
      return { ...state, count: action.payload }

    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.payload] }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter((_, index) => index !== action.payload),
      }

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }

    case 'SET_ERROR':
      return { ...state, error: action.payload }

    case 'RESET':
      return initialState

    default:
      return state
  }
}

/**
 * Model 클래스 - 상태 관리
 */
export class ExampleModel {
  private state$ = new BehaviorSubject<ExampleState>(initialState)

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
  dispatch(action: ExampleAction) {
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
export function createExampleModel() {
  return new ExampleModel()
}
