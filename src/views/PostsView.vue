<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { api } from '@/api/client'
import { PostsListSchema } from '@/schemas/posts'
import { queryKeys } from '@/queries/keys'
import { useRxState } from '@/composables/rx'
import { usePostsFeature } from '@/composables/usePostsFeature'

// MVI Feature 초기화
const { model, intent, state$ } = usePostsFeature()

// RxJS Observable을 Vue ref로 변환
const { state } = useRxState(state$, {
  initialValue: model.currentState,
  shallow: true,
})

// TanStack Query를 사용한 API 호출
const {
  data: posts,
  isLoading,
  error,
  refetch,
} = useQuery({
  queryKey: queryKeys.posts.lists(),
  queryFn: async () => {
    return await api.get('https://koreanjson.com/posts', PostsListSchema)
  },
})

// 에러 메시지 변환
const errorMessage = computed(() => {
  if (!error.value) return null
  return error.value instanceof Error ? error.value.message : '포스트를 불러오는데 실패했습니다.'
})

// 포스트 토글 - Intent 호출
const togglePost = (postId: number) => {
  intent.togglePost(postId)
}
</script>

<template>
  <div class="posts-view">
    <h1>포스트 목록</h1>

    <div class="actions">
      <button @click="() => refetch()" :disabled="isLoading">
        {{ isLoading ? '로딩 중...' : '새로고침' }}
      </button>
    </div>

    <!-- 에러 메시지 -->
    <div v-if="errorMessage" class="error">
      {{ errorMessage }}
    </div>

    <!-- 로딩 상태 -->
    <div v-if="isLoading && !posts" class="loading">포스트를 불러오는 중...</div>

    <!-- 포스트 목록 -->
    <div v-else-if="posts" class="posts-list">
      <div v-for="post in posts" :key="post.id" class="post-item">
        <div class="post-header" @click="togglePost(post.id)">
          <h3>{{ post.id }}. {{ post.title }}</h3>
          <span class="toggle-icon">
            {{ state.expandedPostId === post.id ? '▼' : '▶' }}
          </span>
        </div>

        <!-- 상세 내용 (클릭 시 확장) -->
        <div v-if="state.expandedPostId === post.id" class="post-details">
          <div class="post-content">
            <strong>내용:</strong>
            <p>{{ post.content }}</p>
          </div>
          <div class="post-meta">
            <p><strong>작성자 ID:</strong> {{ post.UserId }}</p>
            <p>
              <strong>생성일:</strong> {{ new Date(post.createdAt).toLocaleString('ko-KR') }}
            </p>
            <p>
              <strong>수정일:</strong> {{ new Date(post.updatedAt).toLocaleString('ko-KR') }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- API 응답 예시 (첫 번째 포스트) -->
    <details v-if="posts && posts.length > 0" class="response-example">
      <summary>API 응답 예시 (첫 번째 포스트)</summary>
      <pre>{{ JSON.stringify(posts[0], null, 2) }}</pre>
    </details>
  </div>
</template>

<style scoped>
.posts-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

h1 {
  color: #2c3e50;
  margin-bottom: 1.5rem;
}

.actions {
  margin-bottom: 1.5rem;
}

button {
  padding: 0.5rem 1rem;
  background: #42b983;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

button:hover:not(:disabled) {
  background: #359268;
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.error {
  padding: 1rem;
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 4px;
  color: #c33;
  margin-bottom: 1rem;
}

.loading {
  text-align: center;
  padding: 2rem;
  color: #666;
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.post-item {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  background: white;
}

.post-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  cursor: pointer;
  background: #f8f9fa;
  transition: background 0.2s;
}

.post-header:hover {
  background: #e9ecef;
}

.post-header h3 {
  margin: 0;
  font-size: 1rem;
  color: #2c3e50;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.toggle-icon {
  margin-left: 1rem;
  color: #42b983;
  font-size: 0.875rem;
}

.post-details {
  padding: 1rem;
  border-top: 1px solid #ddd;
  background: white;
}

.post-content {
  margin-bottom: 1rem;
}

.post-content p {
  margin: 0.5rem 0 0 0;
  line-height: 1.6;
  color: #444;
}

.post-meta {
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.post-meta p {
  margin: 0.25rem 0;
  font-size: 0.875rem;
  color: #666;
}

.response-example {
  margin-top: 2rem;
  padding: 1rem;
  background: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.response-example summary {
  cursor: pointer;
  font-weight: 600;
  color: #2c3e50;
}

.response-example pre {
  margin-top: 1rem;
  padding: 1rem;
  background: #2c3e50;
  color: #42b983;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 0.875rem;
}
</style>
