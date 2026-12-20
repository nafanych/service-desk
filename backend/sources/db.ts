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

        this.connect();
    };

    private async connect(): Promise<void> {
        try {
            const connection = await this.DB.promise().getConnection();
            await connection.ping();
            
            connection.release(); 
            
            console.log("--- connected to db ---");
        } catch (error) {
            console.error("--- err connect db --- ", error);
        }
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
