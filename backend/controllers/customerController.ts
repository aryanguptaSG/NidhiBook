import { Request, Response } from 'express';
import { getPrisma } from '../../database/connection';

export async function getCustomers(req: Request, res: Response) {
    try {
        const prisma = getPrisma();
        const rows = await prisma.customer.findMany({
            orderBy: { createdAt: 'desc' }
        });

        const customers = rows.map(row => ({
            ...row,
            created_at: row.createdAt,
            updated_at: row.updatedAt
        }));

        res.json(customers);
    } catch (error: any) {
        console.error('getCustomers error:', error);
        res.status(500).json({ error: 'Failed to fetch customers' });
    }
}

export async function createCustomer(req: Request, res: Response) {
    try {
        const { name, phone, aadhaar, address, balance = 0 } = req.body;

        const prisma = getPrisma();
        const customer = await prisma.customer.create({
            data: {
                name,
                phone,
                aadhaar,
                address,
                balance: parseFloat(balance.toString())
            }
        });

        res.status(201).json({
            ...customer,
            name,
            phone,
            aadhaar,
            address,
            created_at: customer.createdAt,
            updated_at: customer.updatedAt
        });
    } catch (error: any) {
        console.error('createCustomer error:', error);
        res.status(500).json({ error: 'Failed to create customer' });
    }
}

export async function updateCustomer(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const { name, phone, aadhaar, address, balance } = req.body;

        const prisma = getPrisma();
        const existing = await prisma.customer.findUnique({ where: { id } });
        if (!existing) return res.status(404).json({ error: 'Customer not found' });

        const data: any = {};
        if (name !== undefined) data.name = name;
        if (phone !== undefined) data.phone = phone;
        if (aadhaar !== undefined) data.aadhaar = aadhaar;
        if (address !== undefined) data.address = address;
        if (balance !== undefined) data.balance = parseFloat(balance.toString());

        const updated = await prisma.customer.update({
            where: { id },
            data
        });

        res.json({
            ...updated,
            created_at: updated.createdAt,
            updated_at: updated.updatedAt
        });
    } catch (error: any) {
        console.error('updateCustomer error:', error);
        res.status(500).json({ error: 'Failed to update customer' });
    }
}

export async function deleteCustomer(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const prisma = getPrisma();
        await prisma.customer.delete({ where: { id } });
        res.json({ success: true });
    } catch (error: any) {
        console.error('deleteCustomer error:', error);
        res.status(500).json({ error: 'Failed to delete customer' });
    }
}
