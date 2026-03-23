import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

export default function DashboardPage() {
    const { data, isLoading } = useQuery({
        queryKey: ['dashboard', 'summary'],
        queryFn: async () => {
            const { data: res } = await axios.get('/api/v1/dashboard/summary');
            return res.data;
        },
    });

    if (isLoading) {
        return <p className="text-slate-400">読み込み中…</p>;
    }

    const s = data || {};

    const cards = [
        { label: '登録台数', value: s.items_total ?? 0 },
        { label: '在庫', value: s.items_in_stock ?? 0 },
        { label: '貸出中', value: s.items_loaned ?? 0 },
        { label: '修理・メンテ', value: s.items_maintenance ?? 0 },
        { label: '退役', value: s.items_retired ?? 0 },
        { label: '廃棄', value: s.items_disposed ?? 0 },
        { label: '期限超過（貸出）', value: s.overdue_assignments ?? 0, warn: true },
    ];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-white">ダッシュボード</h1>
            <p className="mt-1 text-sm text-slate-400">在庫・利用状況の概要</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {cards.map((c) => (
                    <div
                        key={c.label}
                        className={`rounded-xl border p-5 ${
                            c.warn ? 'border-amber-900/80 bg-amber-950/30' : 'border-slate-800 bg-slate-900/50'
                        }`}
                    >
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{c.label}</p>
                        <p className="mt-2 text-3xl font-semibold tabular-nums text-white">{c.value}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
