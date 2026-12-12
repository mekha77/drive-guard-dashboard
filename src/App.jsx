import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import CheckEmail from './pages/CheckEmail';
import ResetPassword from './pages/ResetPassword';
import Overview from './pages/Overview';
import OverviewEmpty from './pages/OverviewEmpty';
import OverviewLoading from './pages/OverviewLoading';
import Drivers from './pages/Drivers';
import Alerts from './pages/Alerts';
import Reports from './pages/Reports';
import SettingsAlerts from './pages/SettingsAlerts';
import SettingsNotifications from './pages/SettingsNotifications';
import SettingsAppearance from './pages/SettingsAppearance';
import RequireAuth from './components/RequireAuth';
import TripDetail from './pages/TripDetail';
import DriverDetail from './pages/DriverDetail';

// Create each page file in src/pages/ first (guide, step 4).
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/check-email" element={<CheckEmail />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/overview" element={<RequireAuth><Overview /></RequireAuth>} />
        <Route path="/overview/empty" element={<OverviewEmpty />} />
        <Route path="/overview/loading" element={<OverviewLoading />} />
        <Route path="/drivers" element={<RequireAuth><Drivers /></RequireAuth>} />
        <Route path="/drivers/error" element={<Drivers forceError />} />
        <Route path="/drivers/:id" element={<RequireAuth><DriverDetail /></RequireAuth>} />
        <Route path="/trips/:id" element={<RequireAuth><TripDetail /></RequireAuth>} />
        <Route path="/alerts" element={<RequireAuth><Alerts /></RequireAuth>} />
        <Route path="/reports" element={<RequireAuth><Reports /></RequireAuth>} />
        <Route path="/settings" element={<Navigate to="/settings/alerts" replace />} />
        <Route path="/settings/alerts" element={<RequireAuth><SettingsAlerts /></RequireAuth>} />
        <Route path="/settings/notifications" element={<RequireAuth><SettingsNotifications /></RequireAuth>} />
        <Route path="/settings/appearance" element={<RequireAuth><SettingsAppearance /></RequireAuth>} />
      </Routes>
    </BrowserRouter>
  );
}
