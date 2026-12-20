<template>
    <main>
        <div class="top-bar">
            <div class="title">Мои заявки</div>

            <Button
                label="Создать заявку"
                target-path="/my-applications/create"
                icon="add"
            />
        </div>

        <div class="toolbar">
            <Input
                v-model="search"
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
                :sections="categories"
            />

            <CustomSelect
                v-model="priority"
                :sections="['Все приоритеты', 'Высокий', 'Средний', 'Низкий']"
            />
        </div>

        <Applications :applications="filteredApplications" />
    </main>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { ApplicationStatus } from '@shared/applications';
import { useApplicationsStore } from '@/stores/applicationsStore';
import Applications from '../sections/Applications.vue';
import Button from '../ui/Button.vue';
import CustomSelect from '../ui/CustomSelect.vue';
import Input from '../ui/Input.vue';

const applicationsStore = useApplicationsStore();

const search = ref('');
const status = ref('Все статусы');
const category = ref('Все категории');
const priority = ref('Все приоритеты');

const categories = ['Все категории', 'Техника', 'Доступы', 'Программы', 'Сеть и интернет', 'Почта', 'Другие вопросы'];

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

.toolbar :deep(.input-content) {
    height: 46px;

    border: 1px solid #DCE2ED;
    border-radius: 10px;
    background-color: #fff;
}

.toolbar :deep(.input-content:focus-within) {
    border-color: var(--color-main);
}

.toolbar :deep(.input-content img) {
    margin-left: 15px;
}

.toolbar :deep(input) {
    padding-left: 10px;
    min-width: 0;
    letter-spacing: -0.008em;
    user-select: text;
}

.toolbar :deep(input::placeholder) {
    color: #8190a8;
}
</style>