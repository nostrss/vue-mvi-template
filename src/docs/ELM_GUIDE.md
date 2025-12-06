# Elm Architecture (MVU: Model-View-Update) Guide

## 개요

Elm Architecture는 Elm 언어에서 유래한 **단방향 데이터 흐름** 패턴입니다. Redux, Vuex 등 많은 상태 관리 라이브러리에 영감을 주었습니다.

```
┌─────────────────────────────────────────────────┐
│                    View (Vue)                   │
│  - 사용자 입력 캡처                              │
│  - 상태 렌더링                                   │
└─────────────────┬───────────────────────────────┘
                  │ Message
                  ▼
┌─────────────────────────────────────────────────┐
│                 Update (순수 함수)               │
│  - Message를 받아 상태 업데이트                  │
│  - 모든 로직이 이곳에 집중                       │
└─────────────────┬───────────────────────────────┘
                  │ New State
                  ▼
┌─────────────────────────────────────────────────┐
│                 Model (State)                   │
│  - 애플리케이션 상태 저장                        │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
                View (렌더링)
```

## 핵심 개념

### 1. Model (상태)

애플리케이션의 전체 상태를 담는 단일 객체입니다.

```typescript
interface Model {
  count: number
  items: string[]
  isLoading: boolean
}

const initialModel: Model = {
  count: 0,
  items: [],
  isLoading: false
}
```

### 2. Message (메시지)

상태 변화를 일으키는 **의도**를 나타내는 타입입니다.

```typescript
type Message =
  | { type: 'Increment' }
  | { type: 'Decrement' }
  | { type: 'SetCount'; value: number }
  | { type: 'AddItem'; item: string }
  | { type: 'RemoveItem'; index: number }
  | { type: 'SetLoading'; isLoading: boolean }
```

### 3. Update (업데이트)

Message를 받아 새로운 상태를 반환하는 **순수 함수**입니다. 모든 로직이 이곳에 집중됩니다.

```typescript
function update(model: Model, message: Message): Model {
  switch (message.type) {
    case 'Increment':
      return { ...model, count: model.count + 1 }

    case 'Decrement':
      return { ...model, count: model.count - 1 }

    case 'SetCount':
      return { ...model, count: message.value }

    case 'AddItem':
      return { ...model, items: [...model.items, message.item] }

    case 'RemoveItem':
      return {
        ...model,
        items: model.items.filter((_, i) => i !== message.index)
      }

    case 'SetLoading':
      return { ...model, isLoading: message.isLoading }

    default:
      return model
  }
}
```

### 4. View (뷰)

상태를 렌더링하고, 사용자 이벤트를 Message로 변환합니다.

```vue
<template>
  <div>
    <p>Count: {{ model.count }}</p>
    <button @click="send({ type: 'Increment' })">+</button>
    <button @click="send({ type: 'Decrement' })">-</button>
  </div>
</template>
```

## Vue 3에서 구현하기

### 폴더 구조

```
src/features/
└── counter/
    ├── types.ts      # Model, Message 타입
    ├── update.ts     # Update 함수
    ├── effects.ts    # Side Effects (옵션)
    ├── View.vue      # View 컴포넌트
    └── index.ts      # Feature composable
```

### Step 1: 타입 정의

```typescript
// features/counter/types.ts

export interface Model {
  count: number
}

export type Message =
  | { type: 'Increment' }
  | { type: 'Decrement' }
  | { type: 'Set'; value: number }

export const init: Model = { count: 0 }
```

### Step 2: Update 함수

```typescript
// features/counter/update.ts
import type { Model, Message } from './types'

export function update(model: Model, msg: Message): Model {
  switch (msg.type) {
    case 'Increment':
      return { ...model, count: model.count + 1 }
    case 'Decrement':
      return { ...model, count: model.count - 1 }
    case 'Set':
      return { ...model, count: msg.value }
    default:
      return model
  }
}
```

### Step 3: Side Effects (비동기 처리)

Elm Architecture에서 Side Effect는 별도 레이어에서 처리합니다.

```typescript
// features/counter/effects.ts
import type { Message } from './types'

export type Effect =
  | { type: 'None' }
  | { type: 'SaveToServer'; count: number }
  | { type: 'FetchCount' }

export async function runEffect(
  effect: Effect,
  dispatch: (msg: Message) => void
): Promise<void> {
  switch (effect.type) {
    case 'SaveToServer':
      await fetch('/api/count', {
        method: 'POST',
        body: JSON.stringify({ count: effect.count })
      })
      break

    case 'FetchCount':
      const res = await fetch('/api/count')
      const data = await res.json()
      dispatch({ type: 'Set', value: data.count })
      break

    case 'None':
    default:
      break
  }
}
```

### Step 4: Feature Composable

