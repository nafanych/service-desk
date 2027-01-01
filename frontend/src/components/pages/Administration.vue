<template>
    <main :key="$route.path">
        <div class="top-bar">
            <div class="title">{{ journal ? 'Журнал действий' : 'Пользователи' }}</div>

            <Button
                v-if="!journal"
                class="add-user"
                label="Добавить пользователя"
                icon="administration/user-plus"
                @click="openUserForm()"
            />
        </div>

        <div class="toolbar">
            <Input
                v-model="search"
                class="search-field"
                type="text"
                :placeholder="journal ? 'Найти по имени или номеру заявки' : 'Найти по имени или почте'"
                icon="search"
            />

            <CustomSelect
                v-model="filter"
                :sections="journal ? ['Все действия', ...Object.values(activityTypes)] : ['Все роли', ...Object.values(roles)]"
            />

            <CustomSelect
                v-model="periodOrStatus"
                :sections="journal ? ['За всё время', ...Object.keys(periods)] : ['Все статусы', 'Активен', 'Заблокирован']"
            />
        </div>

        <div v-if="error" class="error" role="alert">{{ error }}</div>

        <div v-if="loading" class="loader" role="status" aria-label="Загрузка"></div>

        <div v-else-if="journal" class="table journal fade-in">
            <div class="row headings">
                <span>Дата и время</span>
                <span>Пользователь</span>
                <span>Действие</span>
                <span>Объект</span>
            </div>

            <div v-for="entry in filteredEntries" :key="entry.id" class="row entry">
                <span class="date">{{ formatDate(entry.createdAt) }}</span>
                <span class="actor">{{ entry.actor }}</span>
                <span>{{ entry.action }}</span>

                <RouterLink v-if="entry.applicationId" class="object" :to="`/queue/${entry.applicationId}`">
                    Заявка #{{ entry.applicationId }}
                </RouterLink>

                <RouterLink v-else-if="entry.accountName" class="object" :to="{ path: '/admin/users', query: { user: String(entry.accountId) } }">
                    {{ entry.accountName }}
                </RouterLink>

                <span v-else>—</span>
            </div>

            <div v-if="!filteredEntries.length && !error" class="empty">
                Действий пока нет
            </div>
        </div>

        <div v-else class="table users fade-in">
            <div class="row headings">
                <span>Пользователь</span>
                <span>Рабочая почта</span>
                <span>Роль</span>
                <span>Статус</span>
                <span>Действия</span>
            </div>

            <div v-for="user in filteredUsers" :key="user.id" class="row user-row">
                <div class="person">
                    <div class="avatar" :class="user.role">
                        {{ (user.firstName[0] ?? '').toUpperCase() }}{{ (user.lastName[0] ?? '').toUpperCase() }}
                    </div>

                    <span class="full-name">{{ user.firstName }} {{ user.lastName }}</span>
                </div>

                <span>{{ user.mail }}</span>
                <span>{{ roles[user.role] }}</span>

                <span class="status" :class="{ active: user.isActive }">
                    <span class="indicator"></span>
                    {{ user.isActive ? 'Активен' : 'Заблокирован' }}
                </span>

                <div class="actions">
                    <button
                        class="icon-button"
                        type="button"
                        :aria-label="`Редактировать ${user.firstName} ${user.lastName}`"
                        @click="openUserForm(user)"
                    >
                        <img src="/images/svg/administration/user-edit.svg" alt="" />
                    </button>

                    <details
                        v-if="user.mail !== accountStore.accountData?.mail"
                        class="actions-menu"
                        @focusout="closeMenuOnBlur"
                        @keydown.esc="closeMenuOnEscape"
                    >
                        <summary class="icon-button" :aria-label="`Действия с пользователем ${user.firstName} ${user.lastName}`">
                            <img src="/images/svg/administration/ellipsis.svg" alt="" />
                        </summary>

                        <div class="menu">
                            <Button
                                variant-style="blue-no-background"
                                :label="user.isActive ? 'Заблокировать' : 'Разблокировать'"
                                :disabled="saving"
                                :loading="togglingId === user.id"
                                @click="toggleUser(user, $event)"
                            />
                        </div>
                    </details>
                </div>
            </div>

            <div v-if="!filteredUsers.length && !error" class="empty">
                Пользователи не найдены
            </div>
        </div>

        <dialog
            ref="dialog"
            class="user-dialog"
            aria-labelledby="dialog-title"
            @click.self="closeUserForm"
            @cancel="onCancel"
            @close="password = ''"
        >
            <form class="user-form" @submit.prevent="saveUser">
                <div id="dialog-title">{{ selectedUser ? 'Редактировать пользователя' : 'Добавить пользователя' }}</div>

                <Input v-model="fullName" class="form-field" type="text" label="Имя и фамилия" />

                <Input v-model="mail" class="form-field" type="mail" label="Рабочая почта" />

                <Input v-if="!selectedUser" v-model="password" class="form-field" type="password" label="Пароль" />

                <div>
                    <div class="label">Роль</div>

                    <CustomSelect
                        v-model="role"
                        class="form-field"
                        :sections="selectedUser?.mail && selectedUser.mail === accountStore.accountData?.mail ? [roles.admin] : Object.values(roles)"
                    />
                </div>

                <div v-if="formError" class="error" role="alert">{{ formError }}</div>

                <div class="form-buttons">
                    <Button label="Сохранить" :loading="saving && !togglingId" @click="saveUser" />

                    <Button label="Отмена" variant-style="blue-no-background" :disabled="saving" @click="closeUserForm" />
                </div>
            </form>
        </dialog>
    </main>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { activityTypes, roles, type ManagedAccount } from '@shared/administration';
