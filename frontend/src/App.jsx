import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import UsersPage from './pages/UsersPage';
import ParkingAreaPage from './pages/ParkingAreaPage';
import ParkingSlotPage from './pages/ParkingSlotPage';
import ReservationPage from './pages/ReservationPage';
import ParkingHistoryPage from './pages/ParkingHistoryPage';
import ReportsPage from './pages/ReportsPage';
import Layout from './layouts/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import './styles.css';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/users" element={<UsersPage />} />
                  <Route path="/parking-areas" element={<ParkingAreaPage />} />
                  <Route path="/parking-slots" element={<ParkingSlotPage />} />
                  <Route path="/reservations" element={<ReservationPage />} />
                  <Route path="/parking-history" element={<ParkingHistoryPage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
