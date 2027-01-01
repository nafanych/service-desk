import { defineStore } from 'pinia';
import { ref } from 'vue';
import { apiRequest } from '@/utils/fetch';
import type { Application, ApplicationDetails, ApplicationPriority, ApplicationStatus } from '@shared/applications';

export const useApplicationsStore = defineStore('applicationsStore', () => {
    const applications = ref<Application[]>([]);
    const loading = ref(false);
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

    const loadApplications = async (signal: AbortSignal, queue: boolean) => {
        loading.value = true;

        try {
            const path = queue ? 'applications?queue=1' : 'applications';
            const result = await apiRequest(path, 'GET', undefined, signal);

            if (!signal.aborted) {
                applications.value = result.data.applications;
            }
        } catch (err) {
            if (!signal.aborted) {
                error.value = err instanceof Error ? err.message : 'не удалось загрузить заявки';
            }
        } finally {
            if (!signal.aborted) {
                loading.value = false;
            }
        }
    };

    const changeStatus = async (id: number, status: ApplicationStatus) => {
        await apiRequest(`applications/${id}/status`, 'POST', { status });
    };

    const saveApplication = async (form: FormData, id?: string): Promise<number> => {
        const path = id ? `applications/${id}/edit` : 'applications';
        const result = await apiRequest(path, 'POST', form);

        return result.data.id;
    };

    const getApplication = async (id: string): Promise<ApplicationDetails> => {
        const result = await apiRequest(`applications/${id}`, 'GET');

        return result.data.application;
    };

    return {
        applications,
        loading,
        error,
        statuses,
        priorities,
        formatDate,
        loadApplications,
        saveApplication,
        changeStatus,
        getApplication
    };
});
