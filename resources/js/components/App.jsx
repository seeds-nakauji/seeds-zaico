import { Navigate, Route, Routes } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Layout from './Layout';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import ItemsPage from '../pages/ItemsPage';
import ItemDetailPage from '../pages/ItemDetailPage';
import NewItemPage from '../pages/NewItemPage';
import MovementsPage from '../pages/MovementsPage';
import AssignmentsPage from '../pages/AssignmentsPage';
import StocktakesPage from '../pages/StocktakesPage';

async function fetchUser() {
    const { data } = await axios.get('/api/v1/user');
    return data;
}

function App() {
    const { data: user, isLoading, isError, refetch } = useQuery({
        queryKey: ['auth', 'user'],
        queryFn: fetchUser,
        retry: false,
    });

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
                <p className="text-sm">読み込み中…</p>
            </div>
        );
    }

    if (isError || !user) {
        return (
            <Routes>
                <Route path="/login" element={<LoginPage onAuth={() => refetch()} />} />
                <Route path="/register" element={<RegisterPage onAuth={() => refetch()} />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        );
    }

    return (
        <Routes>
            <Route element={<Layout user={user} refetchUser={refetch} />}>
                <Route index element={<DashboardPage />} />
                <Route path="items" element={<ItemsPage />} />
                <Route path="items/new" element={<NewItemPage />} />
                <Route path="items/:id" element={<ItemDetailPage />} />
                <Route path="movements" element={<MovementsPage />} />
                <Route path="assignments" element={<AssignmentsPage />} />
                <Route path="stocktakes" element={<StocktakesPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
        </Routes>
    );
}

export default App;
