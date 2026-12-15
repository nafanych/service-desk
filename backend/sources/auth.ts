import { randomBytes } from 'node:crypto';
import { parse } from 'cookie';
import type { Request, Response } from 'express';
import { server } from './server.js';
import { DataBase } from './db.js';
import type { Account, AccountProfile } from '@shared/account.js';

class Auth {
    public init(): void {
        server.app.post('/api/login', this.login);
        server.app.post('/api/logout', this.logout);
        server.app.post('/api/register', this.register);
        server.app.get('/api/session', this.getSession);
    };

    private getSession = async (req: Request, res: Response) => {
        res.set('Cache-Control', 'no-store');
        const { token } = parse(req.headers.cookie ?? '');

        if (!token) {
            return res.json({ data: { account: null } });
        }

        const data = await DataBase.dbQuery<AccountProfile[]>(
            'SELECT mail, firstName, lastName, role FROM accounts WHERE token = ?',
            [token]
        );

        return res.json({ data: { account: data[0] ?? null } });
    };

    private login = async (req: Request, res: Response) => {
        const { mail, password } = req.body ?? {};

        if (typeof mail !== 'string' || !mail.trim() || typeof password !== 'string' || !password) {
            return res.status(400).json({ error: 'введите почту и пароль' });
        }

        const data = await DataBase.dbQuery<Account[]>('SELECT * FROM accounts WHERE mail = ?', [mail.trim()]);

        const account = data[0];

        if (!account || account.password !== password) {
            return res.status(401).json({ error: 'неверная почта или пароль' });
        };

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

    private logout = (req: Request, res: Response) => {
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

        const names = fullName.trim().split(/\s+/);
        const firstName = names[0];
        const lastName = names.slice(1).join(' ');

        if (!firstName || !lastName || firstName.length > 100 || lastName.length > 100) {
            return res.status(400).json({ error: 'введите имя и фамилию' });
        }

        const email = mail.trim();

        if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ error: 'введите корректную почту' });
        };

        if (password.length > 255) {
            return res.status(400).json({ error: 'пароль слишком длинный' });
        };

        const token = randomBytes(32).toString('hex');

        try {
            await DataBase.dbQuery(
                'INSERT INTO accounts (firstName, lastName, mail, password, token) VALUES (?, ?, ?, ?, ?)',
                [firstName, lastName, email, password, token]
            );
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'аккаунт с такой почтой уже существует' });
            }

            return res.status(500).json({ error: 'не удалось создать аккаунт' });
        };

        this.setTokenCookie(res, token);

        return res.status(201).json({
            data: {
                message: 'успешная регистрация!',
                account: {
                    mail: email,
                    firstName,
                    lastName,
                    role: 'user'
                }
            }
        });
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
