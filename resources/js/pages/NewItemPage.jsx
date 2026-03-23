import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useState } from 'react';

export default function NewItemPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '',
        model_number: '',
        serial_number: '',
        category_id: '',
        location_id: '',
        status: 'in_stock',
        notes: '',
        acquired_at: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            const { data } = await axios.get('/api/v1/categories');
            return data.data;
        },
    });

    const { data: locations } = useQuery({
        queryKey: ['locations'],
        queryFn: async () => {
            const { data } = await axios.get('/api/v1/locations');
            return data.data;
        },
    });

    async function submit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const payload = { ...form };
            if (!payload.category_id) delete payload.category_id;
            else payload.category_id = Number(payload.category_id);
            if (!payload.location_id) delete payload.location_id;
            else payload.location_id = Number(payload.location_id);
            if (!payload.serial_number) payload.serial_number = null;
            if (!payload.acquired_at) delete payload.acquired_at;

            const res = await axios.post('/api/v1/items', payload);
            navigate(`/items/${res.data.data.id}`);
        } catch (err) {
            const msg =
                err.response?.data?.message ||
                JSON.stringify(err.response?.data?.errors || {}) ||
                '保存に失敗しました。';
            setError(msg);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-xl">
            <h1 className="text-2xl font-semibold text-white">物品の新規登録</h1>
            <form className="mt-6 space-y-4" onSubmit={submit}>
                {error && (
                    <p className="rounded-md bg-red-950/80 px-3 py-2 text-sm text-red-200">{error}</p>
                )}
                <div>
                    <label className="text-xs text-slate-400">名称 *</label>
                    <input
                        required
                        className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="text-xs text-slate-400">型番</label>
                        <input
                            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                            value={form.model_number}
                            onChange={(e) => setForm({ ...form, model_number: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="text-xs text-slate-400">シリアル</label>
                        <input
                            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                            value={form.serial_number}
                            onChange={(e) => setForm({ ...form, serial_number: e.target.value })}
                        />
                    </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="text-xs text-slate-400">カテゴリ</label>
                        <select
                            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                            value={form.category_id}
                            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                        >
                            <option value="">（未選択）</option>
                            {(categories || []).map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-slate-400">保管場所</label>
                        <select
                            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                            value={form.location_id}
                            onChange={(e) => setForm({ ...form, location_id: e.target.value })}
                        >
                            <option value="">（未選択）</option>
                            {(locations || []).map((l) => (
                                <option key={l.id} value={l.id}>
                                    {l.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="text-xs text-slate-400">ステータス</label>
                        <select
                            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                            value={form.status}
                            onChange={(e) => setForm({ ...form, status: e.target.value })}
                        >
                            <option value="in_stock">在庫</option>
                            <option value="maintenance">修理</option>
                            <option value="retired">退役</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs text-slate-400">取得日</label>
                        <input
                            type="date"
                            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                            value={form.acquired_at}
                            onChange={(e) => setForm({ ...form, acquired_at: e.target.value })}
                        />
                    </div>
                </div>
                <div>
                    <label className="text-xs text-slate-400">備考</label>
                    <textarea
                        rows={3}
                        className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                </div>
                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                    >
                        {loading ? '保存中…' : '保存'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="rounded-md border border-slate-600 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                    >
                        キャンセル
                    </button>
                </div>
            </form>
        </div>
    );
}
