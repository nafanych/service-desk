import { defineStore } from "pinia";
import { computed, ref } from "vue";
import type { AccountProfile } from "../../../types/account";

import { roles } from '@shared/administration';

export const useAccountStore = defineStore('accountStore', () => {

    const accountData = ref<AccountProfile | null>();

    const canModerate = computed(() => accountData.value?.role === 'executor' || accountData.value?.role === 'admin');

    const getFullRoleName = (): string => {
        return accountData.value ? roles[accountData.value.role] : 'Авторизуйтесь';
    };

    return { accountData, getFullRoleName, canModerate };
});
