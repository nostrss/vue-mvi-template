## Development Commands

```bash
pnpm dev          # Start development server
pnpm build        # Type check and production build
pnpm test:unit    # Run Vitest unit tests
pnpm lint         # ESLint check and auto-fix
pnpm format       # Prettier formatting
pnpm type-check   # vue-tsc type checking
```

## Architecture

### Tech Stack

- Vue 3 + TypeScript + Vite
- Pinia (State Management)
- Vue Router
- TanStack Vue Query (Server State)
- RxJS (Reactive Programming)
- Zod (Schema Validation)

### File Naming Conventions

**Vue Components (`.vue`)**: PascalCase

- Page components: `[PageName]View.vue` (e.g., `HomeView.vue`, `PostsView.vue`)
- General components: `[ComponentName].vue` (e.g., `UserCard.vue`, `ExampleView.vue`)

**TypeScript Files (`.ts`)**: camelCase

- MVI Pattern:
  - Model: `[featureName]Model.ts` (e.g., `postsModel.ts`)
  - Intent: `[featureName]Intent.ts` (e.g., `postsIntent.ts`)
  - Feature Composable: `use[FeatureName]Feature.ts` (e.g., `usePostsFeature.ts`)
  - Schema: `[featureName]Schema.ts` (e.g., `postsSchema.ts`)
  - Queries: `[featureName]Queries.ts` (e.g., `postsQueries.ts`)
- Pinia Store: `[featureName]Store.ts` (e.g., `counterStore.ts`)
- Composables: `use[Name].ts` (e.g., `useRxState.ts`, `useRxWatch.ts`)
- Utilities/Common: `[purpose].ts` (e.g., `client.ts`, `factory.ts`, `events.ts`)

**Directories**: lowercase

- Features: feature name (e.g., `posts/`, `counter/`, `example/`)
- Common: `shared/`, `features/`, `composables/`

### Folder Structure

Feature-based structure grouping code by functionality:

```
src/
├── features/           # Feature modules (MVI pattern)
│   ├── posts/         # Example: Posts feature
│   │   ├── postsModel.ts       # State + Actions + Reducer
│   │   ├── postsIntent.ts      # User action streams
│   │   ├── usePostsFeature.ts  # M+I connection composable
│   │   ├── postsSchema.ts      # Zod schemas
│   │   ├── postsQueries.ts     # Query keys
│   │   └── index.ts
│   ├── example/       # Example: Complex UI state management
│   │   ├── components/
│   │   │   └── ExampleView.vue
│   │   ├── exampleModel.ts
│   │   ├── exampleIntent.ts
│   │   ├── useExampleFeature.ts
│   │   └── index.ts
│   └── counter/       # Example: Simple Pinia store
│       ├── counterStore.ts
│       └── index.ts
├── shared/            # Shared resources
│   ├── api/          # API client
│   │   └── client.ts
│   ├── composables/  # Common composables
│   │   └── rx/      # RxJS composables
│   │       ├── useRxState.ts
│   │       ├── useRxWatch.ts
│   │       └── index.ts
│   ├── queries/     # Query key factory
│   │   ├── factory.ts
│   │   └── index.ts
│   ├── schemas/     # Common Zod schemas
│   │   ├── commonSchema.ts
│   │   └── index.ts
│   ├── streams/     # Event bus
│   │   └── events.ts
│   └── types/       # Common types
├── router/          # Vue Router configuration
│   └── index.ts
├── plugins/         # Vue plugins (Query, Pinia, etc.)
│   └── query.ts
├── views/           # Route page components
│   ├── HomeView.vue
│   ├── PostsView.vue
│   └── AboutView.vue
├── App.vue
└── main.ts
```

### Key Patterns

**API Client (`src/shared/api/client.ts`)**

- Fetch wrapper with built-in Zod schema-based response validation
- Pass schema to `api.get()`, `api.post()`, etc. for type-safe responses
- Environment variable: `VITE_API_BASE_URL` (default: `/api`)
- **Important**: API calls should **always be made through TanStack Query (`useQuery`, `useMutation`)**
  - Do not call `api.get()`, `api.post()`, etc. directly
  - TanStack Query handles caching, refetching, and loading/error state management automatically
  - Example: `useQuery({ queryKey: postsQueryKeys.lists(), queryFn: () => api.get(...) })`