import type { AccountRole } from '@shared/account';
import { useAccountStore } from '@/stores/accountStore';
import { useAdministrationStore } from '@/stores/administrationStore';
import Button from '../ui/Button.vue';
import CustomSelect from '../ui/CustomSelect.vue';
import Input from '../ui/Input.vue';

const props = defineProps<{ journal?: boolean }>();

const route = useRoute();
const accountStore = useAccountStore();
const administration = useAdministrationStore();

const search = ref('');
const filter = ref('');
const periodOrStatus = ref('');
const error = ref('');
const loading = ref(false);

const dialog = ref<HTMLDialogElement>();
const selectedUser = ref<ManagedAccount>();
const fullName = ref('');
const mail = ref('');
const password = ref('');
const role = ref<string>(roles.user);
const formError = ref('');
const saving = ref(false);
const togglingId = ref<number>();

const periods: Record<string, number> = {
    'За сутки': 1,
    'За неделю': 7,
    'За месяц': 30
};

const filteredUsers = computed(() => {
    const query = search.value.trim().toLowerCase();
    const status = periodOrStatus.value;

    return administration.users.filter(user => {
        const name = `${user.firstName} ${user.lastName}`.toLowerCase();
        const matches = name.includes(query) || user.mail.toLowerCase().includes(query);

        return matches
            && (filter.value === 'Все роли' || roles[user.role] === filter.value)
            && (status === 'Все статусы' || (status === 'Активен') === Boolean(user.isActive));
    });
});

const filteredEntries = computed(() => {
    const query = search.value.trim().toLowerCase();
    const days = periods[periodOrStatus.value];

    return administration.entries.filter(entry => {
        const matches = entry.actor.toLowerCase().includes(query)
            || entry.accountName?.toLowerCase().includes(query)
            || (entry.applicationId && `#${entry.applicationId}`.includes(query));

        return matches
            && (filter.value === 'Все действия' || activityTypes[entry.type] === filter.value)
            && (!days || new Date(entry.createdAt).getTime() >= Date.now() - days * 86400000);
    });
});

