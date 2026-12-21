import { hash, verify } from 'argon2';
import type { PoolConnection } from 'mysql2/promise';
import type { ResultSetHeader } from 'mysql2';
import { randomBytes } from 'node:crypto';
import { parse } from 'cookie';
import type { Request, Response } from 'express';
import { server } from './server.js';
import { DataBase } from './db.js';
import type { ManagedAccount } from '@shared/administration.js';
import { recordActivity } from './activity.js';
import type { Account, AccountRole } from '@shared/account.js';

export const readProfile = (fullName: unknown, mail: unknown) => {
    if (typeof fullName !== 'string' || typeof mail !== 'string') return;

    const names = fullName.trim().split(/\s+/);
    const firstName = names[0];
    const lastName = names.slice(1).join(' ');
    const email = mail.trim();

    if (!firstName || !lastName || firstName.length > 100 || lastName.length > 100
        || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return;
    }

    return { firstName, lastName, mail: email };
};

export const insertAccount = async (
    connection: PoolConnection,
    profile: NonNullable<ReturnType<typeof readProfile>>,
    password: string,
    role: AccountRole
) => {
    const token = randomBytes(32).toString('hex');
    const passwordHash = await hash(password);

    const [result] = await connection.execute<ResultSetHeader>(
        'INSERT INTO accounts (firstName, lastName, mail, password, token, role) VALUES (?, ?, ?, ?, ?, ?)',
        [profile.firstName, profile.lastName, profile.mail, passwordHash, token, role]
    );

    return { id: result.insertId, token };
};

class Auth {
    public init(): void {
        server.app.post('/api/login', this.login);
        server.app.post('/api/logout', this.logout);
        server.app.post('/api/register', this.register);
        server.app.get('/api/session', this.getSession);
    };

    public getActiveAccount = async (req: Request) => {
        const { token } = parse(req.headers.cookie ?? '');

        if (!token) return;

        const [account] = await DataBase.dbQuery<ManagedAccount[]>(
            'SELECT id, mail, firstName, lastName, role, isActive FROM accounts WHERE token = ? AND isActive = 1',
            [token]
        );

        return account;
    };

    private getSession = async (req: Request, res: Response) => {
        res.set('Cache-Control', 'no-store');

        const account = await this.getActiveAccount(req);

        return res.json({ data: { account: account ?? null } });
    };

    private login = async (req: Request, res: Response) => {
        const { mail, password } = req.body ?? {};

        if (typeof mail !== 'string' || !mail.trim() || typeof password !== 'string' || !password) {
            return res.status(400).json({ error: 'введите почту и пароль' });
        }

        const data = await DataBase.dbQuery<(Account & { id: number })[]>('SELECT * FROM accounts WHERE mail = ? AND isActive = 1', [mail.trim()]);

        const account = data[0];

        const valid = account && (account.password.startsWith('$argon2id$')
            ? await verify(account.password, password)
            : account.password === password);

        if (!account || !valid) {
            return res.status(401).json({ error: 'неверная почта или пароль' });
        };

        await recordActivity(account.id, 'login', 'Вход в аккаунт', { accountId: account.id });

        this.setTokenCookie(res, account.token);

        return res.json({
            data: {
                message: 'успешная авторизация!',
                account: {
                    mail: account.mail,
                    firstName: account.firstName,
                    lastName: account.lastName,
                    role: account.role
                }
            }
        });
    };

    private logout = async (req: Request, res: Response) => {
        const account = await this.getActiveAccount(req);

        if (account) {
            await recordActivity(account.id, 'logout', 'Выход из аккаунта', { accountId: account.id });
        }

        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        });

        return res.json({ data: { account: null } });
    };

    private register = async (req: Request, res: Response) => {
        const { fullName, mail, password } = req.body ?? {};

        if (typeof fullName !== 'string' || typeof mail !== 'string' || typeof password !== 'string' || !password) {
            return res.status(400).json({ error: 'заполните все поля' });
        }

        const profile = readProfile(fullName, mail);

        if (!profile) {
            return res.status(400).json({ error: 'введите имя, фамилию и корректную почту' });
        }

        if (password.length > 255) {
            return res.status(400).json({ error: 'пароль слишком длинный' });
        };

        const connection = await DataBase.getConnection();

        try {
            await connection.beginTransaction();

            const { id, token } = await insertAccount(connection, profile, password, 'user');

            await recordActivity(id, 'register', 'Регистрация аккаунта', { accountId: id }, connection);
            await connection.commit();

            this.setTokenCookie(res, token);

            return res.status(201).json({
                data: {
                    message: 'успешная регистрация!',
                    account: { ...profile, role: 'user' }
                }
            });
        } catch (error) {
            await connection.rollback();

            if (error instanceof Error && 'code' in error && error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'аккаунт с такой почтой уже существует' });
            }

            return res.status(500).json({ error: 'не удалось создать аккаунт' });
        } finally {
            connection.release();
        }
    };

    private setTokenCookie(res: Response, token: string): void {
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
    };
};

export const auth = new Auth();
auth.init();
