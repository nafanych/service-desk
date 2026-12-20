import { parse } from 'cookie';
import multer from 'multer';
import type { Request, Response, NextFunction } from 'express';
import type { ResultSetHeader } from 'mysql2';
import type { Application, ApplicationDetails, Attachment, HistoryEntry } from '@shared/applications.js';
import { categories, priorities, maxFileSize } from '../../types/applications.js';
import { DataBase } from './db.js';
import { server } from './server.js';

const upload = multer({
    defParamCharset: 'utf8',
    limits: {
        fileSize: maxFileSize + 1,
        files: 1,
        fields: 4
    }
}).single('file');

const applicationFields = `
    a.id, a.title, a.theme, a.status, a.priority, a.updatedAt AS edit,
    CONCAT(e.firstName, ' ', e.lastName) AS executor
`;

class Applications {
    public init(): void {
        server.app.use('/api/applications', this.authorize);

        server.app.get('/api/applications', this.list);
        server.app.post('/api/applications', this.readFile, this.create);
        server.app.get('/api/applications/:id', this.details);
        server.app.get('/api/applications/:id/files/:fileId', this.download);

        server.app.use('/api/applications', this.handleError);
    }

    private authorize = async (req: Request, res: Response, next: NextFunction) => {
        res.set('Cache-Control', 'no-store');

        const { token } = parse(req.headers.cookie ?? '');

        if (!token) {
            return res.status(401).json({ error: 'войдите в аккаунт' });
        }

        const [account] = await DataBase.dbQuery<{ id: number }[]>(
            'SELECT id FROM accounts WHERE token = ?',
            [token]
        );

        if (!account) {
            return res.status(401).json({ error: 'войдите в аккаунт' });
        }

        res.locals.accountId = account.id;
        next();
    };

    private list = async (req: Request, res: Response) => {
        const applications = await DataBase.dbQuery<Application[]>(
            `SELECT ${applicationFields}
             FROM applications a
             LEFT JOIN accounts e ON e.id = a.executorId
             WHERE a.accountId = ?
             ORDER BY a.updatedAt DESC, a.id DESC`,
            [res.locals.accountId]
        );

        return res.json({ data: { applications } });
    };

    private readFile = (req: Request, res: Response, next: NextFunction) => {
        upload(req, res, error => {
            if (error || (req.file && req.file.size > maxFileSize)) {
                return res.status(400).json({ error: 'выберите один файл PNG, JPG или PDF до 10 МБ' });
            }

            next();
        });
    };

    private validFile(file: Express.Multer.File): boolean {
        const { originalname, mimetype, buffer } = file;
        const name = originalname.toLowerCase();

        if (name.length > 255 || /[\x00-\x1f\\/]/.test(name)) {
            return false;
        }

        if (name.endsWith('.png') && mimetype === 'image/png') {
            return buffer.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
        }

        if (/\.jpe?g$/.test(name) && mimetype === 'image/jpeg') {
            return buffer.subarray(0, 3).toString('hex') === 'ffd8ff';
        }

        return name.endsWith('.pdf') && mimetype === 'application/pdf'
            && buffer.subarray(0, 5).toString() === '%PDF-';
    }

    private create = async (req: Request, res: Response) => {
        const { title, description, theme, priority } = req.body ?? {};
        const accountId = res.locals.accountId;
        const file = req.file;

        if (typeof title !== 'string' || !title.trim() || typeof description !== 'string' || !description.trim()) {
            return res.status(400).json({ error: 'введите тему и описание' });
        }

        if (title.trim().length > 255 || Buffer.byteLength(description.trim()) > 65535) {
            return res.status(400).json({ error: 'сократите тему или описание' });
        }

        if (!categories.includes(theme) || !priorities.includes(priority)) {
            return res.status(400).json({ error: 'выберите категорию и приоритет' });
        }

        if (file && !this.validFile(file)) {
            return res.status(400).json({ error: 'выберите файл PNG, JPG или PDF' });
        }

        const connection = await DataBase.getConnection();

        try {
            await connection.beginTransaction();

            const [result] = await connection.execute<ResultSetHeader>(
                'INSERT INTO applications (accountId, title, description, theme, priority) VALUES (?, ?, ?, ?, ?)',
                [accountId, title.trim(), description.trim(), theme, priority]
            );

            const id = result.insertId;
            const historyQuery = 'INSERT INTO application_history (applicationId, accountId, action) VALUES (?, ?, ?)';

            await connection.execute(historyQuery, [id, accountId, 'Заявка создана']);

            if (file) {
                await connection.execute(
                    'INSERT INTO attachments (applicationId, name, mimeType, content) VALUES (?, ?, ?, ?)',
                    [id, file.originalname, file.mimetype, file.buffer]
                );

                await connection.execute(historyQuery, [id, accountId, `Прикреплён файл «${file.originalname}»`]);
            }

            await connection.commit();

            return res.status(201).json({ data: { id } });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    };

    private details = async (req: Request, res: Response) => {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id < 1) {
            return res.status(404).json({ error: 'заявка не найдена' });
        }

        const [application] = await DataBase.dbQuery<ApplicationDetails[]>(
            `SELECT ${applicationFields}, a.description, a.createdAt,
                    CONCAT(u.firstName, ' ', u.lastName) AS author
             FROM applications a
             JOIN accounts u ON u.id = a.accountId
             LEFT JOIN accounts e ON e.id = a.executorId
             WHERE a.id = ? AND a.accountId = ?`,
            [id, res.locals.accountId]
        );

        if (!application) {
            return res.status(404).json({ error: 'заявка не найдена' });
        }

        application.attachments = await DataBase.dbQuery<Attachment[]>(
            'SELECT id, name, mimeType, OCTET_LENGTH(content) AS size FROM attachments WHERE applicationId = ?',
            [id]
        );

        application.history = await DataBase.dbQuery<HistoryEntry[]>(
            `SELECT h.id, h.action, h.createdAt, CONCAT(u.firstName, ' ', u.lastName) AS author
             FROM application_history h
             JOIN accounts u ON u.id = h.accountId
             WHERE h.applicationId = ?
             ORDER BY h.id DESC`,
            [id]
        );

        return res.json({ data: { application } });
    };

    private download = async (req: Request, res: Response) => {
        const [file] = await DataBase.dbQuery<(Attachment & { content: Buffer })[]>(
            `SELECT f.name, f.mimeType, f.content
             FROM attachments f
             JOIN applications a ON a.id = f.applicationId
             WHERE f.id = ? AND a.id = ? AND a.accountId = ?`,
            [Number(req.params.fileId) || 0, Number(req.params.id) || 0, res.locals.accountId]
        );

        if (!file) {
            return res.status(404).json({ error: 'файл не найден' });
        }

        res.set('X-Content-Type-Options', 'nosniff');
        return res.attachment(file.name).type(file.mimeType).send(file.content);
    };

    private handleError = (error: Error, req: Request, res: Response, next: NextFunction) => {
        console.error('ошибка обработки заявки', error.name);
        return res.status(500).json({ error: 'не удалось обработать заявку' });
    };
}

const applications = new Applications();
applications.init();
