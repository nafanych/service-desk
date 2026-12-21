export const categories = ['Техника', 'Доступы', 'Программы', 'Сеть и интернет', 'Почта', 'Другие вопросы'];
export const priorities: ApplicationPriority[] = ['Высокий', 'Средний', 'Низкий'];
export const maxFileSize = 10 * 1024 * 1024;

export type ApplicationStatus = 'Новая' | 'На проверке' | 'В работе' | 'Закрыта' | 'Отклонена';
export type ApplicationPriority = 'Высокий' | 'Средний' | 'Низкий';

export interface Application {
    id: number;
    theme: string;
    title: string;
    status: ApplicationStatus;
    priority: ApplicationPriority;
    author: string;
    executor: string | null;
    edit: string;
}

export interface Attachment {
    id: number;
    name: string;
    size: number;
    mimeType: string;
}

export interface HistoryEntry {
    id: number;
    author: string;
    action: string;
    createdAt: string;
}

export interface ApplicationDetails extends Application {
    description: string;
    executorId: number | null;
    isAuthor: number;
    canEdit: number;
    authorMail?: string;
    executors?: { id: number; name: string }[];
    createdAt: string;
    attachments: Attachment[];
    history: HistoryEntry[];
}
