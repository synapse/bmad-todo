import { createDb } from './index.js';

const { sqlite } = createDb();
console.log('Database initialized successfully');
sqlite.close();
