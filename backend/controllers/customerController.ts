import { Request, Response } from 'express';
import { getDatabase } from '../../database/connection';
import { encryptField, decryptField } from '../../encryption/cipher';
import crypto from 'crypto';

export function getCustomers(req: Request, res: Response) {
    try {
        const db = getDatabase();
        const rows = db.prepare('SELECT * FROM customers ORDER BY created_at DESC').all() as any[];

        const customers = rows.map(row => ({
            ...row,
            name: decryptField(row.name),
            phone: decryptField(row.phone),
            aadhaar: decryptField(row.aadhaar),
            address: decryptField(row.address),
        }));

        res.json(customers);
    } catch (error: any) {
        console.error('getCustomers error:', error);
        res.status(500).json({ error: 'Failed to fetch customers' });
    }
}

export function createCustomer(req: Request, res: Response) {
    try {
        const { name, phone, aadhaar, address, balance = 0 } = req.body;

        // Encrypt sensitive fields
        const encName = encryptField(name);
        const encPhone = encryptField(phone);
        const encAadhaar = encryptField(aadhaar);
        const encAddress = encryptField(address);
        const id = crypto.randomUUID();

        const db = getDatabase();
        const stmt = db.prepare(`
      INSERT INTO customers (id, name, phone, aadhaar, address, balance)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

        stmt.run(id, encName, encPhone, encAadhaar, encAddress, balance);

        res.status(201).json({ id, name, phone, aadhaar, address, balance, created_at: new Date() });
    } catch (error: any) {
        console.error('createCustomer error:', error);
        res.status(500).json({ error: 'Failed to create customer' });
    }
}

export function updateCustomer(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const { name, phone, aadhaar, address, balance } = req.body;

        const db = getDatabase();

        // Fetch existing
        const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(id) as any;
        if (!existing) return res.status(404).json({ error: 'Customer not found' });

        // Re-encrypt updated fields or keep old
        const encName = name !== undefined ? encryptField(name) : existing.name;
        const encPhone = phone !== undefined ? encryptField(phone) : existing.phone;
        const encAadhaar = aadhaar !== undefined ? encryptField(aadhaar) : existing.aadhaar;
        const encAddress = address !== undefined ? encryptField(address) : existing.address;
        const updatedBalance = balance !== undefined ? balance : existing.balance;

        db.prepare(`
      UPDATE customers 
      SET name = ?, phone = ?, aadhaar = ?, address = ?, balance = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(encName, encPhone, encAadhaar, encAddress, updatedBalance, id);

        res.json({ id, name, phone, aadhaar, address, balance: updatedBalance });
    } catch (error: any) {
        console.error('updateCustomer error:', error);
        res.status(500).json({ error: 'Failed to update customer' });
    }
}

export function deleteCustomer(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const db = getDatabase();
        db.prepare('DELETE FROM customers WHERE id = ?').run(id);
        res.json({ success: true });
    } catch (error: any) {
        console.error('deleteCustomer error:', error);
        res.status(500).json({ error: 'Failed to delete customer' });
    }
}
