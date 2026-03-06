import { Request, Response } from 'express';
import { getPrisma } from '../../database/connection';

export async function getTransactions(req: Request, res: Response) {
    try {
        const prisma = getPrisma();
        const txs = await prisma.transaction.findMany({
            take: 100,
            orderBy: { date: 'desc' },
            include: {
                customer: {
                    select: { name: true }
                },
                items: {
                    include: {
                        product: {
                            select: { name: true, sku: true }
                        }
                    }
                }
            }
        });

        const transactions = txs.map(t => ({
            ...t,
            customer_name: t.customer.name,
            customer_id: t.customerId,
            total_amount: t.totalAmount,
            subtotal: t.subtotal,
            discount: t.discount,
            transport_cost: t.transportCost,
            labour_cost: t.labourCost,
            items: t.items.map(item => ({
                ...item,
                product_name: item.product.name,
                product_sku: item.product.sku
            }))
        }));

        res.json(transactions);
    } catch (error: any) {
        console.error('getTransactions error:', error);
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
}

export async function createTransaction(req: Request, res: Response) {
    try {
        const {
            customer_id, items,
            subtotal, discount, transport_cost, labour_cost, total_amount
        } = req.body;

        const prisma = getPrisma();

        const result = await prisma.$transaction(async (tx) => {
            const transaction = await tx.transaction.create({
                data: {
                    customerId: customer_id,
                    totalAmount: parseFloat(total_amount.toString()),
                    subtotal: parseFloat(subtotal.toString()),
                    discount: parseFloat(discount.toString()),
                    transportCost: parseFloat(transport_cost.toString()),
                    labourCost: parseFloat(labour_cost.toString()),
                    items: {
                        create: items.map((item: any) => ({
                            productId: item.product_id,
                            quantity: parseFloat(item.quantity.toString()),
                            rate: parseFloat(item.rate.toString()),
                            perProductDiscount: parseFloat((item.per_product_discount || 0).toString())
                        }))
                    }
                }
            });

            await tx.customer.update({
                where: { id: customer_id },
                data: { balance: { increment: parseFloat(total_amount.toString()) } }
            });

            return transaction;
        });

        res.status(201).json({ id: result.id, success: true });
    } catch (error: any) {
        console.error('createTransaction error:', error);
        res.status(500).json({ error: 'Failed to create transaction' });
    }
}

export async function getDashboardSummary(req: Request, res: Response) {
    try {
        const prisma = getPrisma();

        const totalSalesAggregate = await prisma.transaction.aggregate({
            _sum: { totalAmount: true }
        });
        const totalDebtAggregate = await prisma.customer.aggregate({
            _sum: { balance: true }
        });

        const topDebtors = await prisma.customer.findMany({
            where: { balance: { gt: 0 } },
            orderBy: { balance: 'desc' },
            take: 10,
            select: { id: true, name: true, balance: true }
        });

        const decryptedDebtors = topDebtors.map(d => ({
            id: d.id,
            name: d.name,
            total_debt: d.balance
        }));

        // Use raw query for strftime in SQLite
        const monthlyRevenue: any[] = await prisma.$queryRawUnsafe(`
            SELECT strftime('%Y-%m', date) as name, SUM(totalAmount) as revenue
            FROM "Transaction"
            GROUP BY name
            ORDER BY name DESC
            LIMIT 12
        `);

        res.json({
            totalSales: totalSalesAggregate._sum.totalAmount || 0,
            totalDebt: totalDebtAggregate._sum.balance || 0,
            topDebtors: decryptedDebtors,
            monthlyRevenue: monthlyRevenue.reverse()
        });
    } catch (error: any) {
        console.error('getDashboardSummary error:', error);
        res.status(500).json({ error: 'Failed to get dashboard summary' });
    }
}
