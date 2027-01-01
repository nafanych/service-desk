<template>
    <main class="application-page">
        <RouterLink class="back" :to="backPath">
            <img src="/images/svg/applications/arrow-left.svg" alt="" />
            {{ editId ? `К заявке #${editId}` : 'Мои заявки' }}
        </RouterLink>

        <div class="page-title">{{ editId ? `Редактирование заявки #${editId}` : 'Новая заявка' }}</div>

        <div v-if="editId && !application && !error" class="loader" role="status" aria-label="Загрузка"></div>

        <div v-else-if="editId && !application" class="error" role="alert">{{ error }}</div>

        <div v-else class="columns" :class="{ 'fade-in': editId }">
            <div class="panel request">
                <div class="panel-title">Обращение</div>

                <Input
                    v-model="title"
                    class="form-field"
                    type="text"
                    label="Тема"
                />

                <div class="description">
                    <label class="label" for="description">Описание</label>
                    <textarea id="description" v-model="description"></textarea>
                </div>

                <div class="attachments">
                    <div class="label">Вложения</div>

                    <input
                        ref="fileInput"
                        type="file"
                        accept=".png,.jpg,.jpeg,.pdf"
                        hidden
                        @change="chooseFile"
                    />

                    <button
                        class="upload"
                        type="button"
                        @click="fileInput?.click()"
                        @dragover.prevent
                        @drop.prevent="selectFile($event.dataTransfer?.files)"
                    >
                        <span class="upload-title">
                            <img src="/images/svg/applications/cloud-upload.svg" alt="" />
                            <span class="choose">Выберите файл</span>
                            или перетащите его сюда
                        </span>

                        <span class="hint">PNG, JPG или PDF до 10 МБ</span>
                    </button>

                    <div v-for="attachment in attachments" :key="attachment.id" class="existing-file">
                        <div class="file-icon">
                            <img
                                :src="attachment.mimeType === 'application/pdf' ? '/images/svg/applications/paperclip.svg' : '/images/svg/applications/image.svg'"
                                alt=""
                            />
                        </div>

                        <div class="file-info">
                            <div class="file-name">{{ attachment.name }}</div>
                            <div class="hint">{{ Math.ceil(attachment.size / 1024) }} КБ</div>
                        </div>

                        <button
                            type="button"
                            class="remove-file"
                            :aria-label="`Удалить ${attachment.name}`"
                            @click="removedIds.push(attachment.id)"
                        >
                            <img src="/images/svg/applications/x.svg" alt="" />
                        </button>
                    </div>

                    <div v-if="file" class="selected-file">
                        <span>{{ file.name }}</span>

                        <button type="button" class="choose" @click="file = null">Убрать</button>
                    </div>
                </div>

                <div v-if="error" class="error" role="alert">{{ error }}</div>

                <div class="buttons" :class="{ editing: editId }">
                    <Button
                        :label="editId ? 'Сохранить изменения' : 'Отправить заявку'"
                        :loading="isSubmitting"
                        @click="submit"
                    />

                    <Button
                        label="Отмена"
                        variant-style="blue-no-background"
                        :target-path="backPath"
                        :disabled="isSubmitting"
                    />
                </div>
            </div>

            <div class="sidebar">
                <div class="panel parameters" :class="{ editing: editId }">
                    <div class="panel-title">Параметры</div>

                    <div class="category">
                        <div class="label">Категория</div>

                        <CustomSelect
                            class="form-field"
                            v-model="theme"
                            :sections="categories"
                        />
                    </div>

                    <div class="priority">
                        <div class="label">Приоритет</div>

                        <CustomSelect
                            class="form-field"
                            v-model="priority"
                            :sections="priorities"
                        />
                    </div>

                    <div v-if="editId" class="executor">
                        <div class="label">Исполнитель</div>

                        <CustomSelect
                            class="form-field"
                            v-model="executor"
                            :sections="executors.map(option => option.label)"
                        />
                    </div>

                    <div v-else class="hint">Исполнитель возьмёт заявку из очереди.</div>
                </div>

                <div class="notifications">
                    <div class="notification-title">
                        <img src="/images/svg/applications/mail.svg" alt="" />
                        Уведомления на почту
                    </div>

                    Письма о назначении исполнителя и смене статуса придут на {{ editId ? application?.authorMail : accountStore.accountData?.mail }}.
                </div>
            </div>
        </div>
    </main>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { categories, priorities, maxFileSize, type ApplicationDetails } from '@shared/applications';
