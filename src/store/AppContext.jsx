import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

// ─── Badge Registry ───────────────────────────────────────────────────────────
export const BADGES = [
  { id: 'first_upload',   emoji: '📤', name: 'First Upload',   description: 'Upload your very first chapter!',         color: '#0F172A' },
  { id: 'scholar',        emoji: '🎓', name: 'Scholar',        description: 'Score 80%+ on a quiz.',                   color: '#059669' },
  { id: 'perfect_score',  emoji: '💯', name: 'Perfect Score',  description: 'Get every question right in a quiz!',     color: '#F59E0B' },
  { id: 'streak_3',       emoji: '🔥', name: 'On Fire!',       description: 'Answer 3 questions in a row correctly.',  color: '#DC2626' },
  { id: 'level_3',        emoji: '⭐', name: 'Rising Star',    description: 'Reach Level 3.',                          color: '#0284C7' },
];

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [userState, setUserState] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [schools, setSchools] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [exams, setExams] = useState([]);
  const [users, setUsers] = useState([]); 
  const [quizResults, setQuizResults] = useState([]); 

  // 1. Initial Load of Schools (Public)
  useEffect(() => {
    supabase.from('schools').select('*').then(({ data }) => setSchools(data || []));
    
    // Auth Listener
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) handleSession(session.user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) handleSession(session.user);
      else handleLogout();
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSession = async (authUser) => {
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', authUser.id).single();
    if (!profile) return; // Might be in the middle of signup

    if (profile.status === 'pending') {
      alert("Your account is pending School Admin approval.");
      await supabase.auth.signOut();
      return;
    }

    // Refresh streak logic locally for display
    let streak = profile.streak || 1;
    let lastActiveDate = profile.last_active_date;
    const today = new Date().toDateString();
    
    if (lastActiveDate !== today) {
       const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
       if (lastActiveDate === yesterday.toDateString()) { streak += 1; } else { streak = 1; }
       lastActiveDate = today;
       // We can push this silently to Supabase
       supabase.from('profiles').update({ streak, last_active_date: today }).eq('id', profile.id).then();
    }

    setUserState({
      id: profile.id,
      name: profile.name,
      username: profile.username,
      role: profile.role,
      schoolId: profile.school_id,
      xp: profile.xp || 0,
      level: profile.level || 1,
      badges: profile.badges || [],
      streak,
      lastActiveDate
    });
    
    setIsAuthenticated(true);

    // Load related data
    if (profile.role === 'superadmin') {
      const { data: allUsers } = await supabase.from('profiles').select('*');
      setUsers(allUsers || []);
      const { data: sclData } = await supabase.from('schools').select('*');
      setSchools(sclData || []);
    } else {
      // Load shared school resources (Chapters, Exams)
      try {
        const { data: chs, error: chsErr } = await supabase.from('chapters').select('*').eq('school_id', profile.school_id).order('created_at', { ascending: false });
        if (chsErr) throw chsErr;
        setChapters(chs || []);
        
        const { data: exs } = await supabase.from('exams').select('*').eq('school_id', profile.school_id);
        setExams(exs || []);

        if (profile.role === 'schooladmin') {
          const { data: schoolUsers } = await supabase.from('profiles').select('*').eq('school_id', profile.school_id);
          setUsers(schoolUsers || []);
        } else {
          const { data: res } = await supabase.from('quiz_results').select('*').eq('user_id', profile.id);
          setQuizResults(res || []);
          if (profile.role === 'teacher') {
             const { data: roster } = await supabase.from('profiles').select('*').eq('school_id', profile.school_id);
             setUsers(roster || []);
          }
        }
      } catch (err) {
        console.error("Error fetching school data details:", err.message || err);
      }
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserState(null);
    setChapters([]);
    setExams([]);
    setUsers([]);
  };

  // --- Real-Time Auth Functions ---
  const login = async (username, password) => {
    const email = `${username.toLowerCase().replace(/\s/g, '')}@edutech.local`;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert("Login Failed: " + error.message);
  };

  const signup = async ({ username, password, role, schoolId }) => {
    const email = `${username.toLowerCase().replace(/\s/g, '')}@edutech.local`;
    const { data: authData, error: authError } = await supabase.auth.signUp({ email, password });
    
    let userId = authData?.user?.id;

    if (authError) {
       if (authError.message.includes('already registered')) {
         // Try to get the user ID via a sign-in attempt (silent)
         const { data: signInData } = await supabase.auth.signInWithPassword({ email, password });
         userId = signInData?.user?.id;
       } else {
         alert("Signup Error: " + authError.message);
         return;
       }
    }

    if (userId) {
      const isSuper = username.toLowerCase() === 'superadmin';
      const status = isSuper ? 'approved' : 'pending';
      const actualRole = isSuper ? 'superadmin' : role;
      
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: userId,
        username,
        name: username,
        role: actualRole,
        school_id: isSuper ? null : schoolId,
        status,
        xp: 0, level: 1, streak: 1, badges: [],
        last_active_date: new Date().toDateString()
      });
      
      if (profileError) {
        alert("Error mapping profile: " + profileError.message);
      } else {
        alert(status === 'pending' ? "Registration submitted to your School Admin for approval!" : "Authorized.");
        if (isSuper) await handleSession({ id: userId });
      }
      
      if (status === 'pending' && !isSuper) await supabase.auth.signOut();
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  // --- Real-Time B2B Mutations ---
  const addSchool = async ({ name }) => {
    const { data, error } = await supabase.from('schools').insert({ name }).select().single();
    if (error) return alert(error.message);
    setSchools([...schools, data]);
    alert("School created! Have the founding admin create an account, select this school, and notify you to manually set their role to 'schooladmin' in the Supabase Dashboard.");
  };

  const approveUser = async (profileId) => {
    await supabase.from('profiles').update({ status: 'approved' }).eq('id', profileId);
    setUsers(users.map(u => u.id === profileId ? { ...u, status: 'approved' } : u));
  };

  const rejectUser = async (profileId) => {
    await supabase.from('profiles').delete().eq('id', profileId);
    setUsers(users.filter(u => u.id !== profileId));
  };

  // --- Learning & Curriculum Mutations ---
  const addChapter = async (ch) => {
    const dbChapter = { 
      title: ch.title, 
      subject: ch.subject || 'general',
      summary: ch.summary, 
      concepts: ch.concepts || [], 
      quiz: ch.quiz || [], 
      fun_facts: ch.funFacts || [],
      school_id: userState.schoolId 
    };
    const { data, error } = await supabase.from('chapters').insert(dbChapter).select().single();
    if (!error && data) {
       setChapters([...chapters, data]);
       addXP(50);
       awardBadge('first_upload');
    }
  };

  const updateChapter = async (id, updates) => {
    const { error } = await supabase.from('chapters').update(updates).eq('id', id);
    if (!error) {
       setChapters(prev => prev.map(ch => ch.id === id ? { ...ch, ...updates } : ch));
    }
  };

  const deleteChapter = async (id) => {
    const { error } = await supabase.from('chapters').delete().eq('id', id);
    if (!error) setChapters(prev => prev.filter(c => c.id !== id));
  };

  const addExam = async (exam) => {
    const dbExam = {
      title: exam.title,
      date: exam.date,
      chapter_id: exam.chapterId || null,
      school_id: userState.schoolId
    };
    const { data, error } = await supabase.from('exams').insert(dbExam).select().single();
    if (!error && data) {
       setExams([...exams, data]);
    }
  };

  const addXP = async (amount) => {
    const newXp = (userState.xp || 0) + amount;
    const newLevel = Math.floor(newXp / 200) + 1;
    let newBadges = [...(userState.badges || [])];
    if (newLevel >= 3 && !newBadges.includes('level_3')) newBadges.push('level_3');
    
    await supabase.from('profiles').update({ xp: newXp, level: newLevel, badges: newBadges }).eq('id', userState.id);
    setUserState({ ...userState, xp: newXp, level: newLevel, badges: newBadges });
  };

  const awardBadge = async (badgeId) => {
    if ((userState.badges || []).includes(badgeId)) return;
    const newBadges = [...(userState.badges || []), badgeId];
    await supabase.from('profiles').update({ badges: newBadges }).eq('id', userState.id);
    setUserState({ ...userState, badges: newBadges });
  };

  const addQuizResult = async (r) => {
     await supabase.from('quiz_results').insert({
        user_id: userState.id,
        school_id: userState.schoolId,
        exam_title: r.examTitle || 'Quiz',
        chapter_id: r.chapterId || null,
        score: r.score,
        total: r.total || 0,
        timestamp: new Date().toISOString()
     });
     // If it's a chapter quiz and score is high, mark chapter completed locally
     if (r.chapterId && r.score >= (r.total || 1) * 0.8) {
        updateChapter(r.chapterId, { completed: true });
     }
  };

  // DIAGNOSTIC SEEDER (Hidden)
  const seedDiagnosticData = async () => {
    console.log("Seeding diagnostic data...");
    try {
      const { data: school, error: sErr } = await supabase.from('schools').insert({ name: 'EduVibe Primary' }).select().single();
      if (sErr) throw sErr;
      
      const { data: ch, error: cErr } = await supabase.from('chapters').insert({
        title: 'Introduction to Planets',
        subject: 'science',
        summary: 'The solar system consists of eight planets.',
        concepts: [{ id: 1, title: 'Mars', text: 'The red planet.' }],
        quiz: [{ question: 'Which is red?', options: ['Mars', 'Earth'], answer: 'Mars' }],
        fun_facts: ['Space is big.'],
        school_id: school.id
      }).select().single();
      if (cErr) throw cErr;

      alert("Diagnostic data seeded! School ID: " + school.id);
      window.location.reload();
    } catch (err) {
      console.error("Seeding failed:", err);
      alert("Seeding failed. Check console.");
    }
  };

  const api = {
    isAuthenticated,
    userState,
    schools,
    schoolChapters: chapters,
    schoolExams: exams,
    schoolUsers: users,
    quizResults,
    login,
    logout,
    signup,
    addSchool,
    approveUser,
    rejectUser,
    addChapter,
    updateChapter,
    deleteChapter,
    addExam,
    addXP,
    awardBadge,
    addQuizResult,
    seedDiagnosticData
  };

  return <AppContext.Provider value={api}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside Provider');
  return ctx;
}
