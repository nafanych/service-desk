import './auth.js';
import { DataBase } from './db.js';
import { server } from './server.js';
import './administration.js';
import './applications.js';

await DataBase.prepareSchema();
server.start();
