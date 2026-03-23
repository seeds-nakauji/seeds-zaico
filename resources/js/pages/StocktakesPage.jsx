import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useState } from 'react';

export default function StocktakesPage() {
    const qc = useQueryClient();
    const [name, setName] = useState('');
    const [selectedId, setSelectedId] = useState(null);
    const [itemIds, setItemIds] = useState('');
    const [lineCounts, setLineCounts] = useState({});

    const { data: list, isLoading } = useQuery({
        queryKey: ['stocktakes'],
        queryFn: async () => {
            const { data } = await axios.get('/api/v1/stocktakes');
            return data;
        },
    });

    const { data: detail } = useQuery({
        queryKey: ['stocktake', selectedId],
        enabled: !!selectedId,
        queryFn: async () => {
            const { data } = await axios.get(`/api/v1/stocktakes/${selectedId}`);
            return data.data;
        },
    });

    const createMut = useMutation({
        mutationFn: () => axios.post('/api/v1/stocktakes', { name }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['stocktakes'] });
            setName('');
        },
    });

    const addLinesMut = useMutation({
        mutationFn: () =>
            axios.post(`/api/v1/stocktakes/${selectedId}/lines`, {
                item_ids: itemIds
                    .split(/[\s,]+/)
                    .map((s) => parseInt(s, 10))
                    .filter((n) => !Number.isNaN(n)),
            }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['stocktake', selectedId] });
            setItemIds('');
        },
    });

    const closeMut = useMutation({
        mutationFn: () => {
            const lines = detail?.lines || [];
            const updates = lines.map((line) => {
                const counted =
                    lineCounts[line.id] !== undefined && lineCounts[line.id] !== ''
                        ? Number(lineCounts[line.id])
                        : line.counted_quantity;
                return axios.patch(`/api/v1/stocktakes/${selectedId}/lines/${line.id}`, {
                    counted_quantity: counted ?? 0,
                });
            });
            return Promise.all(updates).then(() =>
                axios.post(`/api/v1/stocktakes/${selectedId}/close`)
            );
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['stocktakes'] });
            qc.invalidateQueries({ queryKey: ['stocktake', selectedId] });
        },
    });

    const rows = list?.data ?? [];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-white">棚卸</h1>
            <p className="mt-1 text-sm text-slate-400">セッションを作成し、実査数量を入力して締めます</p>

            <div className="mt-8 flex flex-wrap gap-3">
                <input
                    placeholder="棚卸名"
                    className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <button
                    type="button"
                    onClick={() => createMut.mutate()}
                    disabled={!name || createMut.isPending}
                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                    作成
                </button>
            </div>

            {isLoading ? (
                <p className="mt-6 text-slate-400">読み込み中…</p>
            ) : (
                <ul className="mt-6 space-y-2">
                    {rows.map((s) => (
                        <li key={s.id}>
                            <button
                                type="button"
                                onClick={() => setSelectedId(s.id)}
                                className={`w-full rounded-md border px-4 py-3 text-left text-sm ${
                                    selectedId === s.id
                                        ? 'border-indigo-500 bg-indigo-950/40 text-white'
                                        : 'border-slate-800 bg-slate-900/40 text-slate-300 hover:border-slate-600'
                                }`}
                            >
                                {s.name}{' '}
                                <span className="text-slate-500">({s.status})</span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {detail && detail.status === 'open' && (
                <div className="mt-10 border-t border-slate-800 pt-8">
                    <h2 className="text-lg font-medium text-white">明細の追加</h2>
                    <p className="mt-1 text-xs text-slate-500">物品IDをカンマまたはスペース区切り</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <input
                            className="min-w-[240px] flex-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                            value={itemIds}
                            onChange={(e) => setItemIds(e.target.value)}
                            placeholder="例: 1 2 3"
                        />
                        <button
                            type="button"
                            onClick={() => addLinesMut.mutate()}
                            disabled={addLinesMut.isPending}
                            className="rounded-md border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
                        >
                            行を追加
                        </button>
                    </div>

                    <h3 className="mt-8 text-sm font-medium text-slate-300">実査数量</h3>
                    <div className="mt-3 space-y-2">
                        {(detail.lines || []).map((line) => (
                            <div
                                key={line.id}
                                className="flex flex-wrap items-center gap-3 rounded-md border border-slate-800 px-3 py-2 text-sm"
                            >
                                <span className="text-slate-400">物品 #{line.item_id}</span>
                                <span className="text-slate-500">期待: {line.expected_quantity}</span>
                                <input
                                    type="number"
                                    min={0}
                                    className="w-24 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-white"
                                    placeholder="実査"
                                    value={lineCounts[line.id] ?? line.counted_quantity ?? ''}
                                    onChange={(e) =>
                                        setLineCounts({ ...lineCounts, [line.id]: e.target.value })
                                    }
                                />
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => closeMut.mutate()}
                        disabled={closeMut.isPending || !(detail.lines || []).length}
                        className="mt-6 rounded-md bg-emerald-700 px-4 py-2 text-sm text-white hover:bg-emerald-600 disabled:opacity-50"
                    >
                        棚卸を締める
                    </button>
                </div>
            )}
        </div>
    );
}
