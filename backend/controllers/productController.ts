import { Request, Response } from 'express';
import { getPrisma } from '../../database/connection';

export async function getProducts(req: Request, res: Response) {
    try {
        const prisma = getPrisma();
        const rows = await prisma.product.findMany({
            orderBy: { createdAt: 'desc' }
        });

        const products = rows.map(row => ({
            ...row,
            created_at: row.createdAt
        }));

        res.json(products);
    } catch (error: any) {
        console.error('getProducts error:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
}

export async function createProduct(req: Request, res: Response) {
    try {
        const { sku, name, category, weightPerUnit, pricePerUnit } = req.body;

        // Auto-generate SKU if not provided
        const finalSku = sku || `${(name || 'PROD').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)}-${Date.now().toString(36).toUpperCase()}`;

        const prisma = getPrisma();
        const product = await prisma.product.create({
            data: {
                sku: finalSku,
                name,
                category: category || null,
                weightPerUnit: weightPerUnit !== undefined ? parseFloat(weightPerUnit.toString()) : null,
                pricePerUnit: pricePerUnit !== undefined ? parseFloat(pricePerUnit.toString()) : null
            }
        });

        res.status(201).json({
            ...product,
            name,
            created_at: product.createdAt
        });
    } catch (error: any) {
        console.error('createProduct error:', error);
        if (error.code === 'P2002') {
            return res.status(400).json({ error: 'SKU must be unique' });
        }
        res.status(500).json({ error: 'Failed to create product' });
    }
}

export async function updateProduct(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const { sku, name, category, weightPerUnit, pricePerUnit } = req.body;

        const prisma = getPrisma();
        const existing = await prisma.product.findUnique({ where: { id } });
        if (!existing) return res.status(404).json({ error: 'Product not found' });

        const data: any = {};
        if (sku !== undefined) data.sku = sku;
        if (name !== undefined) data.name = name;
        if (category !== undefined) data.category = category;
        if (weightPerUnit !== undefined) data.weightPerUnit = weightPerUnit !== null ? parseFloat(weightPerUnit.toString()) : null;
        if (pricePerUnit !== undefined) data.pricePerUnit = pricePerUnit !== null ? parseFloat(pricePerUnit.toString()) : null;

        const updated = await prisma.product.update({
            where: { id },
            data
        });

        res.json({
            ...updated,
            created_at: updated.createdAt
        });
    } catch (error: any) {
        console.error('updateProduct error:', error);
        if (error.code === 'P2002') {
            return res.status(400).json({ error: 'SKU must be unique' });
        }
        res.status(500).json({ error: 'Failed to update product' });
    }
}

export async function deleteProduct(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const prisma = getPrisma();
        await prisma.product.delete({ where: { id } });
        res.json({ success: true });
    } catch (error: any) {
        console.error('deleteProduct error:', error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
}
