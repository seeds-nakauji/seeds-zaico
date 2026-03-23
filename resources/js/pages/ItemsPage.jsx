import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useState } from 'react';

const statusLabel = {
    in_stock: '在庫',
    loaned: '貸出中',
    maintenance: '修理',
    retired: '退役',
    disposed: '廃棄',
};

export default function ItemsPage() {
    const [q, setQ] = useState('');
    const [status, setStatus] = useState('');

    const { data, isLoading, refetch } = useQuery({
        queryKey: ['items', { q, status }],
        queryFn: async () => {
            const params = {};
            if (q) params.q = q;
            if (status) params.status = status;
            const { data: res } = await axios.get('/api/v1/items', { params });
            return res;
        },
    });

    async function exportCsv() {
        const response = await axios.get('/api/v1/items/export', { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const a = document.createElement('a');
        a.href = url;
        a.download = `items-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    }

    async function importCsv(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        const body = new FormData();
        body.append('file', file);
        try {
            await axios.post('/api/v1/items/import', body);
            await refetch();
            alert('インポートが完了しました。');
        } catch (err) {
            alert(err.response?.data?.message || 'インポートに失敗しました。');
        } finally {
            e.target.value = '';
        }
    }

    const items = data?.data ?? [];
    const meta = data?.meta;

    return (
        <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-white">物品一覧</h1>
                    <p className="text-sm text-slate-400">PC・周辺機器（1台＝1レコード）</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <label className="cursor-pointer rounded-md border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800">
                        CSVインポート
                        <input type="file" accept=".csv,.txt" className="hidden" onChange={importCsv} />
                    </label>
                    <button
                        type="button"
                        onClick={exportCsv}
                        className="rounded-md border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
                    >
                        CSVエクスポート
                    </button>
                    <Link
                        to="/items/new"
                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
                    >
                        新規登録
                    </Link>
                </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
                <input
                    type="search"
                    placeholder="名前・型番・シリアルで検索"
                    className="min-w-[200px] flex-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                />
                <select
                    className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <option value="">すべてのステータス</option>
                    {Object.entries(statusLabel).map(([k, v]) => (
                        <option key={k} value={k}>
                            {v}
                        </option>
                    ))}
                </select>
                <button
                    type="button"
                    onClick={() => refetch()}
                    className="rounded-md border border-slate-600 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                    再読込
                </button>
            </div>

            {isLoading ? (
                <p className="mt-8 text-slate-400">読み込み中…</p>
            ) : (
                <div className="mt-6 overflow-x-auto rounded-lg border border-slate-800">
                    <table className="min-w-full divide-y divide-slate-800 text-sm">
                        <thead className="bg-slate-900/80">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium text-slate-400">名前</th>
                                <th className="px-4 py-3 text-left font-medium text-slate-400">型番</th>
                                <th className="px-4 py-3 text-left font-medium text-slate-400">シリアル</th>
                                <th className="px-4 py-3 text-left font-medium text-slate-400">ステータス</th>
                                <th className="px-4 py-3 text-left font-medium text-slate-400">保管場所</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {items.map((row) => (
                                <tr key={row.id} className="hover:bg-slate-900/40">
                                    <td className="px-4 py-3">
                                        <Link to={`/items/${row.id}`} className="text-indigo-400 hover:underline">
                                            {row.name}
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3 text-slate-300">{row.model_number || '—'}</td>
                                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{row.serial_number || '—'}</td>
                                    <td className="px-4 py-3 text-slate-300">
                                        {statusLabel[row.status] || row.status}
                                    </td>
                                    <td className="px-4 py-3 text-slate-400">{row.location?.name || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {meta && (
                <p className="mt-4 text-xs text-slate-500">
                    Page {meta.current_page} / {meta.last_page}（全 {meta.total} 件）
                </p>
            )}
        </div>
    );
}