const formatDate = (value: string): string => {
    const date = new Date(value);
    const day = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', '');
    const time = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

    return `${day} ${date.getFullYear()}, ${time}`;
};

watch([() => props.journal, () => route.query.user], async ([journal, userId], previous, onCleanup) => {
    const controller = new AbortController();

    onCleanup(() => controller.abort());

    search.value = '';
    filter.value = journal ? 'Все действия' : 'Все роли';
    periodOrStatus.value = journal ? 'За всё время' : 'Все статусы';
    error.value = '';
    loading.value = true;

    administration.users = [];
    administration.entries = [];

    try {
        if (journal) {
            await administration.loadActivity(controller.signal);
        } else {
            await administration.loadUsers(controller.signal);

            const user = administration.users.find(account => String(account.id) === userId);

            if (!controller.signal.aborted && user) {
                search.value = user.mail;
            }
        }
    } catch (err) {
        if (!controller.signal.aborted) {
            error.value = err instanceof Error ? err.message : 'не удалось загрузить данные';
        }
    } finally {
        if (!controller.signal.aborted) {
            loading.value = false;
        }
    }
}, { immediate: true });

function openUserForm(user?: ManagedAccount) {
    selectedUser.value = user;
    fullName.value = user ? `${user.firstName} ${user.lastName}` : '';
    mail.value = user?.mail ?? '';
    role.value = roles[user?.role ?? 'user'];
    password.value = '';
    formError.value = '';

    dialog.value?.showModal();
}

function closeUserForm() {
    if (!saving.value) {
        dialog.value?.close();
    }
}

function onCancel(event: Event) {
    if (saving.value) {
        event.preventDefault();
    }
}

function closeMenuOnBlur(event: FocusEvent) {
    const menu = event.currentTarget as HTMLDetailsElement;

    if (!menu.contains(event.relatedTarget as Node | null)) {
        menu.open = false;
    }
}

function closeMenuOnEscape(event: KeyboardEvent) {
    const menu = event.currentTarget as HTMLDetailsElement;

    menu.open = false;
    menu.querySelector('summary')?.focus();
}

async function saveUser() {
    if (saving.value) return;

    const accountRole = (Object.keys(roles) as AccountRole[]).find(key => roles[key] === role.value);

    if (!accountRole) {
        formError.value = 'выберите роль';
        return;
    }

    saving.value = true;
    formError.value = '';

    try {
        const data = { fullName: fullName.value, mail: mail.value, role: accountRole };
        const target = selectedUser.value;
        const id = await administration.saveUser(target ? data : { ...data, password: password.value }, target?.id);

        dialog.value?.close();

        await administration.loadUsers();

        const updated = administration.users.find(user => user.id === id);

        if (updated && target?.mail === accountStore.accountData?.mail) {
            accountStore.accountData = updated;
        }
    } catch (err) {
        const message = err instanceof Error ? err.message : 'не удалось сохранить пользователя';

        if (dialog.value?.open) {
            formError.value = message;
        } else {
            error.value = message;
        }
    } finally {
        saving.value = false;
    }
}

async function toggleUser(user: ManagedAccount, event: MouseEvent) {
    if (saving.value) return;

    const menu = (event.currentTarget as HTMLElement).closest('details');
    menu?.querySelector('summary')?.focus();

    saving.value = true;
    togglingId.value = user.id;
    error.value = '';

    try {
        await administration.setActive(user.id, !user.isActive);
        await administration.loadUsers();
    } catch (err) {
        error.value = err instanceof Error ? err.message : 'не удалось изменить статус пользователя';
    } finally {
        if (menu) menu.open = false;

        saving.value = false;
        togglingId.value = undefined;
    }
}
</script>

