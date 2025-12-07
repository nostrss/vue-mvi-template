import { Subject, merge, map, debounceTime, distinctUntilChanged, type Observable } from 'rxjs'
import type { PostsAction } from '@/features/posts/postsModel'

/**
 * Intent - 사용자 의도를 Action으로 변환
 *
 * 포스트 토글 클릭 이벤트를 RxJS 스트림으로 처리합니다.
 */
export class PostsIntent {
  // 사용자 입력 Subject들
  private togglePost$ = new Subject<number>()
  private collapseAll$ = new Subject<void>()

  /**
   * 모든 Intent를 Action 스트림으로 변환
   */
  get actions$(): Observable<PostsAction> {
    return merge(
      // 포스트 토글 - debounce + distinctUntilChanged 적용
      this.togglePost$.pipe(
        debounceTime(100), // 100ms 내 중복 클릭 방지
        distinctUntilChanged(), // 같은 ID 연속 클릭 무시
        map((postId) => ({ type: 'TOGGLE_POST', payload: postId }) as PostsAction),
      ),

      // 전체 접기
      this.collapseAll$.pipe(map(() => ({ type: 'COLLAPSE_ALL' }) as PostsAction)),
    )
  }

  /**
   * Public 메서드 - View에서 호출
   */
  togglePost(postId: number) {
    this.togglePost$.next(postId)
  }

  collapseAll() {
    this.collapseAll$.next()
  }

  /**
   * 리소스 정리
   */
  destroy() {
    this.togglePost$.complete()
    this.collapseAll$.complete()
  }
}

/**
 * Intent 인스턴스 생성 헬퍼
 */
export function createPostsIntent() {
  return new PostsIntent()
}
