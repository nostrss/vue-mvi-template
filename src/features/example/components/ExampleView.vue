<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { useRxState } from '@/shared/composables/rx'
import { useExampleFeature } from '@/features/example/useExampleFeature'

const { model, intent, state$ } = useExampleFeature()

// RxJS Observable을 Vue ref로 변환
const { state } = useRxState(state$, {
  initialValue: model.currentState,
  shallow: true,
})

// 로컬 폼 상태
const newItem = ref('')

// Intent 메서드 호출
function handleIncrement() {
  intent.increment()
}

function handleDecrement() {
  intent.decrement()
}

function handleAddItem() {
  if (newItem.value.trim()) {
    intent.addItem(newItem.value)
    newItem.value = ''
  }
}

function handleRemoveItem(index: number) {
  intent.removeItem(index)
}

function handleReset() {
  intent.reset()
  newItem.value = ''
}

// 컴포넌트 언마운트 시 정리
onUnmounted(() => {
  model.destroy()
  intent.destroy()
})
</script>

<template>
  <div class="example-feature">
    <h2>MVI Example Feature</h2>

    <!-- Counter Section -->
    <section class="counter-section">
      <h3>Counter: {{ state.count }}</h3>
      <div class="button-group">
        <button @click="handleDecrement">-</button>
        <button @click="handleIncrement">+</button>
        <button @click="handleReset">Reset</button>
      </div>
    </section>

    <!-- Items Section -->
    <section class="items-section">
      <h3>Items ({{ state.items.length }})</h3>

      <div class="add-item-form">
        <input
          v-model="newItem"
          placeholder="Add new item..."
          @keyup.enter="handleAddItem"
        />
        <button @click="handleAddItem">Add</button>
      </div>

      <ul v-if="state.items.length > 0" class="items-list">
        <li v-for="(item, index) in state.items" :key="index">
          <span>{{ item }}</span>
          <button @click="handleRemoveItem(index)">Remove</button>
        </li>
      </ul>
      <p v-else class="empty-message">No items yet.</p>
    </section>

    <!-- Loading & Error States -->
    <div v-if="state.isLoading" class="loading">Loading...</div>
    <div v-if="state.error" class="error">{{ state.error }}</div>
  </div>
</template>

<style scoped>
.example-feature {
  max-width: 400px;
  margin: 0 auto;
  padding: 20px;
}

h2 {
  margin-bottom: 20px;
  text-align: center;
}

h3 {
  margin-bottom: 10px;
}

section {
  margin-bottom: 30px;
  padding: 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.button-group {
  display: flex;
  gap: 10px;
}

.button-group button {
  padding: 8px 16px;
  cursor: pointer;
}

.add-item-form {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.add-item-form input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.add-item-form button {
  padding: 8px 16px;
  cursor: pointer;
}

.items-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.items-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px;
  border-bottom: 1px solid #eee;
}

.items-list li:last-child {
  border-bottom: none;
}

.items-list button {
  padding: 4px 8px;
  font-size: 12px;
  cursor: pointer;
}

.empty-message {
  color: #999;
  font-style: italic;
}

.loading {
  text-align: center;
  color: #666;
}

.error {
  color: red;
  text-align: center;
}
</style>
