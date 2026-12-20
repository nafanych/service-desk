
<template>
    <main>
        <Banner />
        <Services />
        <Applications :applications="applicationsStore.applications.slice(0, 3)" compact />
    </main>
</template>

<script setup lang="ts">
import { useApplicationsStore } from '@/stores/applicationsStore';
import Banner from '../sections/Banner.vue';
import Applications from '../sections/Applications.vue';
import Services from '../sections/Services.vue';

const applicationsStore = useApplicationsStore();
</script>

<style lang="css" scoped>
</style>