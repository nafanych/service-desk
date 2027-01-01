<template>
    <section :class="{ recent: compact }">
        <div v-if="compact" class="heading">
            <div class="title">Последние заявки</div>

            <RouterLink class="all-applications" to="/my-applications">
                Все заявки
                <img src="/images/svg/arrow_left.svg" alt="" />
            </RouterLink>
        </div>

        <div v-if="firstApplication" class="featured fade-in">
            <img :src="`/images/svg/${icons[firstApplication.theme]}.svg`" alt="" />

            <RouterLink class="subject" :to="`/queue/${firstApplication.id}`">
                <span class="application-title">{{ firstApplication.title }}</span>

                <span>
                    #{{ firstApplication.id }} · {{ firstApplication.author }} ·
                    {{ applicationsStore.formatDate(firstApplication.edit) }}
                </span>
            </RouterLink>

            <span class="status new">
                <img src="/images/svg/applications/new.svg" alt="" />
                {{ firstApplication.status }}
            </span>

            <span class="priority">
                <img :src="`/images/svg/applications/${priorities[firstApplication.priority]}.svg`" alt="" />
                {{ firstApplication.priority }}
            </span>

            <Button
                label="Взять в работу"
                :loading="isTaking"
                @click="takeApplication(firstApplication.id)"
            />
        </div>

        <div v-if="error" class="error" role="alert">{{ error }}</div>

        <div v-if="applicationsStore.loading" class="loader" role="status" aria-label="Загрузка"></div>

        <div v-else-if="applicationsStore.error" role="alert">{{ applicationsStore.error }}</div>

        <div v-else class="applications fade-in" :class="{ compact }">
            <div class="row headings">
                <span>Номер</span>
                <span>Тема</span>
                <span>Статус</span>
                <span v-if="!compact">Приоритет</span>
                <span>{{ queue ? 'Заявитель' : 'Исполнитель' }}</span>
                <span>Изменено</span>
            </div>

            <RouterLink
                v-for="application in rows"
                :key="application.id"
                :to="`/${queue ? 'queue' : 'my-applications'}/${application.id}`"
                class="row application"
            >
                <span class="number">#{{ application.id }}</span>

                <div class="subject">
                    <span class="application-title">{{ application.title }}</span>
                    <span v-if="!compact" class="theme">{{ application.theme }}</span>
                </div>

                <span class="status" :class="statuses[application.status]">
                    <img :src="`/images/svg/applications/${statuses[application.status]}.svg`" alt="" />
                    {{ application.status }}
                </span>

                <span v-if="!compact" class="priority">
                    <img :src="`/images/svg/applications/${priorities[application.priority]}.svg`" alt="" />
                    {{ application.priority }}
                </span>

                <span class="executor">{{ queue ? application.author : application.executor || 'Не назначен' }}</span>
                <span class="date">{{ applicationsStore.formatDate(application.edit) }}</span>

                <img class="chevron" src="/images/svg/applications/chevron.svg" alt="" />
            </RouterLink>
        </div>
    </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import Button from '../ui/Button.vue';
import type { Application } from '@shared/applications';
import { useApplicationsStore } from '@/stores/applicationsStore';

const applicationsStore = useApplicationsStore();

interface ApplicationsProps {
    applications: Application[];
    compact?: boolean;
    queue?: boolean;
}

const props = defineProps<ApplicationsProps>();
const router = useRouter();

const isTaking = ref(false);
const error = ref('');

const icons: Record<string, string> = {
    'Техника': 'pc',
    'Доступы': 'key',
    'Программы': 'window',
    'Сеть и интернет': 'wifi',
    'Почта': 'mail',
    'Другие вопросы': 'who'
};

const firstApplication = computed(() => {
    const first = props.applications[0];

    if (props.queue && first?.status === 'Новая' && !first.executor) {
        return first;
    }
});

const rows = computed(() => firstApplication.value ? props.applications.slice(1) : props.applications);

const takeApplication = async (id: number) => {
    if (isTaking.value) return;

    isTaking.value = true;
    error.value = '';

    try {
        await applicationsStore.changeStatus(id, 'В работе');
        await router.push(`/queue/${id}`);
    } catch (err) {
        error.value = err instanceof Error ? err.message : 'не удалось взять заявку в работу';
    } finally {
        isTaking.value = false;
    }
};

const { statuses, priorities } = applicationsStore;
</script>

<style lang="css" scoped>
.recent {
    padding-top: 42px;
    padding-bottom: 60px;
}

.heading {
    display: flex;
    align-items: center;
    justify-content: space-between;

    margin-bottom: 20px;
}

.title {
    color: var(--text-color-title);
    font-size: 28px;
    font-weight: 800;
    line-height: 38px;
    letter-spacing: -0.02em;
}

.all-applications {
    display: flex;
    align-items: center;
    gap: 8px;

    height: 32px;

    color: var(--color-main);
    text-decoration: none;
    font-size: var(--fontSize-x);
    font-weight: 600;
    line-height: 21px;
    letter-spacing: -0.008em;
}

.all-applications:hover {
    text-decoration: underline;
}

.featured {
    display: grid;
    grid-template-columns: 67px 1fr 166px 234px 174px;
    align-items: center;

    min-height: 102px;
    margin-bottom: 24px;
    padding: 18px 25px 18px 23px;

    background-color: #fff;
    border: 1px solid #E2E7F1;
    border-radius: 16px;
    box-shadow: 0 3px 12px #16316E08;

    font-size: var(--fontSize-l);
}

.featured .subject {
    min-width: 0;
    gap: 5px;

    color: var(--text-color-main);
    text-decoration: none;
}

.featured .application-title {
    font-size: 18px;
    line-height: 26px;
}

.featured .button-content {
    justify-content: flex-start;

    height: 44px;
    padding-left: 12px;

    font-size: var(--fontSize-x);
    font-weight: 600;
}

.error {
    margin-bottom: 16px;
    color: #B42318;
}

.applications {
    background-color: #fff;
    border: 1px solid #E2E7F1;
    border-radius: 16px;
    box-shadow: 0 3px 12px #16316E08;

    color: var(--text-color-main);
    font-size: var(--fontSize-l);
    line-height: 20px;
    letter-spacing: -0.008em;
}

.row {
    display: grid;
    grid-template-columns: 102px 1fr 173px 177px 161px 154px 18px;
    align-items: center;

    padding-left: 25px;
    padding-right: 26px;
}

.compact .row {
    grid-template-columns: 111px 1fr 236px 185px 131px 18px;
}

.headings {
    height: 46px;

    border-radius: 16px 16px 0 0;
    background-color: #F9FBFE;

    font-size: 13px;
    font-weight: 500;
    line-height: 19px;
}

.headings:only-child {
    border-radius: 16px;
}

.application {
    color: inherit;
    text-decoration: none;

    min-height: 76px;
    padding-top: 12px;
    padding-bottom: 12px;

    border-top: 1px solid #E2E7F1;
}

.application:focus-visible {
    outline: 2px solid var(--color-main);
    outline-offset: -2px;
}

.compact .application {
    min-height: 66px;
}

.number {
    font-weight: 500;
}

.subject {
    display: flex;
    flex-direction: column;
    gap: 3px;

    padding-right: 12px;
    word-break: break-word;
}

.application-title {
    color: var(--text-color-title);
    font-size: var(--fontSize-x);
    font-weight: 600;
    line-height: 22px;
}

.theme {
    font-size: 13px;
    line-height: 18px;
}

.executor {
    padding-right: 12px;
    color: var(--text-color-desc);
    word-break: break-word;
}
</style>

<style src="../../assets/application.css" scoped></style>
