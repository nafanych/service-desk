import { defineStore } from "pinia";
import { reactive } from "vue";

interface AccountData {
    firstName: string;
    lastName: string;
    role: string;
};

export const useAccountStore = defineStore('accountStore', () => {

    const accountData = reactive(<AccountData>{
        firstName: 'Александр',
        lastName: 'Александров',
        role: 'Пользователь'
    });

    return { accountData };
});