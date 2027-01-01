<template>
    <main :key="$route.path">
        <div class="top-bar">
            <div class="title">{{ queue ? 'Очередь исполнителя' : 'Мои заявки' }}</div>

            <Button
                v-if="!queue"
                label="Создать заявку"
                target-path="/my-applications/create"
                icon="add"
            />
        </div>

        <div class="toolbar" :class="{ queue }">
            <Input
                v-model="search"
                class="search-field"
                type="text"
                placeholder="Найти по теме или номеру"
                icon="search"
            />

            <CustomSelect
                v-model="status"
                :sections="['Все статусы', ...Object.keys(statuses)]"
            />

            <CustomSelect
                v-model="category"
                :sections="['Все категории', ...categories]"
            />

            <CustomSelect
                v-model="priority"
                :sections="['Все приоритеты', ...priorities]"
            />
        </div>

        <Applications
            :applications="filteredApplications"
            :queue="queue"
        />
    </main>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { categories, priorities, type ApplicationStatus } from '@shared/applications';
import { useApplicationsStore } from '@/stores/applicationsStore';
import Applications from '../sections/Applications.vue';
import Button from '../ui/Button.vue';
import CustomSelect from '../ui/CustomSelect.vue';
import Input from '../ui/Input.vue';

defineProps<{ queue?: boolean }>();

const applicationsStore = useApplicationsStore();

const search = ref('');
const status = ref('Все статусы');
const category = ref('Все категории');
const priority = ref('Все приоритеты');

const statuses: Record<string, ApplicationStatus> = {
    'Новые': 'Новая',
    'На проверке': 'На проверке',
    'В работе': 'В работе',
    'Закрытые': 'Закрыта',
    'Отклонённые': 'Отклонена'
};

const filteredApplications = computed(() => {
    const query = search.value.trim().toLowerCase();

    return applicationsStore.applications.filter(application => {
        const matches = application.title.toLowerCase().includes(query) || `#${application.id}`.includes(query);

        return matches
            && (status.value === 'Все статусы' || application.status === statuses[status.value])
            && (category.value === 'Все категории' || application.theme === category.value)
            && (priority.value === 'Все приоритеты' || application.priority === priority.value);
    });
});
</script>

<style lang="css" scoped>
main {
    padding-top: 47px;
    padding-bottom: 60px;

    font-size: var(--fontSize-x);
    line-height: 21px;
}

.top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 14px;
}

.title {
    color: var(--text-color-title);
    font-size: 36px;
    font-weight: 800;
    line-height: 48px;
    letter-spacing: -0.02em;
}

.top-bar .button-content {
    width: 188px;
    font-weight: 600;
    letter-spacing: -0.008em;
}

.toolbar {
    display: grid;
    grid-template-columns: 1fr 206px 230px 218px;
    gap: 14px;

    margin-top: 38px;
    margin-bottom: 27px;
}

.queue {
    margin-bottom: 25px;
}
</style>
