/**
 * Query Key 팩토리 생성 헬퍼
 *
 * 새로운 도메인의 기본 쿼리 키 구조를 쉽게 생성할 수 있습니다.
 *
 * @example
 * ```ts
 * // features/users/users.queries.ts
 * export const queryKeys = createQueryKeyFactory('users')
 *
 * // 사용
 * queryKeys.all            // ['users']
 * queryKeys.lists()        // ['users', 'list']
 * queryKeys.list({ role: 'admin' })  // ['users', 'list', { role: 'admin' }]
 * queryKeys.detail(1)      // ['users', 'detail', 1]
 * ```
 */
export function createQueryKeyFactory<T extends string>(domain: T) {
  const all = [domain] as const
  return {
    all,
    lists: () => [...all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...all, 'list', filters] as const,
    details: () => [...all, 'detail'] as const,
    detail: (id: number | string) => [...all, 'detail', id] as const,
  }
}
