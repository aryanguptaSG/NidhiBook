import type { PrismaClient as PrismaClientType } from '../generated/prisma-client';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const require = createRequire(import.meta.url);
const currentDir = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));
const pkg = require(path.join(currentDir, '../../generated/prisma-client/index.js'));
const { PrismaClient } = pkg;
import { app } from 'electron';
import os from 'os';
import { encryptField } from '../encryption/cipher';
import { initDevKey } from '../encryption/keyManager';

import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
let prisma: PrismaClientType | null = null;

export async function initializeDatabase() {
    if (prisma) return prisma;

    const isPackaged = app?.isPackaged || (typeof __dirname !== 'undefined' && __dirname.includes('app.asar'));

    let dbPath = path.join(process.cwd(), 'prisma/dev.db');

    if (isPackaged && app) {
        const userDataPath = app.getPath('userData');
        dbPath = path.join(userDataPath, 'nidhibook-secure.sqlite');

        // Zero-config: Copy pre-baked seed DB if first launch
        if (!fs.existsSync(dbPath)) {
            console.log('[Database] First launch detected. Initializing from seed...');
            try {
                // In packaged app, prisma/seed.db is in the resources/app.asar/prisma/seed.db
                const appPath = app.getAppPath();
                const seedPath = path.join(appPath, 'prisma/seed.db');
                if (fs.existsSync(seedPath)) {
                    fs.copyFileSync(seedPath, dbPath);
                    console.log('[Database] Seed DB copied successfully.');
                } else {
                    console.warn('[Database] Seed DB template not found at:', seedPath);
                }
            } catch (copyError) {
                console.error('[Database] Failed to copy seed DB:', copyError);
            }
        }
    }

    const dbUrl = `file:${dbPath}`;
    console.log(`[Database] Mode: ${isPackaged ? 'Production' : 'Development'}`);
    console.log(`[Database] File: ${dbPath}`);

    try {
        prisma = new PrismaClient({
            datasources: {
                db: {
                    url: dbUrl,
                },
            },
        });
        // Connect to the database to verify the connection
        await prisma!.$connect();
        console.log('[Database] Prisma client connected successfully.');

        // Seed initial data if needed (only if it was a fresh copy)
        await seedDataIfEmpty(prisma!);
    } catch (error) {
        console.error('[Database] Failed to connect Prisma client:', error);
        throw new Error('Failed to initialize database connection.');
    }

    return prisma;
}

async function seedDataIfEmpty(prisma: PrismaClientType) {
    const customerCount = await prisma.customer.count();
    if (customerCount === 0) {
        console.log('[Database] Seeding initial data...');

        // Create sample customers
        const c1 = await prisma.customer.create({
            data: {
                name: 'Ramesh Sharma',
                phone: '1234567890',
                balance: 15000,
            }
        });

        const c2 = await prisma.customer.create({
            data: {
                name: 'Suresh Gupta',
                phone: '9876543210',
                balance: 5000,
            }
        });

        // Create sample products
        const p1 = await prisma.product.create({
            data: {
                sku: 'GOLD-01',
                name: '24K Gold Chain',
                category: 'Jewelry',
                price: 60000,
            }
        });

        // Create a sample transaction
        await prisma.transaction.create({
            data: {
                customerId: c1.id,
                totalAmount: 25000,
                subtotal: 25000,
                items: {
                    create: [
                        {
                            productId: p1.id,
                            quantity: 0.5,
                            rate: 50000,
                        }
                    ]
                }
            }
        });
    }
}

export function getPrisma(): PrismaClientType {
    if (!prisma) {
        throw new Error('Database not initialized. Call initializeDatabase first.');
    }
    return prisma;
}

// Legacy export (optional, if still needed for some reason)
export const getDb = () => {
    throw new Error('getDb is deprecated. Use getPrisma instead.');
};
