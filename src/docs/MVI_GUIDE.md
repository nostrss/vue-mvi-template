# MVI (Model-View-Intent) Architecture Guide

## 개요

MVI는 **단방향 데이터 흐름**을 기반으로 한 아키텍처 패턴입니다. Cycle.js에서 처음 소개되었으며, RxJS와 자연스럽게 통합됩니다.

```
┌─────────────────────────────────────────────────┐
│                    View (Vue)                   │
│  - 사용자 입력 캡처                              │
│  - 상태 렌더링                                   │
└─────────────────┬───────────────────────────────┘
                  │ User Events
                  ▼
┌─────────────────────────────────────────────────┐
│                 Intent (RxJS)                   │
│  - 사용자 의도 해석                              │
│  - Observable 변환 (debounce, filter 등)        │
└─────────────────┬───────────────────────────────┘
                  │ Actions
                  ▼
┌─────────────────────────────────────────────────┐
│                 Model (State)                   │
│  - 상태 저장                                     │
│  - Reducer로 상태 업데이트                       │
└─────────────────┬───────────────────────────────┘
                  │ New State
                  ▼
                View (렌더링)
```

## 핵심 개념

### 1. Model (모델)

상태(State)와 상태 변환 로직(Reducer)을 담당합니다.

```typescript
// State 타입 정의
interface State {
  count: number
  items: string[]
  isLoading: boolean
  error: string | null
}

// Action 타입 정의
type Action =
  | { type: 'INCREMENT' }
  | { type: 'DECREMENT' }
  | { type: 'ADD_ITEM'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }

// Reducer - 순수 함수
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'INCREMENT':
      return { ...state, count: state.count + 1 }
    case 'DECREMENT':
      return { ...state, count: state.count - 1 }
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.payload] }
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    default:
      return state
  }
}
```

### 2. Intent (인텐트)

사용자의 **의도**를 해석하여 Action으로 변환합니다. RxJS를 활용하여 복잡한 비동기 흐름을 처리합니다.

```typescript
import { Subject, merge, debounceTime, switchMap, map } from 'rxjs'

class Intent {
  // 사용자 입력 스트림
  private increment$ = new Subject<void>()
  private searchInput$ = new Subject<string>()

  // Action 스트림으로 변환
  get actions$() {
    return merge(
      // 단순 액션
      this.increment$.pipe(
        map(() => ({ type: 'INCREMENT' }))
      ),

      // 복잡한 비동기 처리 (디바운스)
      this.searchInput$.pipe(
        debounceTime(300),
        switchMap(query => this.searchApi(query)),
        map(results => ({ type: 'SET_RESULTS', payload: results }))
      )
    )
  }

  // View에서 호출하는 메서드
  increment() {
    this.increment$.next()
  }

  search(query: string) {
    this.searchInput$.next(query)
  }
}
```

### 3. View (뷰)

Vue 컴포넌트로 구현됩니다. 상태를 렌더링하고, 사용자 입력을 Intent로 전달합니다.

```vue
<script setup lang="ts">
import { useRxState } from '@/composables/rx'
import { useFeature } from './index'

const { intent, state$ } = useFeature()

// RxJS Observable → Vue ref
const { state } = useRxState(state$)

// Intent 호출
function handleClick() {
  intent.increment()
}
</script>

<template>
  <div>
    <p>Count: {{ state.count }}</p>
    <button @click="handleClick">+</button>
  </div>
</template>
```

## 폴더 구조

```
src/features/
└── counter/
    ├── model.ts      # State + Reducer
    ├── intent.ts     # Intent (사용자 액션 → Observable)
    ├── View.vue      # View 컴포넌트
    └── index.ts      # Feature 진입점 (composable)
```

## 구현 단계

### Step 1: Model 정의

