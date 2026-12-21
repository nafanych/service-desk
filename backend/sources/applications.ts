import { parse } from 'cookie';
import multer from 'multer';
import type { Request, Response, NextFunction } from 'express';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import type { Application, ApplicationDetails, Attachment, HistoryEntry } from '@shared/applications.js';
import { categories, priorities, maxFileSize } from '../../types/applications.js';
import { DataBase } from './db.js';
import { notifyParticipants } from './mail.js';
import { server } from './server.js';

const upload = multer({
    defParamCharset: 'utf8',
    limits: {
        fileSize: maxFileSize + 1,
        files: 1,
        fields: 6
    }
}).single('file');

const applicationFields = `
    a.id, a.title, a.theme, a.status, a.priority, a.updatedAt AS edit,
    CONCAT(u.firstName, ' ', u.lastName) AS author,
    CONCAT(e.firstName, ' ', e.lastName) AS executor
`;

const historyQuery = 'INSERT INTO application_history (applicationId, accountId, action) VALUES (?, ?, ?)';

const lockApplication = `
    SELECT a.*, u.mail AS authorMail, e.mail AS executorMail
    FROM applications a
    JOIN accounts u ON u.id = a.accountId
    LEFT JOIN accounts e ON e.id = a.executorId
    WHERE a.id = ? FOR UPDATE
`;

class Applications {
    public init(): void {
        server.app.use('/api/applications', this.authorize);

        server.app.get('/api/applications', this.list);
        server.app.post('/api/applications', this.readFile, this.save);
        server.app.post('/api/applications/:id/edit', this.readFile, this.save);
        server.app.post('/api/applications/:id/status', this.changeStatus);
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

        const [account] = await DataBase.dbQuery<{ id: number; role: string; mail: string; name: string }[]>(
            "SELECT id, role, mail, CONCAT(firstName, ' ', lastName) AS name FROM accounts WHERE token = ?",
            [token]
        );

        if (!account) {
            return res.status(401).json({ error: 'войдите в аккаунт' });
        }

        res.locals.accountId = account.id;
        res.locals.isAdmin = account.role === 'admin';
        res.locals.name = account.name;
        res.locals.mail = account.mail;

        next();
    };

