import { defineStore } from "pinia";
import { reactive } from "vue";
import type { Account } from "../../../types/account";

const rolesFullName: Record<Account['role'], string> = {
    'user': 'Пользователь',
    'admin': 'Администратор'
};

export const useAccountStore = defineStore('accountStore', () => {

    const accountData = reactive(<Account>{
        firstName: 'Александр',
        lastName: 'Александров',
        role: 'user'
    });

    const getFullRoleName = (): string => rolesFullName[accountData.role] ?? 'Неизвестно';

    return { accountData, getFullRoleName };
});