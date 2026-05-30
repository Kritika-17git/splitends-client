import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import AuthPage    from './pages/AuthPage';
import HomePage    from './pages/HomePage';
import SplitsPage  from './pages/SplitsPage';
import PeoplePage  from './pages/PeoplePage';
import HistoryPage from './pages/HistoryPage';
import Layout      from './components/Layout';

function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/auth" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/" element={
            <Protected><Layout /></Protected>
          }>
            <Route index         element={<HomePage />} />
            <Route path="splits" element={<SplitsPage />} />
            <Route path="people" element={<PeoplePage />} />
            <Route path="history"element={<HistoryPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
