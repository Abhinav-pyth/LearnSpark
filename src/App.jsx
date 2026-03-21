import { useState, useCallback, useEffect } from 'react';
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
import TeacherDashboard from './pages/TeacherDashboard';
import ExamPage from './pages/ExamPage';
import DailyReviewPage from './pages/DailyReviewPage';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import SchoolAdminDashboard from './pages/SchoolAdminDashboard';
import MasteryPath from './pages/MasteryPath';
import './App.css';

function AppShell() {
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

    // SUPER ADMIN EXCLUSIVE
    if (role === 'superadmin') {
      if (page === 'super_admin') return <SuperAdminDashboard />;
      return <SuperAdminDashboard />; // SuperAdmin ONLY uses their dashboard right now.
    }

    // SCHOOL ADMIN EXCLUSIVE
    if (role === 'schooladmin') {
      if (page === 'school_admin') return <SchoolAdminDashboard />;
      if (page === 'home') return <HomePage onNavigate={navigate} />;
      return <SchoolAdminDashboard />;
    }

    // TEACHER & STUDENT ROUTES
    switch (page) {
      case 'home':     return <HomePage onNavigate={navigate} />;
      // Upload is only for Teacher
      case 'upload':   return role === 'teacher' ? <UploadPage onNavigate={navigate} /> : <HomePage onNavigate={navigate} />;
      case 'chapters': return <ChaptersPage onNavigate={navigate} />;
      case 'learn':    return <LearnPage {...pageProps} onNavigate={navigate} />;
      case 'quiz':     return <QuizPage {...pageProps} onNavigate={navigate} />;
      case 'exam':     return <ExamPage {...pageProps} onNavigate={navigate} />;
      case 'daily':    return <DailyReviewPage />;
      // Progress & Badges are only for Students
      case 'progress': return role === 'student' ? <ProgressPage /> : <HomePage onNavigate={navigate} />;
      case 'badges':   return role === 'student' ? <BadgesPage /> : <HomePage onNavigate={navigate} />;
      case 'mastery':  return role === 'student' ? <MasteryPath onNavigate={navigate} /> : <HomePage onNavigate={navigate} />;
      // Teacher Dashboard is only for Teachers
      case 'teacher':  return role === 'teacher' ? <TeacherDashboard /> : <HomePage onNavigate={navigate} />;
      default:         return <HomePage onNavigate={navigate} />;
    }
  };

  if (!isAuthenticated) return <AuthPage />;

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
