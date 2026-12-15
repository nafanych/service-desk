import { defineStore } from "pinia";
import { ref } from "vue";
import type { AccountProfile } from "../../../types/account";

const rolesFullName: Record<AccountProfile['role'], string> = {
    'user': 'Пользователь',
    'admin': 'Администратор'
};

export const useAccountStore = defineStore('accountStore', () => {

    const accountData = ref<AccountProfile | null>();

    const getFullRoleName = (): string => {
        return accountData.value ? rolesFullName[accountData.value.role] : 'Авторизуйтесь';
    };

    return { accountData, getFullRoleName };
});
