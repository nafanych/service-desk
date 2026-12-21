import type { ActivityType } from '@shared/administration.js';
import type { PoolConnection } from 'mysql2/promise';
import { DataBase } from './db.js';

export const recordActivity = async (
    actorId: number,
    type: ActivityType,
    action: string,
    target: { accountId?: number; applicationId?: number } = {},
    connection?: PoolConnection
) => {
    const query = 'INSERT INTO activity_log (actorId, type, action, accountId, applicationId) VALUES (?, ?, ?, ?, ?)';
    const values = [actorId, type, action, target.accountId ?? null, target.applicationId ?? null];

    if (connection) {
        await connection.execute(query, values);
    } else {
        await DataBase.dbQuery(query, values);
    }
};
