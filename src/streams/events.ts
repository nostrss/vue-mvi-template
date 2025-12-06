import { Subject, filter, share } from 'rxjs'

/**
 * 앱 이벤트 타입 정의
 *
 * 새로운 이벤트를 추가할 때는 이 타입에 추가하세요.
 */
export type AppEvent =
  | { type: 'USER_LOGGED_IN'; payload: { userId: number } }
  | { type: 'USER_LOGGED_OUT' }
  | { type: 'NOTIFICATION'; payload: { message: string; severity: 'info' | 'success' | 'warning' | 'error' } }
  | { type: 'THEME_CHANGED'; payload: { theme: 'light' | 'dark' } }
  | { type: 'ROUTE_CHANGED'; payload: { from: string; to: string } }

/**
 * 글로벌 이벤트 버스
 *
 * RxJS Subject 기반의 타입 안전한 이벤트 버스
 *
 * @example
 * ```ts
 * // 이벤트 발행
 * appEvents.emit({ type: 'USER_LOGGED_IN', payload: { userId: 1 } })
 *
 * // 전체 이벤트 구독
 * appEvents.all$.subscribe(event => console.log(event))
 *
 * // 특정 타입만 구독
 * appEvents.ofType('USER_LOGGED_IN').subscribe(event => {
 *   console.log(event.payload.userId)
 * })
 * ```
 */
const eventBus$ = new Subject<AppEvent>()

export const appEvents = {
  /**
   * 이벤트 발행
   */
  emit: (event: AppEvent) => eventBus$.next(event),

  /**
   * 전체 이벤트 스트림
   */
  all$: eventBus$.pipe(share()),

  /**
   * 특정 타입의 이벤트만 필터링
   */
  ofType: <T extends AppEvent['type']>(type: T) =>
    eventBus$.pipe(
      filter((event): event is Extract<AppEvent, { type: T }> => event.type === type),
      share(),
    ),
}

/**
 * 커스텀 이벤트 버스 생성 헬퍼
 *
 * 도메인별로 분리된 이벤트 버스가 필요할 때 사용
 *
 * @example
 * ```ts
 * type UserEvent =
 *   | { type: 'PROFILE_UPDATED'; payload: { name: string } }
 *   | { type: 'AVATAR_CHANGED'; payload: { url: string } }
 *
 * const userEvents = createEventBus<UserEvent>()
 * ```
 */
export function createEventBus<E extends { type: string }>() {
  const bus$ = new Subject<E>()

  return {
    emit: (event: E) => bus$.next(event),
    all$: bus$.pipe(share()),
    ofType: <T extends E['type']>(type: T) =>
      bus$.pipe(
        filter((event): event is Extract<E, { type: T }> => event.type === type),
        share(),
      ),
    complete: () => bus$.complete(),
  }
}