    private list = async (req: Request, res: Response) => {
        const queue = req.query.queue === '1';

        if (queue && !res.locals.isAdmin) {
            return res.status(403).json({ error: 'нет доступа к очереди' });
        }

        const applications = await DataBase.dbQuery<Application[]>(
            `SELECT ${applicationFields}
             FROM applications a
             LEFT JOIN accounts e ON e.id = a.executorId
             JOIN accounts u ON u.id = a.accountId
             WHERE ? OR a.accountId = ?
             ORDER BY (? AND a.status = 'Новая') DESC, a.updatedAt DESC, a.id DESC`,
            [queue, res.locals.accountId, queue]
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

    private changeStatus = async (req: Request, res: Response) => {
        const id = Number(req.params.id);
        const { accountId, isAdmin } = res.locals;
        const { status } = req.body ?? {};

        if (!Number.isSafeInteger(id) || id < 1) {
            return res.status(404).json({ error: 'заявка не найдена' });
        }

        const connection = await DataBase.getConnection();

        try {
            await connection.beginTransaction();

            const [[application]] = await connection.execute<RowDataPacket[]>(lockApplication, [id]);

            if (!application || (!isAdmin && application.accountId !== accountId)) {
                await connection.rollback();
                return res.status(404).json({ error: 'заявка не найдена' });
            }

            const claim = isAdmin && application.status === 'Новая' && !application.executorId
                && status === 'В работе';

            const review = isAdmin && application.executorId === accountId && application.status === 'В работе'
                && status === 'На проверке';

            const finish = application.accountId === accountId && application.status === 'На проверке'
                && (status === 'Закрыта' || status === 'Отклонена');

            if (!claim && !review && !finish) {
                await connection.rollback();
                return res.status(409).json({ error: 'нельзя изменить статус заявки' });
            }

            const executorId = claim ? accountId : application.executorId;
            const message = claim
                ? `Назначен исполнитель - ${res.locals.name}\nСтатус изменён на «${status}»`
                : `Статус изменён на «${status}»`;

            await connection.execute(
                'UPDATE applications SET status = ?, executorId = ? WHERE id = ?',
                [status, executorId, id]
            );

            const historyActions = {
                'В работе': 'Заявка взята в работу',
                'На проверке': 'Заявка передана на проверку',
                'Закрыта': 'Заявка закрыта',
                'Отклонена': 'Заявка отклонена'
            };

            await connection.execute(historyQuery, [id, accountId, historyActions[status as keyof typeof historyActions]]);
            await connection.commit();

            const executorMail = claim ? res.locals.mail : application.executorMail;

            void notifyParticipants(id, message, [application.authorMail, executorMail]);

            return res.json({ data: { id } });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    };

    private save = async (req: Request, res: Response) => {
        const { title, description, theme, priority } = req.body ?? {};
        const accountId = res.locals.accountId;
        const file = req.file;
        let id = Number(req.params.id);

        if (req.params.id && (!res.locals.isAdmin || !Number.isSafeInteger(id) || id < 1)) {
            return res.status(403).json({ error: 'редактирование заявки недоступно' });
        }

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

            const actions: string[] = [];
            let assignment = '';
            let recipients: string[] = [];

            if (req.params.id) {
                const [[application]] = await connection.execute<RowDataPacket[]>(lockApplication, [id]);

                if (!application || application.executorId !== accountId || application.status !== 'В работе') {
                    await connection.rollback();
                    return res.status(403).json({ error: 'редактирование заявки недоступно' });
                }

                const executorId = Number(req.body.executorId);

                const [[executor]] = await connection.execute<RowDataPacket[]>(
                    "SELECT mail, CONCAT(firstName, ' ', lastName) AS name FROM accounts WHERE id = ? AND role = 'admin'",
                    [executorId || 0]
                );

                if (!executor) {
                    await connection.rollback();
                    return res.status(400).json({ error: 'выберите исполнителя' });
                }

                if (executorId !== application.executorId) {
                    assignment = `Назначен исполнитель - ${executor.name}`;
                    recipients = [application.authorMail, executor.mail];
                    actions.push(assignment);
                }

                if (title.trim() !== application.title) {
                    actions.push(`Тема изменена на «${title.trim()}»`);
                }

                if (description.trim() !== application.description) {
                    actions.push('Описание изменено');
                }

                if (theme !== application.theme) {
                    actions.push(`Категория изменена на «${theme}»`);
                }

                if (priority !== application.priority) {
                    actions.push(`Приоритет изменён на «${priority}»`);
                }

                if (req.body.removedIds) {
                    const ids = String(req.body.removedIds).split(',').map(Number);

                    if (ids.some(fileId => !Number.isSafeInteger(fileId) || fileId < 1)) {
                        await connection.rollback();
                        return res.status(400).json({ error: 'неверный номер вложения' });
                    }

                    const [files] = await connection.query<RowDataPacket[]>(
                        'SELECT name FROM attachments WHERE applicationId = ? AND id IN (?)',
                        [id, ids]
                    );

                    await connection.query('DELETE FROM attachments WHERE applicationId = ? AND id IN (?)', [id, ids]);

                    for (const attachment of files) {
                        actions.push(`Удалён файл «${attachment.name}»`);
                    }
                }

                if (actions.length || file) {
                    await connection.execute(
                        `UPDATE applications SET title = ?, description = ?, theme = ?, priority = ?,
                         executorId = ?, updatedAt = NOW() WHERE id = ?`,
                        [title.trim(), description.trim(), theme, priority, executorId, id]
                    );
                }
            } else {
                const [result] = await connection.execute<ResultSetHeader>(
                    'INSERT INTO applications (accountId, title, description, theme, priority) VALUES (?, ?, ?, ?, ?)',
                    [accountId, title.trim(), description.trim(), theme, priority]
                );

                id = result.insertId;
                actions.push('Заявка создана');
            }

            if (file) {
                await connection.execute(
                    'INSERT INTO attachments (applicationId, name, mimeType, content) VALUES (?, ?, ?, ?)',
                    [id, file.originalname, file.mimetype, file.buffer]
                );

                actions.push(`Прикреплён файл «${file.originalname}»`);
            }

            for (const action of actions) {
                await connection.execute(historyQuery, [id, accountId, action]);
            }

            await connection.commit();

            if (assignment) {
                void notifyParticipants(id, assignment, recipients);
            }

            return res.status(req.params.id ? 200 : 201).json({ data: { id } });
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
            `SELECT ${applicationFields}, a.description, a.createdAt, a.executorId,
                    a.accountId = ? AS isAuthor,
                    (? AND a.executorId = ? AND a.status = 'В работе') AS canEdit,
                    IF(?, u.mail, NULL) AS authorMail
             FROM applications a
             JOIN accounts u ON u.id = a.accountId
             LEFT JOIN accounts e ON e.id = a.executorId
             WHERE a.id = ? AND (a.accountId = ? OR ?)`,
            [res.locals.accountId, res.locals.isAdmin, res.locals.accountId, res.locals.isAdmin,
                id, res.locals.accountId, res.locals.isAdmin]
        );

        if (!application) {
            return res.status(404).json({ error: 'заявка не найдена' });
        }

        if (application.canEdit) {
            application.executors = await DataBase.dbQuery(
                "SELECT id, CONCAT(firstName, ' ', lastName) AS name FROM accounts WHERE role = 'admin' ORDER BY name"
            );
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
             WHERE f.id = ? AND a.id = ? AND (a.accountId = ? OR ?)`,
            [Number(req.params.fileId) || 0, Number(req.params.id) || 0, res.locals.accountId, res.locals.isAdmin]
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
