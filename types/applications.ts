export type ApplicationStatus = 'Новая' | 'На проверке' | 'В работе' | 'Закрыта' | 'Отклонена';
export type ApplicationPriority = 'Высокий' | 'Средний' | 'Низкий';

export interface Application {
    id: number;
    theme: string;
    title: string;
    status: ApplicationStatus;
    priority: ApplicationPriority;
    executor: string | null;
    edit: string;
}
