import express from 'express';

class Server {
    public readonly app;
    public readonly port;
    
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 3000;
    };

    public start(): void {
        this.app.use(express.json());

        this.app.listen(this.port, () => {
            console.log(`--- server started from http://localhost:${this.port} ---`);
        });
    };
};

export const server = new Server();
server.start();