<style lang="css" scoped>
main {
    padding-top: 47px;
    padding-bottom: 60px;

    color: var(--text-color-desc);
    font-size: var(--fontSize-l);
    line-height: 22px;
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

.add-user {
    width: 260px;

    font-size: var(--fontSize-x);
    font-weight: 600;
}

.toolbar {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(130px, 20.67%) minmax(130px, 21.33%);
    gap: 16px;

    margin-top: 38px;
    margin-bottom: 25px;
}

.table {
    background-color: #fff;
    border: 1px solid #E2E7F1;
    border-radius: 16px;
    box-shadow: 0 3px 12px #16316E08;
}

.row {
    display: grid;
    align-items: center;

    padding: 12px 25px;

    overflow-wrap: anywhere;
}

.users .row {
    grid-template-columns: 28% 27.4% 19.8% minmax(0, 1fr) 82px;
}

.journal .row {
    grid-template-columns: 21.9% 26.4% 31.2% minmax(0, 1fr);
}

.headings {
    min-height: 47px;

    border-radius: 16px 16px 0 0;
    background-color: #F9FBFE;

    color: var(--text-color-main);
    font-size: 13px;
    font-weight: 500;
    line-height: 19px;
}

.user-row, .entry {
    border-top: 1px solid #E2E7F1;
}

.user-row {
    min-height: 76px;
}

.entry {
    min-height: 68px;
}

.person, .status, .actions {
    display: flex;
    align-items: center;
}

.person {
    gap: 14px;

    padding-right: 12px;
}

.avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    width: 40px;
    height: 40px;

    border-radius: 50%;
    background-color: #EDF3FF;
    color: var(--color-main);
    font-weight: 600;
}

.avatar.executor {
    background-color: #E4F7EF;
    color: #0A805E;
}

.avatar.admin {
    background-color: #F2ECFF;
    color: #7546C7;
}

.full-name, .actor {
    color: var(--text-color-title);
    font-size: var(--fontSize-x);
    font-weight: 600;
}

.status {
    gap: 8px;

    color: var(--text-color-main);
    font-weight: 500;
}

.status.active {
    color: #168369;
}

.indicator {
    width: 7px;
    height: 7px;
    flex-shrink: 0;

    border-radius: 50%;
    background-color: #8190A8;
}

.active .indicator {
    background-color: #14A574;
}

.actions {
    gap: 6px;
}

.icon-button {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 28px;
    height: 34px;
    padding: 0;

    border: none;
    border-radius: 8px;
    background-color: transparent;
    cursor: pointer;
}

.icon-button::-webkit-details-marker {
    display: none;
}

.icon-button:hover,
.icon-button:focus-visible {
    background-color: #F1F4F9;
}

.icon-button:focus-visible {
    outline: 1px solid var(--color-main);
}

.actions-menu {
    position: relative;
}

.menu {
    position: absolute;
    top: 100%;
    right: 0;
    z-index: 2;

    background-color: #fff;
    border: 1px solid #DCE2ED;
    border-radius: 10px;
    box-shadow: 0 3px 12px #16316E14;
}

.date, .empty {
    color: var(--text-color-main);
}

.object {
    width: fit-content;

    color: var(--color-main);
    font-weight: 500;
    text-decoration: none;
}

.object:hover {
    text-decoration: underline;
}

.empty {
    padding: 24px 25px;
}

.error {
    margin-bottom: 15px;

    color: #B42318;
}

.user-dialog {
    width: 460px;
    max-width: calc(100% - 32px);
    padding: 0;

    border: 1px solid #E2E7F1;
    border-radius: 16px;
    color: var(--text-color-desc);
}

.user-dialog::backdrop {
    background-color: rgb(23 35 66 / 35%);
}

.user-form {
    display: flex;
    flex-direction: column;
    gap: 18px;

    padding: 25px;
}

#dialog-title {
    color: var(--text-color-title);
    font-size: 21px;
    font-weight: 700;
    line-height: 30px;
}

.label {
    margin-bottom: 8px;

    font-weight: 500;
}

.form-buttons {
    display: flex;
    gap: 14px;

    padding-top: 8px;
}
</style>
