import { watch, type WatchSource } from 'vue'
import { Observable, share } from 'rxjs'

/**
 * Vue ref를 RxJS Observable로 변환하는 composable
 *
 * @example
 * ```ts
 * const searchQuery = ref('')
 *
 * const searchResults$ = useRxWatch(() => searchQuery.value).pipe(
 *   debounceTime(300),
 *   distinctUntilChanged(),
 *   switchMap(query => searchApi(query))
 * )
 * ```
 */
export function useRxWatch<T>(
  source: WatchSource<T>,
  options: { immediate?: boolean } = {},
): Observable<T> {
  return new Observable<T>((subscriber) => {
    const stopWatch = watch(source, (value) => subscriber.next(value), {
      immediate: options.immediate ?? true,
    })

    return () => stopWatch()
  }).pipe(share())
}

/**
 * 여러 Vue ref를 하나의 Observable로 결합
 *
 * @example
 * ```ts
 * const firstName = ref('John')
 * const lastName = ref('Doe')
 *
 * const fullName$ = useRxWatchMultiple([
 *   () => firstName.value,
 *   () => lastName.value
 * ]).pipe(
 *   map(([first, last]) => `${first} ${last}`)
 * )
 * ```
 */
export function useRxWatchMultiple<T extends readonly WatchSource<unknown>[]>(
  sources: [...T],
  options: { immediate?: boolean } = {},
): Observable<{ [K in keyof T]: T[K] extends WatchSource<infer V> ? V : never }> {
  type ResultType = { [K in keyof T]: T[K] extends WatchSource<infer V> ? V : never }

  return new Observable<ResultType>((subscriber) => {
    const stopWatch = watch(
      sources as WatchSource<unknown>[],
      (values) => subscriber.next(values as ResultType),
      { immediate: options.immediate ?? true },
    )

    return () => stopWatch()
  }).pipe(share())
}