```typescript
// features/counter/index.ts
import { ref, readonly } from 'vue'
import { init, type Model, type Message } from './types'
import { update } from './update'
import { runEffect, type Effect } from './effects'

export function useCounterFeature() {
  const model = ref<Model>(init)

  function send(msg: Message) {
    model.value = update(model.value, msg)
  }

  function dispatch(effect: Effect) {
    runEffect(effect, send)
  }

  return {
    model: readonly(model),
    send,
    dispatch
  }
}

export { default as CounterView } from './View.vue'
```

### Step 5: View 구현

```vue
<!-- features/counter/View.vue -->
<script setup lang="ts">
import { useCounterFeature } from './index'

const { model, send } = useCounterFeature()
</script>

<template>
  <div>
    <h2>Counter: {{ model.count }}</h2>
    <button @click="send({ type: 'Decrement' })">-</button>
    <button @click="send({ type: 'Increment' })">+</button>
  </div>
</template>
```

## RxJS와 함께 사용하기

Elm Architecture를 RxJS와 결합하여 복잡한 비동기 처리를 할 수 있습니다.

```typescript
// features/search/index.ts
import { ref, readonly, onUnmounted } from 'vue'
import { Subject, debounceTime, distinctUntilChanged, switchMap, from } from 'rxjs'
import { init, type Model, type Message } from './types'
import { update } from './update'

export function useSearchFeature() {
  const model = ref<Model>(init)
  const message$ = new Subject<Message>()

  function send(msg: Message) {
    message$.next(msg)
  }

  // 디바운스가 필요한 검색 처리
  const searchSubscription = message$.pipe(
    filter((msg): msg is SearchMessage => msg.type === 'Search'),
    debounceTime(300),
    distinctUntilChanged((a, b) => a.query === b.query),
    switchMap(msg => from(searchApi(msg.query)))
  ).subscribe(results => {
    model.value = update(model.value, { type: 'SetResults', results })
  })

  // 일반 메시지 처리
  const messageSubscription = message$.pipe(
    filter(msg => msg.type !== 'Search')
  ).subscribe(msg => {
    model.value = update(model.value, msg)
  })

  onUnmounted(() => {
    searchSubscription.unsubscribe()
    messageSubscription.unsubscribe()
  })

  return {
    model: readonly(model),
    send
  }
}
```

## MVI와의 비교

| 항목 | MVI | Elm (MVU) |
|------|-----|-----------|
| **로직 위치** | Intent + Reducer에 분산 | Update에 집중 |
| **코드 리뷰** | 여러 파일 왔다갔다 | Update만 보면 됨 |
| **RxJS 의존도** | 필수 | 선택적 |
| **학습 곡선** | RxJS + MVI | 상대적으로 낮음 |
| **비동기 처리** | Intent에서 자연스럽게 | Effect 레이어 필요 |
| **새 팀원 온보딩** | 시간 필요 | 빠른 적응 |

## 장점

1. **모든 로직이 Update에 집중**: 코드 위치 예측 가능
2. **순수 함수**: 테스트 용이, 예측 가능한 상태 변화
3. **단순한 구조**: 새로운 팀원이 쉽게 이해
4. **코드 리뷰 용이**: Update만 확인하면 로직 파악 가능
5. **Redux/Vuex와 유사**: 기존 경험 활용 가능

## 단점

1. **Side Effect 처리**: 별도 레이어 필요
2. **보일러플레이트**: Message 타입 정의 필요
3. **복잡한 비동기**: RxJS 등 추가 도구 필요

## 언제 사용하면 좋은가?

- 팀 협업이 중요한 프로젝트
- 코드 일관성이 중요한 경우
- 상태 변화가 명확해야 하는 기능
- 테스트 커버리지가 중요한 프로젝트
- Redux/Vuex에 익숙한 팀

## 전환 예시: MVI → Elm

MVI에서 Elm으로 전환하는 방법:

### MVI 스타일
```typescript
// Intent
class Intent {
  private increment$ = new Subject()
  get actions$() {
    return this.increment$.pipe(map(() => ({ type: 'INCREMENT' })))
  }
  increment() { this.increment$.next() }
}

// Reducer (Model)
function reducer(state, action) {
  switch (action.type) {
    case 'INCREMENT': return { ...state, count: state.count + 1 }
  }
}
```

### Elm 스타일
```typescript
// Message
type Message = { type: 'Increment' }

// Update (모든 로직)
function update(model: Model, msg: Message): Model {
  switch (msg.type) {
    case 'Increment': return { ...model, count: model.count + 1 }
  }
}

// View에서 직접 호출
send({ type: 'Increment' })
```

차이점: Intent 레이어가 사라지고, View에서 직접 Message를 전달합니다.
