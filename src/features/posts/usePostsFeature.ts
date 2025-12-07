import { onUnmounted } from 'vue'
import { PostsModel, createPostsModel, type PostsState } from '@/features/posts/postsModel'
import { PostsIntent, createPostsIntent } from '@/features/posts/postsIntent'

export { PostsModel, PostsIntent }
export type { PostsState }

/**
 * Posts Feature Composable
 *
 * Model, Intent, View를 연결하는 composable
 *
 * @example
 * ```vue
 * <script setup>
 * const { model, intent, state$ } = usePostsFeature()
 *
 * // Intent를 통해 사용자 액션 처리
 * intent.togglePost(postId)
 *
 * // state$를 useRxState로 구독하여 View에 렌더링
 * const { state } = useRxState(state$, { initialValue: model.currentState })
 * </script>
 * ```
 */
export function usePostsFeature() {
  const model = createPostsModel()
  const intent = createPostsIntent()

  // Intent의 Action 스트림을 Model에 연결
  const subscription = intent.actions$.subscribe((action) => {
    model.dispatch(action)
  })

  // 컴포넌트 언마운트 시 정리
  onUnmounted(() => {
    subscription.unsubscribe()
    model.destroy()
    intent.destroy()
  })

  return {
    model,
    intent,
    state$: model.state,
  }
}
