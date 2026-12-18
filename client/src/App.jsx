import { Loader2 } from 'lucide-react';
import LoginView from './components/LoginView.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Dashboard from './pages/Dashboard.jsx';

function AppContent() {
  const { initializing, isAuthenticated, authEnabled } = useAuth();

  if (initializing) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 text-slate-600">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <p className="mt-3 text-sm font-medium">Loading Mini CRM...</p>
      </div>
    );
  }

  if (authEnabled && !isAuthenticated) {
    return <LoginView />;
  }

  return <Dashboard />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
