<template>
    <section :class="{ recent: compact }">
        <div v-if="compact" class="heading">
            <div class="title">Последние заявки</div>

            <RouterLink class="all-applications" to="/my-applications">
                Все заявки
                <img src="/images/svg/arrow_left.svg" alt="" />
            </RouterLink>
        </div>

        <div v-if="applicationsStore.error" role="alert">{{ applicationsStore.error }}</div>

        <div v-else class="applications" :class="{ compact }">
            <div class="row headings">
                <span>Номер</span>
                <span>Тема</span>
                <span>Статус</span>
                <span v-if="!compact">Приоритет</span>
                <span>Исполнитель</span>
                <span>Изменено</span>
            </div>

            <RouterLink
                v-for="application in applications"
                :key="application.id"
                :to="`/my-applications/${application.id}`"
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

                <span class="executor">{{ application.executor || 'Не назначен' }}</span>
                <span class="date">{{ applicationsStore.formatDate(application.edit) }}</span>

                <img class="chevron" src="/images/svg/applications/chevron.svg" alt="" />
            </RouterLink>
        </div>
    </section>
</template>

<script setup lang="ts">
import type { Application } from '@shared/applications';
import { useApplicationsStore } from '@/stores/applicationsStore';

const applicationsStore = useApplicationsStore();

interface ApplicationsProps {
    applications: Application[];
    compact?: boolean;
}

defineProps<ApplicationsProps>();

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