**Query Keys (`src/shared/queries/factory.ts`)**

- Factory pattern for managing TanStack Query keys
- Create query key hierarchy for new domains using `createQueryKeyFactory()` helper
- Example:
  ```typescript
  export const postsQueryKeys = {
    all: ['posts'] as const,
    lists: () => [...postsQueryKeys.all, 'list'],
    list: (filters) => [...postsQueryKeys.lists(), filters],
    details: () => [...postsQueryKeys.all, 'detail'],
    detail: (id) => [...postsQueryKeys.details(), id],
  }
  ```

**MVI Pattern (`src/features/`)**

Unidirectional data flow pattern for complex UI state management:

- **Model** (`*Model.ts`):
  - Define State interface and Actions types
  - Implement state transformation logic with pure function reducer
  - Manage state stream with BehaviorSubject
  - Provides `model.state` (Observable), `model.currentState` (current value), `model.dispatch(action)`

- **Intent** (`*Intent.ts`):
  - Transform user actions into Observable streams
  - Apply RxJS operators (debounce, distinctUntilChanged, switchMap, etc.)
  - Merge multiple Subjects into single actions$ Observable
  - Provide public methods for View to call (e.g., `intent.togglePost(id)`)

- **Feature Composable** (`use*Feature.ts`):
  - Create and connect Model and Intent instances
  - Subscribe to `intent.actions$` to call `model.dispatch()`
  - Unsubscribe and cleanup in `onUnmounted`
  - Return interface for use in View

- **View** (Vue component):
  - Convert Observable to Vue ref with `useRxState(state$)`
  - Bind Intent methods to event handlers
  - Contains only pure rendering logic

**State Management Selection Criteria**:

- **Complex UI state** → MVI Pattern (e.g., posts, example)
- **Simple global state** → Pinia (e.g., counter)
- **Server state** → TanStack Query
- **Cross-app events** → Event Bus (`appEvents`)

**RxJS Composables (`src/shared/composables/rx/`)**

- `useRxState(observable$, options)`: Convert Observable to Vue ref
  - `options.initialValue`: Set initial value
  - `options.shallow`: Recommended to use shallowRef for objects
  - `options.onError`: Error handler
  - Returns: `{ state, error, isLoading, unsubscribe }`
  - Automatically unsubscribes on component unmount

- `useRxWatch(() => ref.value)`: Convert Vue ref changes to Observable
  - Can chain RxJS operators on returned Observable
  - `useRxWatchMultiple([...])`: Combine multiple refs into one Observable

**Event Bus (`src/shared/streams/events.ts`)**

- Type-safe global event system
- `appEvents.emit({ type: 'EVENT_TYPE', payload: {...} })`: Emit events
- `appEvents.all$`: All events Observable
- `appEvents.ofType('EVENT_TYPE')`: Filter specific event types
- `createEventBus<EventType>()`: Create domain-specific event bus

**Schemas (`src/shared/schemas/commonSchema.ts`)**

- Zod schema definitions and common schemas
- `ApiResponseSchema`: API response wrapper schema
- `PaginationMetaSchema`, `PaginatedResponseSchema`: Pagination
- Feature-specific schemas defined in `*Schema.ts` in each feature folder

### Adding New Features Guide

1. Create `src/features/[featureName]/` directory
2. `[featureName]Model.ts`: Write State, Actions, Reducer, Model class
3. `[featureName]Intent.ts`: Write Intent class and action streams
4. `use[FeatureName]Feature.ts`: Write composable connecting Model and Intent
5. `[featureName]Schema.ts`: Define Zod schemas
6. `[featureName]Queries.ts`: Define Query keys (if using API)
7. `index.ts`: Export public API
8. `components/`: Write Vue components (PascalCase)

### Important Rules

- **Observable Cleanup**: Must unsubscribe and call `destroy()` in `onUnmounted`
- **Shallow Refs**: Use `shallow: true` option in `useRxState` for object states
- **Query Invalidation**: Smart invalidation using query key hierarchy
  - `queryClient.invalidateQueries({ queryKey: postsQueryKeys.all })`: Invalidate all posts queries
  - `queryClient.invalidateQueries({ queryKey: postsQueryKeys.detail(1) })`: Invalidate specific post only

### Path Alias

- `@` → `src/`
