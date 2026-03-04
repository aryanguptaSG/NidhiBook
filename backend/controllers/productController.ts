import { Request, Response } from 'express';
import { getDatabase } from '../../database/connection';
import { encryptField, decryptField } from '../../encryption/cipher';
import crypto from 'crypto';

export function getProducts(req: Request, res: Response) {
    try {
        const db = getDatabase();
        const rows = db.prepare('SELECT * FROM products ORDER BY created_at DESC').all() as any[];

        const products = rows.map(row => ({
            ...row,
            name: decryptField(row.name),
        }));

        res.json(products);
    } catch (error: any) {
        console.error('getProducts error:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
}

export function createProduct(req: Request, res: Response) {
    try {
        const { sku, name, category, price } = req.body;

        const encName = encryptField(name);
        const id = crypto.randomUUID();

        const db = getDatabase();
        const stmt = db.prepare(`
      INSERT INTO products (id, sku, name, category, price)
      VALUES (?, ?, ?, ?, ?)
    `);

        stmt.run(id, sku, encName, category, price);

        res.status(201).json({ id, sku, name, category, price, created_at: new Date() });
    } catch (error: any) {
        console.error('createProduct error:', error);
        if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
            return res.status(400).json({ error: 'SKU must be unique' });
        }
        res.status(500).json({ error: 'Failed to create product' });
    }
}

export function updateProduct(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const { sku, name, category, price } = req.body;

        const db = getDatabase();
        const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as any;
        if (!existing) return res.status(404).json({ error: 'Product not found' });

        const encName = name !== undefined ? encryptField(name) : existing.name;
        const updatedSku = sku !== undefined ? sku : existing.sku;
        const updatedCategory = category !== undefined ? category : existing.category;
        const updatedPrice = price !== undefined ? price : existing.price;

        db.prepare(`
      UPDATE products 
      SET sku = ?, name = ?, category = ?, price = ?
      WHERE id = ?
    `).run(updatedSku, encName, updatedCategory, updatedPrice, id);

        res.json({ id, sku: updatedSku, name, category: updatedCategory, price: updatedPrice });
    } catch (error: any) {
        res.status(500).json({ error: 'Failed to update product' });
    }
}

export function deleteProduct(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const db = getDatabase();
        db.prepare('DELETE FROM products WHERE id = ?').run(id);
        res.json({ success: true });
    } catch (error: any) {
        res.status(500).json({ error: 'Failed to delete product' });
    }
}
