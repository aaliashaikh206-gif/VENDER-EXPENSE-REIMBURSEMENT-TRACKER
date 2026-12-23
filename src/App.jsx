import { AppShell } from './components/layout/AppShell';
import { useExpenses } from './context/ExpenseContext';
import { Dashboard } from './pages/Dashboard';
import { SubmitExpense } from './pages/SubmitExpense';
import { AllExpenses } from './pages/AllExpenses';
import { ApprovalQueue } from './pages/ApprovalQueue';
import { ReportsAnalytics } from './pages/ReportsAnalytics';
import { Departments } from './pages/Departments';
import { Settings } from './pages/Settings';

const PAGE_COMPONENTS = {
  dashboard: Dashboard,
  submit: SubmitExpense,
  expenses: AllExpenses,
  approvals: ApprovalQueue,
  reports: ReportsAnalytics,
  departments: Departments,
  settings: Settings,
};

export default function App() {
  const { activePage } = useExpenses();
  const ActiveView = PAGE_COMPONENTS[activePage] || Dashboard;

  return (
    <AppShell>
      <ActiveView />
    </AppShell>
  );
}
