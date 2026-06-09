import { Routes, Route } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import Dashboard from './pages/Dashboard';
import CallSheetList from './pages/CallSheetList';
import CallSheetDetail from './pages/CallSheetDetail';
import SceneList from './pages/SceneList';
import ShootLogPage from './pages/ShootLogPage';
import FootageReview from './pages/FootageReview';
import ExpensePage from './pages/ExpensePage';
import NotificationPage from './pages/NotificationPage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/call-sheets" element={<CallSheetList />} />
        <Route path="/call-sheets/:id" element={<CallSheetDetail />} />
        <Route path="/scenes" element={<SceneList />} />
        <Route path="/shoot-logs" element={<ShootLogPage />} />
        <Route path="/footage" element={<FootageReview />} />
        <Route path="/expenses" element={<ExpensePage />} />
        <Route path="/notifications" element={<NotificationPage />} />
      </Route>
    </Routes>
  );
}
