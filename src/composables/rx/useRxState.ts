import { ref, shallowRef, onUnmounted, type Ref, type ShallowRef } from 'vue'
import { type Observable, type Subscription } from 'rxjs'

export interface UseRxStateOptions<T> {
  /** 초기값 */
  initialValue?: T
  /** 에러 핸들러 */
  onError?: (error: unknown) => void
  /** 완료 핸들러 */
  onComplete?: () => void
  /** shallow ref 사용 여부 (객체/배열에 권장) */
  shallow?: boolean
}

export interface UseRxStateReturn<T> {
  /** 현재 값 */
  state: Ref<T> | ShallowRef<T>
  /** 에러 상태 */
  error: Ref<unknown | null>
  /** 로딩 상태 (첫 값이 도착하기 전까지 true) */
  isLoading: Ref<boolean>
  /** 수동으로 구독 해제 */
  unsubscribe: () => void
}

/**
 * RxJS Observable을 Vue ref로 변환하는 composable
 *
 * 컴포넌트가 언마운트될 때 자동으로 구독이 해제됩니다.
 *
 * @example
 * ```ts
 * const { state, isLoading, error } = useRxState(
 *   interval(1000).pipe(take(5)),
 *   { initialValue: 0 }
 * )
 * ```
 */
export function useRxState<T>(
  source$: Observable<T>,
  options: UseRxStateOptions<T> = {},
): UseRxStateReturn<T> {
  const { initialValue, onError, onComplete, shallow = false } = options

  const state = shallow ? shallowRef<T>(initialValue as T) : ref<T>(initialValue as T)
  const error = ref<unknown | null>(null)
  const isLoading = ref(true)

  let subscription: Subscription | null = null

  subscription = source$.subscribe({
    next: (value) => {
      state.value = value
      isLoading.value = false
      error.value = null
    },
    error: (err) => {
      error.value = err
      isLoading.value = false
      onError?.(err)
    },
    complete: () => {
      isLoading.value = false
      onComplete?.()
    },
  })

  const unsubscribe = () => {
    subscription?.unsubscribe()
    subscription = null
  }

  onUnmounted(unsubscribe)

  return {
    state: state as Ref<T>,
    error,
    isLoading,
    unsubscribe,
  }
}
