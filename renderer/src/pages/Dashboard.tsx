import React, { useEffect, useState } from 'react';
import { IndianRupee, TrendingUp, Users } from 'lucide-react';

export function Dashboard() {
    const [data, setData] = useState({ totalSales: 0, totalDebt: 0, topDebtors: [] });

    useEffect(() => {
        // Mocking fetch to local API
        setData({
            totalSales: 1540000,
            totalDebt: 320000,
            topDebtors: [
                { id: '1', name: 'Ramesh Singh', balance: 50000 },
                { id: '2', name: 'XYZ Enterprises', balance: 45000 },
                { id: '3', name: 'Shubham Traders', balance: 30000 },
            ] as any
        });
    }, []);

    return (
        <div className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                        <TrendingUp size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Total Sales</p>
                        <h3 className="text-3xl font-black text-dark-200">₹{data.totalSales.toLocaleString()}</h3>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center">
                        <IndianRupee size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Market Debt</p>
                        <h3 className="text-3xl font-black text-dark-200">₹{data.totalDebt.toLocaleString()}</h3>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                        <Users size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Top Debtors</p>
                        <h3 className="text-3xl font-black text-dark-200">{data.topDebtors.length} Flagged</h3>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-xl font-bold text-dark-100 mb-6 flex items-center">
                    <span className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center mr-3">
                        <Users size={18} />
                    </span>
                    High Priority Collections
                </h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-sm font-bold text-slate-400 border-b-2 border-slate-100 uppercase tracking-wider">
                                <th className="pb-4 pl-4">Customer Name</th>
                                <th className="pb-4 text-right pr-4">Outstanding Balance</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.topDebtors.map((d: any) => (
                                <tr key={d.id} className="border-b last:border-0 border-slate-50 hover:bg-slate-50 transition-colors group">
                                    <td className="py-5 pl-4 font-semibold text-dark-100">{d.name}</td>
                                    <td className="py-5 pr-4 text-right font-black text-rose-600 group-hover:text-rose-700">₹{d.balance.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
