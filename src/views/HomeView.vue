<script setup lang="ts">
import ExampleView from '@/components/ExampleView.vue'
</script>

<template>
  <div>
    <h1>Vue 3 + RxJS + MVI Template</h1>
    <p>RxJS, TanStack Query, Zod, MVI 아키텍처가 적용된 템플릿입니다.</p>

    <ExampleView />
  </div>
</template>

<style scoped>
h1 {
  margin-bottom: 10px;
}

p {
  color: var(--color-text);
  opacity: 0.8;
  margin-bottom: 30px;
}
</style>
