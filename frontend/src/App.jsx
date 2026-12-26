import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { ToastContainer } from './components/common/ToastContainer';
import { useExpenses } from './context/ExpenseContext';
import { ROLES } from './data/constants';
import { Dashboard } from './pages/Dashboard';
import { SubmitExpense } from './pages/SubmitExpense';
import { AllExpenses } from './pages/AllExpenses';
import { ApprovalQueue } from './pages/ApprovalQueue';
import { ReportsAnalytics } from './pages/ReportsAnalytics';
import { Departments } from './pages/Departments';
import { Settings } from './pages/Settings';
import { LoginSignup } from './pages/LoginSignup';
import { AdminUsers } from './pages/AdminUsers';
import { AdminTransactions } from './pages/AdminTransactions';

function ProtectedShell({ children }) {
  const { isAuthenticated } = useExpenses();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <AppShell>{children}</AppShell>;
}

function ManagerOnly({ children }) {
  const { role } = useExpenses();
  if (role !== ROLES.MANAGER) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function AdminOnly({ children }) {
  const { role } = useExpenses();
  if (role !== ROLES.ADMIN && role !== ROLES.SUPER_ADMIN) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  const { isAuthenticated } = useExpenses();

  return (
    <>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginSignup initialMode="login" />
          }
        />
        <Route
          path="/signup"
          element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginSignup initialMode="signup" />
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedShell>
              <Dashboard />
            </ProtectedShell>
          }
        />
        <Route
          path="/submit-expense"
          element={
            <ProtectedShell>
              <SubmitExpense />
            </ProtectedShell>
          }
        />
        <Route
          path="/my-expenses"
          element={
            <ProtectedShell>
              <AllExpenses />
            </ProtectedShell>
          }
        />
        <Route
          path="/all-expenses"
          element={
            <ProtectedShell>
              <ManagerOnly>
                <AllExpenses />
              </ManagerOnly>
            </ProtectedShell>
          }
        />
        <Route
          path="/approval-queue"
          element={
            <ProtectedShell>
              <ManagerOnly>
                <ApprovalQueue />
              </ManagerOnly>
            </ProtectedShell>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedShell>
              <ReportsAnalytics />
            </ProtectedShell>
          }
        />
        <Route
          path="/departments"
          element={
            <ProtectedShell>
              <ManagerOnly>
                <Departments />
              </ManagerOnly>
            </ProtectedShell>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedShell>
              <Settings />
            </ProtectedShell>
          }
        />
        <Route
          path="/admin"
          element={<Navigate to="/dashboard" replace />}
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedShell>
              <AdminOnly>
                <AdminUsers />
              </AdminOnly>
            </ProtectedShell>
          }
        />
        <Route
          path="/admin/transactions"
          element={
            <ProtectedShell>
              <AdminOnly>
                <AdminTransactions />
              </AdminOnly>
            </ProtectedShell>
          }
        />

        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
        />
      </Routes>
      {!isAuthenticated && <ToastContainer />}
    </>
  );
}
