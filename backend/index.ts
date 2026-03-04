import express from 'express';
import cors from 'cors';
import { initializeDatabase } from '../database/connection';
import customerRoutes from './routes/customerRoutes';
import productRoutes from './routes/productRoutes';
import transactionRoutes from './routes/transactionRoutes';

const app = express();
const PORT = 4578;

app.use(cors({ origin: ['http://localhost:5173', 'app://.'] }));
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ status: 'active', message: 'NidhiBook Backup Server Running' });
});

app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/transactions', transactionRoutes);

export function startBackend() {
    return new Promise<void>((resolve, reject) => {
        try {
            initializeDatabase();
            app.listen(PORT, '127.0.0.1', () => {
                console.log(`[Backend] Secure server listening on http://127.0.0.1:${PORT}`);
                resolve();
            });
        } catch (error) {
            console.error('[Backend] Failed to start server:', error);
            reject(error);
        }
    });
}
