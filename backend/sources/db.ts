import { readFile } from 'node:fs/promises';
import mysql, { type Pool } from "mysql2";

export class Database {

    private readonly DB: Pool;

    constructor() {
        this.DB = mysql.createPool({
            host: "localhost",
            port: 3306,
            user: "root",
            password: "",
            database: "service-desk-db",
            waitForConnections: true,
            connectionLimit: 10
        });

    };

    public async prepareSchema(): Promise<void> {
        for (const file of ['accounts.sql', 'applications.sql']) {
            const sql = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');

            for (const query of sql.split(';').map(query => query.trim()).filter(Boolean)) {
                await this.dbQuery(query);
            }
        }

        const columns = await this.dbQuery<{ name: string; type: string }[]>(
            `SELECT COLUMN_NAME AS name, COLUMN_TYPE AS type
             FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'accounts'`
        );

        if (!columns.find(column => column.name === 'role')?.type.includes("'executor'")) {
            await this.dbQuery("ALTER TABLE accounts MODIFY role ENUM('user', 'executor', 'admin') NOT NULL DEFAULT 'user'");
        }

        if (!columns.some(column => column.name === 'isActive')) {
            await this.dbQuery('ALTER TABLE accounts ADD isActive TINYINT(1) NOT NULL DEFAULT 1');
        }

        const activity = await readFile(new URL('../activity.sql', import.meta.url), 'utf8');
        await this.dbQuery(activity);
    };

    public getConnection() {
        return this.DB.promise().getConnection();
    }

    public async dbQuery<T = any>(query: string, data?: any[]): Promise<T> {
        return new Promise<T>((resolve, reject) => {
            this.DB.query(query, data, (err, results) => {
                if (err) {
                    console.log('[dbQuery] err:', err.code);
                    return reject(err);
                };

                return resolve(results as T);
            });
        });
    }
};


export const DataBase = new Database();
