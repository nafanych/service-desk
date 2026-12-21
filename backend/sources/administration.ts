import { randomBytes } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { RowDataPacket } from 'mysql2';
import { roles } from '../../types/administration.js';
import type { ActivityEntry, ManagedAccount } from '@shared/administration.js';
import { auth, insertAccount, readProfile } from './auth.js';
import { recordActivity } from './activity.js';
import { DataBase } from './db.js';
import { server } from './server.js';

const accountFields = 'id, firstName, lastName, mail, role, isActive';

class Administration {
    public init(): void {
        server.app.use('/api/admin', this.authorize);

        server.app.get('/api/admin/users', this.listUsers);
        server.app.post('/api/admin/users', this.saveUser);
        server.app.post('/api/admin/users/:id', this.saveUser);
        server.app.get('/api/admin/activity', this.listActivity);

        server.app.use('/api/admin', this.handleError);
    }

    private authorize = async (req: Request, res: Response, next: NextFunction) => {
        res.set('Cache-Control', 'no-store');

        const account = await auth.getActiveAccount(req);

        if (!account) {
            return res.status(401).json({ error: 'войдите в аккаунт' });
        }

        if (account.role !== 'admin') {
            return res.status(403).json({ error: 'нет доступа к администрированию' });
        }

        res.locals.adminId = account.id;

        next();
    };

    private listUsers = async (req: Request, res: Response) => {
        const users = await DataBase.dbQuery<ManagedAccount[]>(
            `SELECT ${accountFields} FROM accounts ORDER BY id`
        );

        return res.json({ data: { users } });
    };

    private saveUser = async (req: Request, res: Response) => {
        const editing = req.params.id !== undefined;
        const id = Number(req.params.id);
        const adminId: number = res.locals.adminId;

        if (editing && (!Number.isSafeInteger(id) || id < 1)) {
            return res.status(404).json({ error: 'пользователь не найден' });
        }

        const { fullName, mail, role, password, isActive } = req.body ?? {};
        const changingStatus = editing && typeof isActive === 'boolean';
        const profile = readProfile(fullName, mail);

        if (!changingStatus && (!profile || typeof role !== 'string' || !Object.hasOwn(roles, role))) {
            return res.status(400).json({ error: 'введите имя, фамилию и почту, выберите роль' });
        }

        if (!editing && (typeof password !== 'string' || !password.trim() || password.length > 255)) {
            return res.status(400).json({ error: 'введите пароль до 255 символов' });
        }

        const connection = await DataBase.getConnection();

        try {
            await connection.beginTransaction();

            const [accounts] = await connection.query<(ManagedAccount & RowDataPacket)[]>(
                `SELECT ${accountFields} FROM accounts WHERE id IN (?) ORDER BY id FOR UPDATE`,
                [editing ? [adminId, id] : [adminId]]
            );

            const admin = accounts.find(account => account.id === adminId && account.role === 'admin' && account.isActive);

            if (!admin) {
                await connection.rollback();
                return res.status(403).json({ error: 'нет доступа к администрированию' });
            }

            if (!editing && profile) {
                const created = await insertAccount(connection, profile, password, role);

                await recordActivity(adminId, 'account', 'Добавлен пользователь', { accountId: created.id }, connection);
                await connection.commit();

                return res.status(201).json({ data: { id: created.id } });
            }

            const account = accounts.find(user => user.id === id);

            if (!account) {
                await connection.rollback();
                return res.status(404).json({ error: 'пользователь не найден' });
            }

            if (id === adminId && (changingStatus ? !isActive : role !== 'admin')) {
                await connection.rollback();
                return res.status(409).json({ error: 'нельзя убрать собственный доступ администратора' });
            }

            const losesQueue = changingStatus ? !isActive : role === 'user';

            if (account.role !== 'user' && losesQueue) {
                const [[assigned]] = await connection.execute<RowDataPacket[]>(
                    "SELECT id FROM applications WHERE executorId = ? AND status = 'В работе' LIMIT 1",
                    [id]
                );

                if (assigned) {
                    await connection.rollback();
                    return res.status(409).json({ error: 'сначала переназначьте заявки пользователя в работе' });
                }
            }

            if (changingStatus && Boolean(account.isActive) !== isActive) {
                if (isActive) {
                    await connection.execute('UPDATE accounts SET isActive = 1 WHERE id = ?', [id]);
                } else {
                    const token = randomBytes(32).toString('hex');

                    await connection.execute('UPDATE accounts SET isActive = 0, token = ? WHERE id = ?', [token, id]);
                }

                const action = isActive ? 'Пользователь разблокирован' : 'Пользователь заблокирован';

                await recordActivity(adminId, 'account', action, { accountId: id }, connection);
            }

            if (!changingStatus && profile) {
                const { firstName, lastName, mail: email } = profile;

                if (firstName !== account.firstName || lastName !== account.lastName || email !== account.mail) {
                    await recordActivity(adminId, 'account', 'Изменены данные пользователя', { accountId: id }, connection);
                }

                if (role !== account.role) {
                    const action = `Роль изменена на «${roles[role as keyof typeof roles]}»`;

                    await recordActivity(adminId, 'account', action, { accountId: id }, connection);
                }

                await connection.execute(
                    'UPDATE accounts SET firstName = ?, lastName = ?, mail = ?, role = ? WHERE id = ?',
                    [firstName, lastName, email, role, id]
                );
            }

            await connection.commit();

            return res.json({ data: { id } });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    };

    private listActivity = async (req: Request, res: Response) => {
        const entries = await DataBase.dbQuery<ActivityEntry[]>(
            `SELECT l.id, l.type, l.action, l.accountId, l.applicationId, l.createdAt,
                    CONCAT(actor.firstName, ' ', actor.lastName) AS actor,
                    CONCAT(target.firstName, ' ', target.lastName) AS accountName
             FROM activity_log l
             JOIN accounts actor ON actor.id = l.actorId
             LEFT JOIN accounts target ON target.id = l.accountId
             ORDER BY l.id DESC`
        );

        return res.json({ data: { entries } });
    };

    private handleError = (error: Error, req: Request, res: Response, next: NextFunction) => {
        if ('code' in error && error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'аккаунт с такой почтой уже существует' });
        }

        console.error('ошибка администрирования', error.name);
        return res.status(500).json({ error: 'не удалось выполнить действие' });
    };
}

const administration = new Administration();
administration.init();
