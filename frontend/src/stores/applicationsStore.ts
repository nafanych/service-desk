import { defineStore } from "pinia";
import { ref } from "vue";
import type { Application } from "../../../types/applications";

export const useApplicationsStore = defineStore('applicationsStore', () => {
    const applications = ref<Application[]>(import.meta.env.DEV ? [
        {
            id: 1,
            theme: 'Почта',
            title: 'Не приходит код',
            status: 'В работе',
            priority: 'Высокий',
            executor: 'Васько Вася',
            edit: '20.12.26 / 3:28'
        }
    ] : []);

    return { applications };
});
