
<template>
  <main>
    <Header />
    <RouterView />
  </main>
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router';
import Header from './components/layout/Header.vue';
</script>

<!-- <style lang="css" scoped>
main {
    padding-left: 120px;
    padding-right: 120px;
}
</style> -->