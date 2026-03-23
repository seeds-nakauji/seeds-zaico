import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function LoginPage({ onAuth }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(true);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function submit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await axios.get('/sanctum/csrf-cookie');
            await axios.post('/login', { email, password, remember });
            await onAuth();
        } catch (err) {
            const msg =
                err.response?.data?.message ||
                err.response?.data?.errors?.email?.[0] ||
                'ログインに失敗しました。';
            setError(msg);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
            <div className="w-full max-w-sm rounded-xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
                <h1 className="text-center text-xl font-semibold text-white">ログイン</h1>
                <form className="mt-6 space-y-4" onSubmit={submit}>
                    {error && (
                        <p className="rounded-md bg-red-950/80 px-3 py-2 text-sm text-red-200">{error}</p>
                    )}
                    <div>
                        <label className="block text-xs font-medium text-slate-400">メール</label>
                        <input
                            type="email"
                            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-400">パスワード</label>
                        <input
                            type="password"
                            className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                        />
                    </div>
                    <label className="flex items-center gap-2 text-sm text-slate-400">
                        <input
                            type="checkbox"
                            checked={remember}
                            onChange={(e) => setRemember(e.target.checked)}
                        />
                        ログイン状態を保持
                    </label>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-md bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                    >
                        {loading ? '処理中…' : 'ログイン'}
                    </button>
                </form>
                <p className="mt-4 text-center text-sm text-slate-500">
                    <Link to="/register" className="text-indigo-400 hover:underline">
                        アカウント登録
                    </Link>
                </p>
            </div>
        </div>
    );
}
