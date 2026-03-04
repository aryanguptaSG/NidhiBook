import { Request, Response } from 'express';
import { getDatabase } from '../../database/connection';
import { decryptField } from '../../encryption/cipher';
import crypto from 'crypto';

export function getTransactions(req: Request, res: Response) {
    try {
        const db = getDatabase();
        const txs = db.prepare(`
      SELECT t.*, c.name as customer_name
      FROM transactions t
      JOIN customers c ON t.customer_id = c.id
      ORDER BY t.date DESC
      LIMIT 100
    `).all() as any[];

        const transactions = txs.map(t => ({
            ...t,
            customer_name: decryptField(t.customer_name)
        }));

        res.json(transactions);
    } catch (error: any) {
        console.error('getTransactions error:', error);
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
}

export function createTransaction(req: Request, res: Response) {
    try {
        const {
            customer_id, items,
            subtotal, discount, transport_cost, labour_cost, total_amount
        } = req.body;

        const db = getDatabase();
        const id = crypto.randomUUID();

        const insertTx = db.transaction(() => {
            db.prepare(`
        INSERT INTO transactions (id, customer_id, total_amount, subtotal, discount, transport_cost, labour_cost)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, customer_id, total_amount, subtotal, discount, transport_cost, labour_cost);

            const insertItem = db.prepare(`
        INSERT INTO transaction_items (id, transaction_id, product_id, quantity, rate, per_product_discount)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

            for (const item of items) {
                insertItem.run(crypto.randomUUID(), id, item.product_id, item.quantity, item.rate, item.per_product_discount || 0);
            }

            db.prepare(`UPDATE customers SET balance = balance + ? WHERE id = ?`).run(total_amount, customer_id);
        });

        insertTx();
        res.status(201).json({ id, success: true });
    } catch (error: any) {
        console.error('createTransaction error:', error);
        res.status(500).json({ error: 'Failed to create transaction' });
    }
}

export function getDashboardSummary(req: Request, res: Response) {
    try {
        const db = getDatabase();

        const totalSalesRow = db.prepare('SELECT SUM(total_amount) as total FROM transactions').get() as any;
        const totalDebtRow = db.prepare('SELECT SUM(balance) as total FROM customers').get() as any;

        const topDebtors = db.prepare(`
      SELECT id, name, balance FROM customers
      WHERE balance > 0
      ORDER BY balance DESC LIMIT 10
    `).all() as any[];

        const decryptedDebtors = topDebtors.map(d => ({
            ...d,
            name: decryptField(d.name)
        }));

        const monthlyRevenue = db.prepare(`
      SELECT strftime('%Y-%m', date) as month, SUM(total_amount) as total
      FROM transactions
      GROUP BY month
      ORDER BY month DESC
      LIMIT 12
    `).all();

        res.json({
            totalSales: totalSalesRow.total || 0,
            totalDebt: totalDebtRow.total || 0,
            topDebtors: decryptedDebtors,
            monthlyRevenue: monthlyRevenue.reverse()
        });
    } catch (error: any) {
        res.status(500).json({ error: 'Failed to get dashboard summary' });
    }
}
