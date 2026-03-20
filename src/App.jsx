import { useState, useCallback } from 'react';
import { AppProvider, useApp } from './store/AppContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import UploadPage from './pages/UploadPage';
import ChaptersPage from './pages/ChaptersPage';
import LearnPage from './pages/LearnPage';
import QuizPage from './pages/QuizPage';
import ProgressPage from './pages/ProgressPage';
import BadgesPage from './pages/BadgesPage';
import AuthPage from './pages/AuthPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import './App.css';

function AppShell() {
  const [page, setPage] = useState('home');
  const [pageProps, setPageProps] = useState({});
  const { userState, isAuthenticated } = useApp();

  const navigate = useCallback((target, props = {}) => {
    setPage(target);
    setPageProps(props);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const renderPage = () => {
    switch (page) {
      case 'home':     return <HomePage onNavigate={navigate} />;
      case 'upload':   return <UploadPage onNavigate={navigate} />;
      case 'chapters': return <ChaptersPage onNavigate={navigate} />;
      case 'learn':    return <LearnPage {...pageProps} onNavigate={navigate} />;
      case 'quiz':     return <QuizPage {...pageProps} onNavigate={navigate} />;
      case 'progress': return <ProgressPage />;
      case 'badges':   return <BadgesPage />;
      case 'admin':    return <AdminDashboardPage />;
      default:         return <HomePage onNavigate={navigate} />;
    }
  };

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <div className="app-shell">
      <Navbar current={page} onNavigate={navigate} />
      <main className="app-main">
        <div className="app-content" key={page}>
          {renderPage()}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
