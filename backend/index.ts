import express from 'express';
import cors from 'cors';
import { initializeDatabase } from '../database/connection';
import customerRoutes from './routes/customerRoutes';
import productRoutes from './routes/productRoutes';
import transactionRoutes from './routes/transactionRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import { initDevKey } from '../encryption/keyManager';

const app = express();
initDevKey();
const PORT = 4578;

app.use(cors({ origin: ['http://localhost:5173', 'app://.'] }));
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ status: 'active', message: 'NidhiBook Backup Server Running' });
});

app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/dashboard', dashboardRoutes);

export function startBackend() {
    return new Promise<any>(async (resolve, reject) => {
        try {
            await initializeDatabase();
            const server = app.listen(PORT, '127.0.0.1', () => {
                console.log(`[Backend] Secure server listening on http://127.0.0.1:${PORT}`);
                resolve(server);
            });

            server.on('error', (err: any) => {
                if (err.code === 'EADDRINUSE') {
                    console.error(`[Backend] Port ${PORT} already in use.`);
                    reject(err);
                }
            });
        } catch (error) {
            console.error('[Backend] Failed to start server:', error);
            reject(error);
        }
    });
}
