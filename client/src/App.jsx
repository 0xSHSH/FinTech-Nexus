import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Payments from './pages/Payments';
import Crypto from './pages/Crypto';
import Kyc from './pages/Kyc';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected app shell */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/crypto" element={<Crypto />} />
        <Route path="/kyc" element={<Kyc />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Legacy redirects from old route names */}
      <Route path="/crypto tracker" element={<Navigate to="/crypto" replace />} />
      <Route path="/flash loans" element={<Navigate to="/dashboard" replace />} />
      <Route path="/bank detail" element={<Navigate to="/kyc" replace />} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
