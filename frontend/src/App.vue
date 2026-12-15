
<template>
  <Header v-if="!route.meta.hideHeader" />
  <RouterView />
</template>

<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router';
import { onMounted } from 'vue';
import { authService } from '@/services/auth';
import { useAccountStore } from '@/stores/accountStore';
import Header from './components/layout/Header.vue';

const route = useRoute();
const accountStore = useAccountStore();

onMounted(async () => {
    try {
        const result = await authService.getSession();

        if (accountStore.accountData === undefined) {
            accountStore.accountData = result.data.account;
        }
    } catch (error) {
        console.error('не удалось проверить токен', error);
    };
});
</script>

<!-- <style lang="css" scoped>
main {
    padding-left: 120px;
    padding-right: 120px;
}
</style> -->
