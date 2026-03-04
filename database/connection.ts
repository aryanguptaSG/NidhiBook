import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { app } from 'electron';
import { setupSchema } from './schema.js';

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);

let db: Database.Database | null = null;

export function initializeDatabase() {
    if (db) return;

    const isPackaged = currentDir.includes('app.asar') || !!app?.isPackaged;

    // Use electron's userData dir for persistence, else root folder in dev
    let dbPath = path.join(process.cwd(), 'nidhibook.db');

    if (app) {
        const userDataPath = app.getPath('userData');
        dbPath = path.join(userDataPath, 'nidhibook-secure.sqlite');
    }

    console.log(`[Database] Connecting to SQLite DB at: ${dbPath}`);

    db = new Database(dbPath, {
        verbose: !isPackaged ? console.log : undefined,
    });

    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    setupSchema(db);
}

export function getDatabase(): Database.Database {
    if (!db) {
        throw new Error('Database is not initialized.');
    }
    return db;
}
