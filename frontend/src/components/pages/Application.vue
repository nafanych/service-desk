<template>
    <main class="application-page">
        <RouterLink class="back" :to="queue ? '/queue' : '/my-applications'">
            <img src="/images/svg/applications/arrow-left.svg" alt="" />
            {{ queue ? 'Очередь заявок' : 'Мои заявки' }}
        </RouterLink>

        <div v-if="error" class="error" role="alert">{{ error }}</div>

        <div v-if="!application && !error" class="loader" role="status" aria-label="Загрузка"></div>

        <template v-if="application">
            <div class="page-title fade-in">
                <div class="subject">{{ application.title }}</div>

                <div class="status" :class="status">
                    <img :src="`/images/svg/applications/${status}.svg`" alt="" />
                    {{ application.status }}
                </div>

                <Button
                    v-if="queue && application.canEdit"
                    class="edit"
                    label="Редактировать"
                    variant-style="blue-no-background"
                    icon="applications/pencil"
                    :target-path="`/queue/${application.id}/edit`"
                />

                <Button
                    v-else-if="queue && application.status === 'Новая'"
                    class="take"
                    label="Взять в работу"
                    :loading="pendingStatus === 'В работе'"
                    @click="changeStatus('В работе')"
                />
            </div>

            <div class="columns fade-in">
                <div class="content">
                    <div class="panel request">
                        <div class="top-bar">
                            <div class="panel-title">Заявка #{{ application.id }}</div>
                            <div class="date">Создана {{ createdAt }}</div>
                        </div>

                        <div class="description">{{ application.description }}</div>

                        <div v-if="application.attachments.length" class="attachments">
                            <div class="title">Вложения</div>

                            <a
                                v-for="file in application.attachments"
                                :key="file.id"
                                :href="`/api/applications/${application.id}/files/${file.id}`"
                                :download="file.name"
                                class="file"
                            >
                                <div class="icon">
                                    <img
                                        :src="file.mimeType === 'application/pdf' ? '/images/svg/applications/paperclip.svg' : '/images/svg/applications/image.svg'"
                                        alt=""
                                    />
                                </div>

                                <div class="file-info">
                                    <div class="name">{{ file.name }}</div>
                                    <div class="size">{{ Math.ceil(file.size / 1024) }} КБ</div>
                                </div>

                                <img src="/images/svg/applications/download.svg" alt="" />
                            </a>
                        </div>
                    </div>

                    <div class="panel history">
                        <div class="panel-title">История изменений</div>

                        <div
                            v-for="entry in application.history"
                            :key="entry.id"
                            class="event"
                        >
                            <div class="icon">
                                <img :src="`/images/svg/applications/${historyIcon(entry.action)}.svg`" alt="" />
                            </div>

                            <div class="event-info">
                                <div class="name">{{ entry.author }}</div>
                                <div class="action">{{ entry.action }}</div>
                            </div>

                            <div class="date">{{ applicationsStore.formatDate(entry.createdAt) }}</div>
                        </div>
                    </div>
                </div>

                <div class="sidebar">
                    <div class="panel details">
                        <div class="panel-title">О заявке</div>

                        <div class="item">
                            <span class="label">Заявитель</span>
                            <span>{{ application.author }}</span>
                        </div>

                        <div class="item">
                            <span class="label">Исполнитель</span>
                            <span>{{ application.executor || 'Не назначен' }}</span>
                        </div>

                        <div class="item">
                            <span class="label">Категория</span>
                            <span>{{ application.theme }}</span>
                        </div>

                        <div class="item">
                            <span class="label">Приоритет</span>

                            <div class="priority">
                                <img :src="`/images/svg/applications/${applicationsStore.priorities[application.priority]}.svg`" alt="" />
                                {{ application.priority }}
                            </div>
                        </div>

                        <div class="item">
                            <span class="label">Статус</span>

                            <div class="status" :class="status">
                                <img :src="`/images/svg/applications/${status}.svg`" alt="" />
                                {{ application.status }}
                            </div>
                        </div>
                    </div>

                    <div v-if="queue && application.canEdit" class="panel review-panel">
                        <div class="panel-title">Передача на проверку</div>

                        <div class="review-description">
                            Когда закончите работу, отправьте заявку на проверку заявителю.
                        </div>

                        <Button
                            label="Передать на проверку"
                            :loading="pendingStatus === 'На проверке'"
                            @click="changeStatus('На проверке')"
                        />
                    </div>

                    <div v-if="application.isAuthor && application.status === 'На проверке'" class="panel review-panel">
                        <div class="panel-title">Проверка результата</div>

                        <div class="review-description">
                            Проверьте результат работы. Если проблема осталась, отклоните заявку.
                        </div>

                        <Button
                            label="Закрыть заявку"
                            :disabled="!!pendingStatus"
                            :loading="pendingStatus === 'Закрыта'"
                            @click="changeStatus('Закрыта')"
                        />

                        <Button
                            class="reject"
                            label="Отклонить заявку"
                            :disabled="!!pendingStatus"
                            :loading="pendingStatus === 'Отклонена'"
                            @click="changeStatus('Отклонена')"
                        />
                    </div>
                </div>
            </div>
        </template>
    </main>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useApplicationsStore } from '@/stores/applicationsStore';
import Button from '../ui/Button.vue';
import type { ApplicationDetails, ApplicationStatus } from '@shared/applications';

defineProps<{ queue?: boolean }>();

const route = useRoute();
const applicationsStore = useApplicationsStore();

const application = ref<ApplicationDetails>();
const error = ref('');

