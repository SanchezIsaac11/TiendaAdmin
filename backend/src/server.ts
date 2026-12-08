import express, { type Express, type Router } from "express";
import cors from "cors";
import sessionConfig from "./config/session.ts";

interface serverOptions { port: number; routes: Router; origin: string[] }

export class Server {
    private readonly port: number;
    private readonly server = express();

    constructor(options: serverOptions) {
        this.port = options.port;

        this.server.use(cors({
            origin: (origin, callback) => {
                if (!origin || options.origin.includes(origin)) {
                    callback(null, true);
                } else {
                    callback(new Error("Origen no permitido por CORS"));
                }
            },
            credentials: true
        }));

        this.server.set("trust proxy", 1);
        this.server.use(express.json());
        this.server.use(sessionConfig);
        this.server.use('/api', options.routes);
    }

    public get app(): Express {
        return this.server;
    }

    start() {
        this.server.listen(this.port, () => { console.log(`Servidor ejecutándose en el puerto: ${this.port}`); });
    }
}