import { useAccountStore } from '@/stores/accountStore';
import { useApplicationsStore } from '@/stores/applicationsStore';
import Input from '../ui/Input.vue';
import Button from '../ui/Button.vue';
import CustomSelect from '../ui/CustomSelect.vue';

const route = useRoute();
const router = useRouter();
const accountStore = useAccountStore();
const applicationsStore = useApplicationsStore();

const title = ref('');
const description = ref('');
const theme = ref('');
const priority = ref('');
const executor = ref('');

const application = ref<ApplicationDetails>();
const removedIds = ref<number[]>([]);

const editId = computed(() => typeof route.params.id === 'string' ? route.params.id : undefined);
const backPath = computed(() => editId.value ? `/queue/${editId.value}` : '/my-applications');

const executors = computed(() => {
    const accounts = application.value?.executors ?? [];

    return accounts.map(account => {
        const duplicate = accounts.some(other => other.name === account.name && other.id !== account.id);

        return { id: account.id, label: duplicate ? `${account.name} (#${account.id})` : account.name };
    });
});

const attachments = computed(() => application.value?.attachments.filter(file => !removedIds.value.includes(file.id)) ?? []);

const fileInput = ref<HTMLInputElement>();
const file = ref<File | null>(null);

const error = ref('');
const isSubmitting = ref(false);

watch(editId, async id => {
    application.value = undefined;
    removedIds.value = [];
    file.value = null;
    error.value = '';

    title.value = '';
    description.value = '';
    theme.value = '';
    priority.value = '';
    executor.value = '';

    if (!id) return;

    try {
        const result = await applicationsStore.getApplication(id);

        if (editId.value !== id) return;

        if (!result.canEdit) {
            error.value = 'редактирование заявки недоступно';
            return;
        }

        application.value = result;
        title.value = result.title;
        description.value = result.description;
        theme.value = result.theme;
        priority.value = result.priority;
        executor.value = executors.value.find(option => option.id === result.executorId)?.label ?? '';
    } catch (err) {
        if (editId.value === id) {
            error.value = err instanceof Error ? err.message : 'не удалось открыть заявку';
        }
    }
}, { immediate: true });

const selectFile = (files?: FileList | null) => {
    if (!files?.length) return;

    const selected = files[0];

    if (files.length !== 1 || !selected || selected.size > maxFileSize || !/\.(png|jpe?g|pdf)$/i.test(selected.name)) {
        error.value = 'выберите один файл PNG, JPG или PDF до 10 МБ';
        return;
    }

    file.value = selected;
    error.value = '';
};

const chooseFile = () => {
    if (!fileInput.value) return;

    selectFile(fileInput.value.files);
    fileInput.value.value = '';
};

const submit = async () => {
    if (isSubmitting.value) return;

    if (!title.value.trim() || !description.value.trim() || !theme.value || !priority.value) {
        error.value = 'заполните тему, описание, категорию и приоритет';
        return;
    }

    const form = new FormData();

    form.set('title', title.value.trim());
    form.set('description', description.value.trim());
    form.set('theme', theme.value);
    form.set('priority', priority.value);

    const editingId = editId.value;

    if (editingId) {
        const selected = executors.value.find(option => option.label === executor.value);

        if (!selected) {
            error.value = 'выберите исполнителя';
            return;
        }

        form.set('executorId', String(selected.id));
        form.set('removedIds', removedIds.value.join(','));
    }

    if (file.value) {
        form.set('file', file.value);
    }

    isSubmitting.value = true;
    error.value = '';

    try {
        const id = await applicationsStore.saveApplication(form, editingId);

        if (editId.value === editingId) {
            await router.push(`/${editingId ? 'queue' : 'my-applications'}/${id}`);
        }
    } catch (err) {
        error.value = err instanceof Error ? err.message : 'не удалось сохранить заявку';
    } finally {
        isSubmitting.value = false;
    }
};
</script>

