import { useState, useCallback, useEffect, lazy, Suspense } from 'react';
import { AppProvider, useApp } from './store/AppContext';
import Navbar from './components/Navbar';
import './App.css';

const HomePage = lazy(() => import('./pages/HomePage'));
const UploadPage = lazy(() => import('./pages/UploadPage'));
const ChaptersPage = lazy(() => import('./pages/ChaptersPage'));
const LearnPage = lazy(() => import('./pages/LearnPage'));
const QuizPage = lazy(() => import('./pages/QuizPage'));
const ProgressPage = lazy(() => import('./pages/ProgressPage'));
const BadgesPage = lazy(() => import('./pages/BadgesPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'));
const ExamPage = lazy(() => import('./pages/ExamPage'));
const DailyReviewPage = lazy(() => import('./pages/DailyReviewPage'));
const SuperAdminDashboard = lazy(() => import('./pages/SuperAdminDashboard'));
const SchoolAdminDashboard = lazy(() => import('./pages/SchoolAdminDashboard'));
const MasteryPath = lazy(() => import('./pages/MasteryPath'));

function AppShell({ theme, toggleTheme }) {
  const { userState, isAuthenticated } = useApp();
  const [page, setPage] = useState('home');
  const [pageProps, setPageProps] = useState({});

  // Reset to home smoothly on login changes
  useEffect(() => {
    if (isAuthenticated) {
      if (userState?.role === 'superadmin') setPage('super_admin');
      else if (userState?.role === 'schooladmin') setPage('school_admin');
      else setPage('home');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [isAuthenticated, userState?.role]);

  const navigate = useCallback((target, props = {}) => {
    setPage(target);
    setPageProps(props);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const renderPage = () => {
    // ── STRICT ROLE-BASED ROUTING PROTECTIONS ──
    const role = userState?.role || 'student';

    switch (page) {
      // ── GLOBAL DASHBOARDS ──
      case 'super_admin':  return role === 'superadmin' ? <SuperAdminDashboard /> : <HomePage onNavigate={navigate} />;
      case 'school_admin': return role === 'schooladmin' ? <SchoolAdminDashboard /> : <HomePage onNavigate={navigate} />;
      
      // ── SHARED PLATFORM ──
      case 'home':         return <HomePage onNavigate={navigate} />;
      case 'chapters':     return <ChaptersPage onNavigate={navigate} />;
      case 'learn':        return <LearnPage {...pageProps} onNavigate={navigate} />;
      case 'quiz':         return <QuizPage {...pageProps} onNavigate={navigate} />;
      case 'exam':         return <ExamPage {...pageProps} onNavigate={navigate} />;
      case 'daily':        return <DailyReviewPage />;
      
      // ── RESTRICTED UPLOAD/STAFF TOOLS ──
      case 'upload':       return (role === 'teacher' || role === 'schooladmin') ? <UploadPage onNavigate={navigate} /> : <HomePage onNavigate={navigate} />;
      case 'teacher':      return role === 'teacher' ? <TeacherDashboard /> : <HomePage onNavigate={navigate} />;
      
      // ── STUDENT EXCLUSIVE ──
      case 'progress':     return role === 'student' ? <ProgressPage /> : <HomePage onNavigate={navigate} />;
      case 'badges':       return role === 'student' ? <BadgesPage /> : <HomePage onNavigate={navigate} />;
      case 'mastery':      return role === 'student' ? <MasteryPath onNavigate={navigate} /> : <HomePage onNavigate={navigate} />;
      
      default:
        if (role === 'superadmin') return <SuperAdminDashboard />;
        if (role === 'schooladmin') return <SchoolAdminDashboard />;
        return <HomePage onNavigate={navigate} />;
    }
  };

  if (!isAuthenticated) return <AuthPage theme={theme} toggleTheme={toggleTheme} />;

  return (
    <div className="app-shell">
      <Navbar current={page} onNavigate={navigate} theme={theme} toggleTheme={toggleTheme} />
      <main className="app-main">
        <div className="app-content" key={page}>
          <Suspense fallback={
            <div className="page-loader">
              <div className="spinning-emoji">✨</div>
              <p>Loading...</p>
            </div>
          }>
            {renderPage()}
          </Suspense>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  return (
    <AppProvider>
      <AppShell theme={theme} toggleTheme={toggleTheme} />
    </AppProvider>
  );
}
