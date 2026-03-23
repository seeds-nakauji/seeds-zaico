import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { useState } from 'react';

const movementTypes = [
    { value: 'stock_in', label: '入庫' },
    { value: 'stock_out', label: '出庫' },
    { value: 'dispose', label: '廃棄' },
    { value: 'adjust', label: '調整' },
];

export default function ItemDetailPage() {
    const { id } = useParams();
    const qc = useQueryClient();
    const [movement, setMovement] = useState({ type: 'adjust', reason: '' });
    const [assign, setAssign] = useState({ assignee_name: '', user_id: '', due_at: '' });

    const { data: item, isLoading } = useQuery({
        queryKey: ['item', id],
        queryFn: async () => {
            const { data } = await axios.get(`/api/v1/items/${id}`);
            return data.data;
        },
    });

    const moveMut = useMutation({
        mutationFn: () =>
            axios.post(`/api/v1/items/${id}/movements`, {
                type: movement.type,
                reason: movement.reason || null,
            }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['item', id] });
            qc.invalidateQueries({ queryKey: ['movements'] });
        },
    });

    const assignMut = useMutation({
        mutationFn: () => {
            const payload = {
                item_id: Number(id),
                assignee_name: assign.assignee_name || null,
                user_id: assign.user_id ? Number(assign.user_id) : null,
                due_at: assign.due_at || null,
            };
            return axios.post('/api/v1/assignments', payload);
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['item', id] });
            qc.invalidateQueries({ queryKey: ['assignments'] });
        },
    });

    const returnMut = useMutation({
        mutationFn: () =>
            axios.patch(`/api/v1/assignments/${item.active_assignment.id}`, { return: true }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ['item', id] });
            qc.invalidateQueries({ queryKey: ['assignments'] });
        },
    });

    if (isLoading || !item) {
        return <p className="text-slate-400">読み込み中…</p>;
    }

    const movements = item.stock_movements || [];

    return (
        <div>
            <Link to="/items" className="text-sm text-indigo-400 hover:underline">
                ← 一覧へ
            </Link>
            <h1 className="mt-4 text-2xl font-semibold text-white">{item.name}</h1>
            <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                    <dt className="text-slate-500">型番</dt>
                    <dd className="text-slate-200">{item.model_number || '—'}</dd>
                </div>
                <div>
                    <dt className="text-slate-500">シリアル</dt>
                    <dd className="font-mono text-slate-200">{item.serial_number || '—'}</dd>
                </div>
                <div>
                    <dt className="text-slate-500">ステータス</dt>
                    <dd className="text-slate-200">{item.status}</dd>
                </div>
                <div>
                    <dt className="text-slate-500">保管場所</dt>
                    <dd className="text-slate-200">{item.location?.name || '—'}</dd>
                </div>
            </dl>

            <section className="mt-10 border-t border-slate-800 pt-8">
                <h2 className="text-lg font-medium text-white">貸出 / 利用</h2>
                {item.active_assignment ? (
                    <div className="mt-3 rounded-lg border border-slate-800 bg-slate-900/50 p-4 text-sm">
                        <p className="text-slate-300">
                            利用者:{' '}
                            {item.active_assignment.assignee_name ||
                                item.active_assignment.user?.name ||
                                '—'}
                        </p>
                        <p className="mt-1 text-slate-500">
                            期限: {item.active_assignment.due_at || '未設定'}
                        </p>
                        <button
                            type="button"
                            onClick={() => returnMut.mutate()}
                            disabled={returnMut.isPending}
                            className="mt-3 rounded-md bg-emerald-700 px-3 py-1.5 text-xs text-white hover:bg-emerald-600 disabled:opacity-50"
                        >
                            返却する
                        </button>
                    </div>
                ) : (
                    (item.status === 'in_stock' || item.status === 'maintenance') && (
                        <div className="mt-4 max-w-md space-y-3">
                            <input
                                placeholder="利用者名（社外の場合）"
                                className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                                value={assign.assignee_name}
                                onChange={(e) => setAssign({ ...assign, assignee_name: e.target.value })}
                            />
                            <input
                                type="date"
                                className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                                value={assign.due_at}
                                onChange={(e) => setAssign({ ...assign, due_at: e.target.value })}
                            />
                            <button
                                type="button"
                                onClick={() => assignMut.mutate()}
                                disabled={assignMut.isPending || (!assign.assignee_name && !assign.user_id)}
                                className="rounded-md bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-500 disabled:opacity-50"
                            >
                                貸出を登録
                            </button>
                        </div>
                    )
                )}
            </section>

            <section className="mt-10 border-t border-slate-800 pt-8">
                <h2 className="text-lg font-medium text-white">入出庫イベント</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                    <select
                        className="rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        value={movement.type}
                        onChange={(e) => setMovement({ ...movement, type: e.target.value })}
                    >
                        {movementTypes.map((t) => (
                            <option key={t.value} value={t.value}>
                                {t.label}
                            </option>
                        ))}
                    </select>
                    <input
                        placeholder="理由"
                        className="min-w-[200px] flex-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        value={movement.reason}
                        onChange={(e) => setMovement({ ...movement, reason: e.target.value })}
                    />
                    <button
                        type="button"
                        onClick={() => moveMut.mutate()}
                        disabled={moveMut.isPending}
                        className="rounded-md border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:opacity-50"
                    >
                        記録
                    </button>
                </div>

                <ul className="mt-6 space-y-2 text-sm">
                    {movements.map((m) => (
                        <li key={m.id} className="rounded-md border border-slate-800 px-3 py-2 text-slate-300">
                            <span className="font-mono text-xs text-slate-500">{m.created_at}</span>{' '}
                            <span className="text-indigo-300">{m.type}</span>
                            {m.reason ? ` — ${m.reason}` : ''}
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}
