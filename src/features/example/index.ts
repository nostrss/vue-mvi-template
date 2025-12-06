import { onUnmounted } from 'vue'
import { ExampleModel, createExampleModel, type ExampleState } from './model'
import { ExampleIntent, createExampleIntent } from './intent'

export { ExampleModel, ExampleIntent }
export type { ExampleState }

/**
 * MVI Feature Composable
 *
 * Model, Intent, View를 연결하는 composable
 *
 * @example
 * ```vue
 * <script setup>
 * const { model, intent, state$ } = useExampleFeature()
 *
 * // Intent를 통해 사용자 액션 처리
 * intent.increment()
 *
 * // state$를 useRxState로 구독하여 View에 렌더링
 * const { state } = useRxState(state$)
 * </script>
 * ```
 */
export function useExampleFeature() {
  const model = createExampleModel()
  const intent = createExampleIntent()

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

// View 컴포넌트 export
export { default as ExampleView } from './ExampleView.vue'
