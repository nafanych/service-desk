import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { ManagedAccount, ActivityEntry } from '@shared/administration';
import type { AccountRole } from '@shared/account';
import { apiRequest } from '@/utils/fetch';

export const useAdministrationStore = defineStore('administrationStore', () => {
    const users = ref<ManagedAccount[]>([]);
    const entries = ref<ActivityEntry[]>([]);

    const loadUsers = async (signal?: AbortSignal) => {
        const result = await apiRequest('admin/users', 'GET', undefined, signal);

        if (!signal?.aborted) {
            users.value = result.data.users;
        }
    };

    const loadActivity = async (signal: AbortSignal) => {
        const result = await apiRequest('admin/activity', 'GET', undefined, signal);

        if (!signal.aborted) {
            entries.value = result.data.entries;
        }
    };

    const saveUser = async (data: { fullName: string; mail: string; role: AccountRole; password?: string }, id?: number) => {
        const path = id ? `admin/users/${id}` : 'admin/users';
        const result = await apiRequest(path, 'POST', data);

        return result.data.id as number;
    };

    const setActive = async (id: number, isActive: boolean) => {
        await apiRequest(`admin/users/${id}`, 'POST', { isActive });
    };

    return { users, entries, loadUsers, loadActivity, saveUser, setActive };
});
