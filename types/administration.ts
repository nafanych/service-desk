import type { AccountProfile } from './account.js';

export const roles = {
    user: 'Заявитель',
    executor: 'Исполнитель',
    admin: 'Администратор'
} as const;

export interface ManagedAccount extends AccountProfile {
    id: number;
    isActive: number;
}

export const activityTypes = {
    register: 'Регистрация',
    login: 'Вход',
    logout: 'Выход',
    account: 'Управление пользователями',
    create: 'Создание заявки',
    assign: 'Назначение исполнителя',
    status: 'Смена статуса',
    edit: 'Редактирование заявки',
    attachment: 'Вложения'
} as const;

export type ActivityType = keyof typeof activityTypes;

export interface ActivityEntry {
    id: number;
    actor: string;
    type: ActivityType;
    action: string;
    accountId: number | null;
    accountName: string | null;
    applicationId: number | null;
    createdAt: string;
}
