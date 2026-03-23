import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function MovementsPage() {
    const { data, isLoading } = useQuery({
        queryKey: ['movements'],
        queryFn: async () => {
            const { data: res } = await axios.get('/api/v1/movements');
            return res;
        },
    });

    const rows = data?.data ?? [];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-white">入出庫履歴</h1>
            <p className="mt-1 text-sm text-slate-400">全物品の移動・調整ログ</p>
            {isLoading ? (
                <p className="mt-8 text-slate-400">読み込み中…</p>
            ) : (
                <div className="mt-6 overflow-x-auto rounded-lg border border-slate-800">
                    <table className="min-w-full divide-y divide-slate-800 text-sm">
                        <thead className="bg-slate-900/80">
                            <tr>
                                <th className="px-4 py-3 text-left text-slate-400">日時</th>
                                <th className="px-4 py-3 text-left text-slate-400">種別</th>
                                <th className="px-4 py-3 text-left text-slate-400">物品</th>
                                <th className="px-4 py-3 text-left text-slate-400">実行者</th>
                                <th className="px-4 py-3 text-left text-slate-400">理由</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {rows.map((m) => (
                                <tr key={m.id} className="hover:bg-slate-900/40">
                                    <td className="px-4 py-3 text-xs text-slate-500">{m.created_at}</td>
                                    <td className="px-4 py-3 text-indigo-300">{m.type}</td>
                                    <td className="px-4 py-3">
                                        {m.item ? (
                                            <Link
                                                to={`/items/${m.item.id}`}
                                                className="text-indigo-400 hover:underline"
                                            >
                                                {m.item.name}
                                            </Link>
                                        ) : (
                                            '—'
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-slate-400">{m.user?.name || '—'}</td>
                                    <td className="px-4 py-3 text-slate-400">{m.reason || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
