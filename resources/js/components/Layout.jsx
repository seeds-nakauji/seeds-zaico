import { NavLink, Outlet } from 'react-router-dom';
import axios from 'axios';

const linkClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium ${
        isActive ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800/80'
    }`;

export default function Layout({ user, refetchUser }) {
    async function logout() {
        await axios.post('/logout');
        await refetchUser();
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
            <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
                    <div className="flex items-center gap-6">
                        <span className="text-lg font-semibold tracking-tight">在庫・PC管理</span>
                        <nav className="flex flex-wrap gap-1">
                            <NavLink to="/" end className={linkClass}>
                                ダッシュボード
                            </NavLink>
                            <NavLink to="/items" className={linkClass}>
                                物品
                            </NavLink>
                            <NavLink to="/movements" className={linkClass}>
                                入出庫履歴
                            </NavLink>
                            <NavLink to="/assignments" className={linkClass}>
                                利用状況
                            </NavLink>
                            <NavLink to="/stocktakes" className={linkClass}>
                                棚卸
                            </NavLink>
                        </nav>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-400">
                        <span>{user?.name}</span>
                        <button
                            type="button"
                            onClick={logout}
                            className="rounded-md border border-slate-700 px-3 py-1.5 text-slate-200 hover:bg-slate-800"
                        >
                            ログアウト
                        </button>
                    </div>
                </div>
            </header>
            <main className="mx-auto max-w-6xl px-4 py-8">
                <Outlet />
            </main>
        </div>
    );
}