const status = computed(() => application.value && applicationsStore.statuses[application.value.status]);
const pendingStatus = ref<ApplicationStatus>();

const historyIcon = (action: string) => {
    if (action === 'Заявка создана') return 'plus';
    if (action === 'Заявка взята в работу' || action.startsWith('Назначен исполнитель')) return 'user-round-check';
    if (action === 'Заявка передана на проверку' || action === 'Заявка закрыта'
        || action === 'Заявка отклонена' || action.startsWith('Статус изменён')) {
        return 'circle-check';
    }
    if (action.startsWith('Прикреплён файл') || action.startsWith('Удалён файл')) return 'paperclip';

    return 'pencil';
};

const changeStatus = async (status: ApplicationStatus) => {
    if (!application.value || pendingStatus.value) return;

    const id = String(application.value.id);
    pendingStatus.value = status;
    error.value = '';

    try {
        await applicationsStore.changeStatus(Number(id), status);
        const result = await applicationsStore.getApplication(id);

        if (route.params.id === id) {
            application.value = result;
        }
    } catch (err) {
        if (route.params.id === id) {
            error.value = err instanceof Error ? err.message : 'не удалось изменить статус';
        }
    } finally {
        pendingStatus.value = undefined;
    }
};

const createdAt = computed(() => {
    if (!application.value) return '';

    const date = new Date(application.value.createdAt);
    const day = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    const time = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

    return `${day} в ${time}`;
});

watch(() => route.params.id, async id => {
    if (typeof id !== 'string') return;

    application.value = undefined;
    error.value = '';

    try {
        const result = await applicationsStore.getApplication(id);

        if (route.params.id === id) {
            application.value = result;
        }
    } catch (err) {
        if (route.params.id === id) {
            error.value = err instanceof Error ? err.message : 'не удалось открыть заявку';
        }
    }
}, { immediate: true });
</script>

<style src="../../assets/applicationPage.css" scoped></style>
<style src="../../assets/application.css" scoped></style>

<style lang="css" scoped>
.page-title {
    margin-top: 15px;
    margin-bottom: 31px;
    line-height: 52px;
}

.page-title {
    flex-wrap: wrap;
}

.edit, .take {
    flex-shrink: 0;
    height: 44px;
    margin-left: auto;

    font-size: var(--fontSize-x);
    font-weight: 600;
    letter-spacing: normal;
}

.edit {
    width: 182px;

    color: var(--text-color-desc);
    background-color: #fff;
    border: 1px solid #D8E0ED;
}

.take {
    width: 174px;
}

.review-panel {
    margin-top: 20px;
    padding: 23px 25px 21px;
}

.review-description {
    margin-top: 10px;

    color: var(--text-color-main);
    line-height: 21px;
}

.review-panel .button-content {
    justify-content: flex-start;

    padding-left: 12px;
    width: 100%;
    height: 44px;
    margin-top: 15px;

    font-size: var(--fontSize-x);
    font-weight: 600;
}

.review-panel .reject {
    justify-content: center;

    padding-left: 20px;
    margin-top: 11px;

    color: #C13653;
    background-color: #FFF0F2;
}

.subject, .description, .name, .action {
    word-break: break-word;
    user-select: text;
}

.status {
    flex-shrink: 0;
    letter-spacing: normal;
}

.top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
}

.request {
    padding-bottom: 42px;
}

.date, .size, .action, .label {
    color: var(--text-color-main);
    font-weight: 400;
}

.description {
    margin-top: 26px;

    font-size: 16px;
    line-height: 26px;
    white-space: pre-wrap;
}

.attachments {
    margin-top: 33px;
}

.title {
    color: var(--text-color-title);
    font-size: 16px;
    font-weight: 600;
    line-height: 24px;
}

.file {
    display: flex;
    align-items: center;
    gap: 12px;

    min-height: 68px;
    margin-top: 13px;
    padding: 12px 21px 12px 16px;

    background-color: #F8FAFE;
    border: 1px solid #E2E7F1;
    border-radius: 10px;
    text-decoration: none;
}

.icon {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 38px;
    height: 38px;
    flex-shrink: 0;

    background-color: #E8EFFF;
    border-radius: 9px;
}

.file-info, .event-info {
    flex: 1;
    min-width: 0;
}

.name {
    color: var(--text-color-title);
    font-weight: 500;
}

.size {
    margin-top: 2px;
    font-size: 13px;
    line-height: 18px;
}

.history {
    margin-top: 20px;
    padding-bottom: 31px;
}

.event {
    display: flex;
    align-items: flex-start;
    gap: 14px;

    margin-top: 28px;
}

.event .icon {
    position: relative;
    margin-top: 4px;

    background-color: #F1F4F9;
    border-radius: 50%;
}

.event + .event .icon::before {
    content: '';
    position: absolute;
    bottom: 39px;
    width: 2px;
    height: 36px;
    background-color: #E2E7F1;
}

.event .name {
    font-size: var(--fontSize-x);
    font-weight: 600;
    line-height: 22px;
}

.action {
    margin-top: 4px;
    line-height: 21px;
}

.event .date {
    padding-top: 3px;
    font-size: 13px;
}

.details {
    align-self: start;
    padding: 25px 25px 18px;
}

.details .panel-title {
    margin-bottom: 11px;
}

.item {
    display: grid;
    grid-template-columns: 138px 1fr;
    align-items: center;

    min-height: 52px;

    color: var(--text-color-title);
    font-weight: 500;
    line-height: 22px;
    word-break: break-word;
}

.item + .item {
    border-top: 1px solid #E2E7F1;
}
</style>