```typescript
// features/counter/model.ts
import { BehaviorSubject } from 'rxjs'

export interface CounterState {
  count: number
}

export type CounterAction =
  | { type: 'INCREMENT' }
  | { type: 'DECREMENT' }
  | { type: 'SET'; payload: number }

export const initialState: CounterState = { count: 0 }

export function reducer(state: CounterState, action: CounterAction): CounterState {
  switch (action.type) {
    case 'INCREMENT':
      return { ...state, count: state.count + 1 }
    case 'DECREMENT':
      return { ...state, count: state.count - 1 }
    case 'SET':
      return { ...state, count: action.payload }
    default:
      return state
  }
}

export class CounterModel {
  private state$ = new BehaviorSubject<CounterState>(initialState)

  get state() {
    return this.state$.asObservable()
  }

  get currentState() {
    return this.state$.getValue()
  }

  dispatch(action: CounterAction) {
    const newState = reducer(this.currentState, action)
    this.state$.next(newState)
  }

  destroy() {
    this.state$.complete()
  }
}
```

### Step 2: Intent 정의

```typescript
// features/counter/intent.ts
import { Subject, merge, map } from 'rxjs'
import type { CounterAction } from './model'

export class CounterIntent {
  private increment$ = new Subject<void>()
  private decrement$ = new Subject<void>()

  get actions$() {
    return merge(
      this.increment$.pipe(map(() => ({ type: 'INCREMENT' }) as CounterAction)),
      this.decrement$.pipe(map(() => ({ type: 'DECREMENT' }) as CounterAction))
    )
  }

  increment() {
    this.increment$.next()
  }

  decrement() {
    this.decrement$.next()
  }

  destroy() {
    this.increment$.complete()
    this.decrement$.complete()
  }
}
```

### Step 3: Feature Composable 생성

```typescript
// features/counter/index.ts
import { onUnmounted } from 'vue'
import { CounterModel } from './model'
import { CounterIntent } from './intent'

export function useCounterFeature() {
  const model = new CounterModel()
  const intent = new CounterIntent()

  // Intent → Model 연결
  const subscription = intent.actions$.subscribe(action => {
    model.dispatch(action)
  })

  onUnmounted(() => {
    subscription.unsubscribe()
    model.destroy()
    intent.destroy()
  })

  return {
    model,
    intent,
    state$: model.state
  }
}

export { default as CounterView } from './View.vue'
```

### Step 4: View 구현

```vue
<!-- features/counter/View.vue -->
<script setup lang="ts">
import { useRxState } from '@/composables/rx'
import { useCounterFeature } from './index'

const { intent, state$ } = useCounterFeature()
const { state } = useRxState(state$, { initialValue: { count: 0 } })
</script>

<template>
  <div>
    <h2>Counter: {{ state.count }}</h2>
    <button @click="intent.decrement()">-</button>
    <button @click="intent.increment()">+</button>
  </div>
</template>
```

## RxJS 활용 패턴

### 디바운스

```typescript
this.searchInput$.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap(query => searchApi(query))
)
```

### 쓰로틀

```typescript
this.scroll$.pipe(
  throttleTime(100),
  map(() => ({ type: 'LOAD_MORE' }))
)
```

### 병렬 요청

```typescript
forkJoin([
  fetchUsers(),
  fetchPosts()
]).pipe(
  map(([users, posts]) => ({ type: 'SET_DATA', payload: { users, posts } }))
)
```

### 에러 핸들링

```typescript
this.submit$.pipe(
  switchMap(data =>
    from(saveData(data)).pipe(
      map(() => ({ type: 'SAVE_SUCCESS' })),
      catchError(err => of({ type: 'SAVE_ERROR', payload: err.message }))
    )
  )
)
```

## 장점

1. **단방향 데이터 흐름**: 상태 변화 추적이 명확함
2. **테스트 용이**: Reducer는 순수 함수, Intent는 Observable 테스트 가능
3. **RxJS 통합**: 복잡한 비동기 처리를 선언적으로 표현
4. **관심사 분리**: Model, Intent, View의 역할이 명확함

## 단점

1. **학습 곡선**: RxJS와 MVI 패턴 모두 학습 필요
2. **보일러플레이트**: 작은 기능에도 여러 파일 필요
3. **로직 분산**: Intent와 Model 사이를 오가며 코드 확인 필요

## 언제 사용하면 좋은가?

- 복잡한 비동기 흐름이 있는 기능
- 사용자 입력에 대한 세밀한 제어가 필요한 경우 (디바운스, 쓰로틀)
- 실시간 데이터 처리 (WebSocket, SSE)
- 상태 변화 히스토리가 중요한 기능
