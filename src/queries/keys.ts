/**
 * Query Key 팩토리
 *
 * TanStack Query의 쿼리 키를 일관성 있게 관리하기 위한 팩토리 패턴
 *
 * 사용 예시:
 * - queryKeys.users.all - 모든 사용자 관련 쿼리 무효화
 * - queryKeys.users.lists() - 사용자 목록 쿼리
 * - queryKeys.users.list({ role: 'admin' }) - 필터링된 사용자 목록 쿼리
 * - queryKeys.users.detail(1) - 특정 사용자 상세 쿼리
 */
export const queryKeys = {
  // 예시: users 도메인
  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.users.lists(), filters] as const,
    details: () => [...queryKeys.users.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.users.details(), id] as const,
  },

  // 새 도메인 추가 예시:
  // posts: {
  //   all: ['posts'] as const,
  //   lists: () => [...queryKeys.posts.all, 'list'] as const,
  //   list: (filters: Record<string, unknown>) => [...queryKeys.posts.lists(), filters] as const,
  //   details: () => [...queryKeys.posts.all, 'detail'] as const,
  //   detail: (id: number) => [...queryKeys.posts.details(), id] as const,
  // },
}

/**
 * Query Key 팩토리 생성 헬퍼
 *
 * 새로운 도메인의 기본 쿼리 키 구조를 쉽게 생성할 수 있습니다.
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
