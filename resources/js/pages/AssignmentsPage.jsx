import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function AssignmentsPage() {
    const { data, isLoading } = useQuery({
        queryKey: ['assignments'],
        queryFn: async () => {
            const { data: res } = await axios.get('/api/v1/assignments');
            return res;
        },
    });

    const rows = data?.data ?? [];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-white">利用状況（貸出）</h1>
            <p className="mt-1 text-sm text-slate-400">割当・返却の一覧</p>
            {isLoading ? (
                <p className="mt-8 text-slate-400">読み込み中…</p>
            ) : (
                <div className="mt-6 overflow-x-auto rounded-lg border border-slate-800">
                    <table className="min-w-full divide-y divide-slate-800 text-sm">
                        <thead className="bg-slate-900/80">
                            <tr>
                                <th className="px-4 py-3 text-left text-slate-400">物品</th>
                                <th className="px-4 py-3 text-left text-slate-400">利用者</th>
                                <th className="px-4 py-3 text-left text-slate-400">期限</th>
                                <th className="px-4 py-3 text-left text-slate-400">状態</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {rows.map((a) => (
                                <tr key={a.id} className="hover:bg-slate-900/40">
                                    <td className="px-4 py-3">
                                        {a.item ? (
                                            <Link
                                                to={`/items/${a.item.id}`}
                                                className="text-indigo-400 hover:underline"
                                            >
                                                {a.item.name}
                                            </Link>
                                        ) : (
                                            '—'
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-slate-300">
                                        {a.assignee_name || a.user?.name || '—'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-400">{a.due_at || '—'}</td>
                                    <td className="px-4 py-3 text-slate-400">{a.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
