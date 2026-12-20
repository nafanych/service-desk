import { defineStore } from 'pinia';
import { ref } from 'vue';
import { apiRequest } from '@/utils/fetch';
import type { Application, ApplicationDetails, ApplicationPriority, ApplicationStatus } from '@shared/applications';

export const useApplicationsStore = defineStore('applicationsStore', () => {
    const applications = ref<Application[]>([]);
    const error = ref('');

    const statuses: Record<ApplicationStatus, string> = {
        'Новая': 'new',
        'На проверке': 'review',
        'В работе': 'active',
        'Закрыта': 'closed',
        'Отклонена': 'rejected'
    };

    const priorities: Record<ApplicationPriority, string> = {
        'Высокий': 'high',
        'Средний': 'medium',
        'Низкий': 'low'
    };

    const formatDate = (value: string): string => {
        const date = new Date(value);
        const day = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
        const time = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

        return `${day.replace('.', '')}, ${time}`;
    };

    const loadApplications = async (signal: AbortSignal) => {
        try {
            const result = await apiRequest('applications', 'GET', undefined, signal);

            if (!signal.aborted) {
                applications.value = result.data.applications;
            }
        } catch (err) {
            if (!signal.aborted) {
                error.value = err instanceof Error ? err.message : 'не удалось загрузить заявки';
            }
        }
    };

    const createApplication = async (form: FormData): Promise<number> => {
        const result = await apiRequest('applications', 'POST', form);

        return result.data.id;
    };

    const getApplication = async (id: string): Promise<ApplicationDetails> => {
        const result = await apiRequest(`applications/${id}`, 'GET');

        return result.data.application;
    };

    return {
        applications,
        error,
        statuses,
        priorities,
        formatDate,
        loadApplications,
        createApplication,
        getApplication
    };
});
