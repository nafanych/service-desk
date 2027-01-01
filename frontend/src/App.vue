<template>
    <div v-if="!route.matched.length" class="loader" role="status" aria-label="Загрузка"></div>

    <template v-else>
        <Header v-if="!route.meta.hideHeader" />
        <RouterView class="page" />
    </template>
</template>

<script setup lang="ts">
import { RouterView, useRoute, useRouter } from 'vue-router';
import { watch } from 'vue';
import { useAccountStore } from '@/stores/accountStore';
import { useApplicationsStore } from '@/stores/applicationsStore';
import Header from './components/layout/Header.vue';

const route = useRoute();
const router = useRouter();
const accountStore = useAccountStore();
const applicationsStore = useApplicationsStore();

watch([() => accountStore.accountData, () => route.path], ([account, path], previous, onCleanup) => {
    applicationsStore.applications = [];
    applicationsStore.error = '';
    applicationsStore.loading = false;

    if (!account) {
        if (account === null && route.meta.requiresAuth) {
            router.replace('/login');
        }

        return;
    }

    if (path === '/' || path === '/my-applications' || path === '/queue') {
        const controller = new AbortController();

        onCleanup(() => controller.abort());
        applicationsStore.loadApplications(controller.signal, path === '/queue');
    }
}, { immediate: true });
</script>
