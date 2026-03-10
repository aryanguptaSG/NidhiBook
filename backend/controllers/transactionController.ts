import { Request, Response } from 'express';
import { getPrisma } from '../../database/connection';

export async function getTransactions(req: Request, res: Response) {
    try {
        const prisma = getPrisma();
        const txs = await prisma.transaction.findMany({
            take: 100,
            orderBy: { date: 'desc' },
            include: {
                customer: { select: { name: true } },
                items: { include: { product: { select: { name: true, sku: true } } } }
            }
        });

        const transactions = txs.map(t => ({
            ...t,
            customer_name: t.customer?.name,
            items: t.items.map(item => ({
                ...item,
                product_name: item.product?.name,
                product_sku: item.product?.sku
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
            type = 'SALE',
            customer_id, items = [],
            totalWeight, subtotal, totalDiscount, transportSource, transportDestination,
            transportCost, labourCost, commissionPercentage, commissionAmount,
            otherCost, additions, finalCost, amountPaid, dueAmount
        } = req.body;

        const prisma = getPrisma();

        const result = await prisma.$transaction(async (tx) => {
            const transaction = await tx.transaction.create({
                data: {
                    type,
                    customerId: customer_id,
                    totalWeight: totalWeight ? parseFloat(totalWeight.toString()) : 0,
                    subtotal: subtotal ? parseFloat(subtotal.toString()) : 0,
                    totalDiscount: totalDiscount ? parseFloat(totalDiscount.toString()) : 0,
                    transportSource: transportSource || null,
                    transportDestination: transportDestination || null,
                    transportCost: transportCost ? parseFloat(transportCost.toString()) : 0,
                    labourCost: labourCost ? parseFloat(labourCost.toString()) : 0,
                    commissionPercentage: commissionPercentage ? parseFloat(commissionPercentage.toString()) : 0,
                    commissionAmount: commissionAmount ? parseFloat(commissionAmount.toString()) : 0,
                    otherCost: otherCost ? parseFloat(otherCost.toString()) : 0,
                    additions: additions ? parseFloat(additions.toString()) : 0,
                    finalCost: finalCost ? parseFloat(finalCost.toString()) : 0,
                    amountPaid: amountPaid ? parseFloat(amountPaid.toString()) : 0,
                    dueAmount: type === 'SALE' ? (dueAmount ? parseFloat(dueAmount.toString()) : 0) : 0,
                    ...(type === 'SALE' && items.length > 0 ? {
                        items: {
                            create: items.map((item: any) => ({
                                productId: item.product_id,
                                quantity: parseFloat(item.quantity.toString()),
                                weight: item.weight ? parseFloat(item.weight.toString()) : 0,
                                rate: parseFloat(item.rate.toString()),
                                discount: item.discount ? parseFloat(item.discount.toString()) : 0
                            }))
                        }
                    } : {})
                }
            });

            if (type === 'SALE') {
                if (dueAmount && dueAmount > 0) {
                    await tx.customer.update({
                        where: { id: customer_id },
                        data: { balance: { increment: parseFloat(dueAmount.toString()) } }
                    });
                }
            } else if (type === 'SETTLEMENT') {
                if (amountPaid && amountPaid > 0) {
                    await tx.customer.update({
                        where: { id: customer_id },
                        data: { balance: { decrement: parseFloat(amountPaid.toString()) } }
                    });
                }
            }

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
            _sum: { finalCost: true }
        });

        const totalPaidAggregate = await prisma.transaction.aggregate({
            _sum: { amountPaid: true }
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

        // Query for top 10 valuable customers (Highest total purchased amount)
        const topPurchasersRaw: any[] = await prisma.$queryRawUnsafe(`
            SELECT c.id, c.name, SUM(t.finalCost) as totalPurchased
            FROM Customer c
            JOIN "Transaction" t ON c.id = t.customerId
            GROUP BY c.id
            ORDER BY totalPurchased DESC
            LIMIT 10
        `);

        // Use raw query for strftime in SQLite
        const monthlyRevenue: any[] = await prisma.$queryRawUnsafe(`
            SELECT strftime('%Y-%m', date) as name, SUM(finalCost) as revenue
            FROM "Transaction"
            GROUP BY name
            ORDER BY name DESC
            LIMIT 12
        `);

        res.json({
            totalSales: totalSalesAggregate._sum.finalCost || 0,
            totalPaid: totalPaidAggregate._sum.amountPaid || 0,
            totalDebt: totalDebtAggregate._sum.balance || 0,
            topDebtors: topDebtors.map(d => ({
                id: d.id,
                name: d.name,
                total_debt: d.balance
            })),
            topPurchasers: topPurchasersRaw,
            monthlyRevenue: monthlyRevenue.reverse()
        });
    } catch (error: any) {
        console.error('getDashboardSummary error:', error);
        res.status(500).json({ error: 'Failed to get dashboard summary' });
    }
}