<style src="../../assets/applicationPage.css" scoped></style>

<style lang="css" scoped>
.request {
    padding-top: 26px;
    padding-bottom: 22px;
}

.request .panel-title {
    margin-bottom: 25px;

    font-size: 22px;
    line-height: 32px;
}

.label {
    display: block;
    padding-bottom: 8px;

    font-size: var(--fontSize-l);
    font-weight: 500;
    line-height: 20px;
}

.description {
    margin-top: 24px;
}

textarea {
    display: block;
    width: 100%;
    min-height: 148px;
    padding: 13px 15px;

    border: 1px solid #D6DDE9;
    border-radius: 9px;
    resize: vertical;

    color: var(--text-color-desc);
    font-size: var(--fontSize-x);
    line-height: 24px;
    user-select: text;
}

textarea:focus,
.upload:focus-visible {
    outline: 1px solid var(--color-main);
}

.attachments {
    margin-top: 28px;
}

.upload {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;

    width: 100%;
    height: 100px;
    margin-top: 2px;

    border: 1px dashed #B4C7FC;
    border-radius: 10px;
    background-color: #F9FBFF;
    cursor: pointer;
}

.upload-title, .selected-file {
    display: flex;
    align-items: center;
    gap: 10px;

    color: var(--text-color-main);
    font-size: var(--fontSize-x);
    line-height: 26px;
}

.selected-file {
    margin-top: 10px;
    word-break: break-word;
}

.existing-file {
    display: flex;
    align-items: center;
    gap: 12px;

    min-height: 68px;
    margin-top: 16px;
    padding: 12px 21px 12px 16px;

    border: 1px solid #E2E7F1;
    border-radius: 10px;
    background-color: #F8FAFE;
}

.file-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    width: 38px;
    height: 38px;

    border-radius: 9px;
    background-color: #E8EFFF;
}

.file-info {
    flex: 1;
    min-width: 0;
    word-break: break-word;
}

.file-name {
    color: var(--text-color-title);
    font-weight: 500;
}

.remove-file {
    display: flex;
    align-items: center;

    padding: 4px;

    border: none;
    background-color: transparent;
    cursor: pointer;
}

.remove-file:focus-visible {
    outline: 1px solid var(--color-main);
}

.choose {
    padding: 0;
    border: none;
    background-color: transparent;

    color: var(--color-main);
    font-weight: 600;
    cursor: pointer;
}

.hint {
    color: var(--text-color-main);
    font-size: 13px;
    line-height: 20px;
}

.buttons {
    display: flex;
    gap: 14px;

    margin-top: 28px;
    padding-top: 20px;
    border-top: 1px solid #E2E7F1;
}

.buttons .button-content {
    width: 194px;
    font-size: var(--fontSize-x);
    font-weight: 600;
}

.buttons.editing .button-content--blue {
    justify-content: flex-start;

    width: 218px;
    padding-left: 12px;
}

.buttons .button-content--blue-no-background {
    width: 112px;

    border: 1px solid #D8E0ED;
    color: var(--text-color-desc);
}

.parameters {
    padding: 23px 25px;
}

.parameters.editing {
    padding-bottom: 49px;
}

.category {
    margin-top: 24px;
}

.priority, .executor {
    margin-top: 21px;
}

.parameters .hint {
    margin-top: 14px;
    font-size: var(--fontSize-l);
}

.notifications {
    margin-top: 20px;
    padding: 18px 20px 14px;

    background-color: #EDF3FF;
    border-radius: 12px;
    color: #475E82;
    word-break: break-word;
}

.notification-title {
    display: flex;
    align-items: center;
    gap: 9px;

    margin-bottom: 8px;
    color: var(--text-color-title);
    font-weight: 600;
}
</style>
