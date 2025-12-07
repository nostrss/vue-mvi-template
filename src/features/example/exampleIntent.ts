import { Subject, merge, map, filter, debounceTime, distinctUntilChanged, switchMap, catchError, of, from, type Observable } from 'rxjs'
import type { ExampleAction } from '@/features/example/exampleModel'

/**
 * Intent - 사용자 의도를 Action으로 변환
 *
 * RxJS를 활용하여 복잡한 비동기 흐름을 처리합니다.
 */
export class ExampleIntent {
  // 사용자 입력 Subject들
  private increment$ = new Subject<void>()
  private decrement$ = new Subject<void>()
  private setCount$ = new Subject<number>()
  private addItem$ = new Subject<string>()
  private removeItem$ = new Subject<number>()
  private searchInput$ = new Subject<string>()
  private reset$ = new Subject<void>()

  /**
   * 모든 Intent를 Action 스트림으로 변환
   */
  get actions$(): Observable<ExampleAction> {
    return merge(
      // 단순 액션들
      this.increment$.pipe(map(() => ({ type: 'INCREMENT' }) as ExampleAction)),

      this.decrement$.pipe(map(() => ({ type: 'DECREMENT' }) as ExampleAction)),

      this.setCount$.pipe(map((count) => ({ type: 'SET_COUNT', payload: count }) as ExampleAction)),

      this.addItem$.pipe(
        filter((item) => item.trim().length > 0),
        map((item) => ({ type: 'ADD_ITEM', payload: item.trim() }) as ExampleAction),
      ),

      this.removeItem$.pipe(map((index) => ({ type: 'REMOVE_ITEM', payload: index }) as ExampleAction)),

      this.reset$.pipe(map(() => ({ type: 'RESET' }) as ExampleAction)),

      // 검색 입력 - 디바운스 처리 예시
      this.searchInput$.pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) => this.handleSearch(query)),
      ),
    )
  }

  // Public 메서드 - View에서 호출
  increment() {
    this.increment$.next()
  }

  decrement() {
    this.decrement$.next()
  }

  setCount(count: number) {
    this.setCount$.next(count)
  }

  addItem(item: string) {
    this.addItem$.next(item)
  }

  removeItem(index: number) {
    this.removeItem$.next(index)
  }

  search(query: string) {
    this.searchInput$.next(query)
  }

  reset() {
    this.reset$.next()
  }

  /**
   * 검색 처리 (비동기 예시)
   */
  private handleSearch(query: string) {
    if (!query) {
      return of({ type: 'SET_LOADING', payload: false } as ExampleAction)
    }

    // 실제 API 호출 예시
    return from(this.mockSearchApi(query)).pipe(
      map(() => ({ type: 'SET_LOADING', payload: false }) as ExampleAction),
      catchError((error) => of({ type: 'SET_ERROR', payload: error.message } as ExampleAction)),
    )
  }

  /**
   * Mock API 호출 (예시)
   */
  private async mockSearchApi(query: string): Promise<string[]> {
    // 실제 구현에서는 API 호출로 대체
    await new Promise((resolve) => setTimeout(resolve, 500))
    return [`Result for: ${query}`]
  }

  /**
   * 리소스 정리
   */
  destroy() {
    this.increment$.complete()
    this.decrement$.complete()
    this.setCount$.complete()
    this.addItem$.complete()
    this.removeItem$.complete()
    this.searchInput$.complete()
    this.reset$.complete()
  }
}

/**
 * Intent 인스턴스 생성 헬퍼
 */
export function createExampleIntent() {
  return new ExampleIntent()
}
