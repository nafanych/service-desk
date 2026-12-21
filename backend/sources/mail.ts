import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { fileURLToPath } from 'node:url';

dotenv.config({
    path: fileURLToPath(new URL('../../.env', import.meta.url)),
    quiet: true
});

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

const transport = SMTP_HOST && SMTP_PORT && SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT),
        secure: Number(SMTP_PORT) === 465,
        requireTLS: Number(SMTP_PORT) === 587,
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS
        }
    })
    : null;

export const notifyParticipants = async (id: number, message: string, recipients: string[]) => {
    if (!transport || !SMTP_USER) return;

    for (const mail of new Set(recipients)) {
        try {
            await transport.sendMail({
                from: SMTP_USER,
                to: { name: '', address: mail },
                subject: `Service Desk - заявка #${id}`,
                text: `Заявка #${id}\n${message}`
            });
        } catch {
            console.error(`не удалось отправить уведомление по заявке #${id}`);
        }
    }
};
