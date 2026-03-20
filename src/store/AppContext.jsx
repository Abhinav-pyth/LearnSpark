import { createContext, useContext, useReducer, useEffect } from 'react';

// ─── Badge Registry ───────────────────────────────────────────────────────────
export const BADGES = [
  { id: 'first_upload',   emoji: '📤', name: 'First Upload',   description: 'Upload your very first chapter!',         color: '#6C63FF' },
  { id: 'bookworm',       emoji: '📚', name: 'Bookworm',       description: 'Read a chapter to completion.',            color: '#4D96FF' },
  { id: 'scholar',        emoji: '🎓', name: 'Scholar',        description: 'Score 80%+ on a quiz.',                    color: '#6BCB77' },
  { id: 'perfect_score',  emoji: '💯', name: 'Perfect Score',  description: 'Get every question right in a quiz!',      color: '#FFD93D' },
  { id: 'streak_3',       emoji: '🔥', name: 'On Fire!',       description: 'Answer 3 questions in a row correctly.',   color: '#FF9F43' },
  { id: 'level_3',        emoji: '⭐', name: 'Rising Star',    description: 'Reach Level 3.',                           color: '#FF6B6B' },
  { id: 'level_5',        emoji: '🏆', name: 'Champion',       description: 'Reach Level 5.',                           color: '#A855F7' },
  { id: 'five_chapters',  emoji: '🗂️', name: 'Collector',     description: 'Upload 5 chapters.',                       color: '#10B981' },
  { id: 'night_owl',      emoji: '🦉', name: 'Night Owl',      description: 'Study after 10 PM.',                       color: '#6B7280' },
];

// ─── Initial State ────────────────────────────────────────────────────────────
const DEFAULT_STATE = {
  userState: { xp: 0, level: 1, badges: [], name: 'Learner', role: 'student' },
  chapters: [],
  quizResults: [],
  isAuthenticated: false,
};

function loadState() {
  try {
    const raw = localStorage.getItem('edutech_state');
    return raw ? JSON.parse(raw) : DEFAULT_STATE;
  } catch { return DEFAULT_STATE; }
}

function saveState(state) {
  try { localStorage.setItem('edutech_state', JSON.stringify(state)); } catch {}
}

// ─── Reducer ──────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'ADD_CHAPTER':
      return { ...state, chapters: [...state.chapters, action.payload] };

    case 'UPDATE_CHAPTER':
      return {
        ...state,
        chapters: state.chapters.map(c =>
          c.id === action.id ? { ...c, ...action.payload } : c
        ),
      };

    case 'DELETE_CHAPTER':
      return { ...state, chapters: state.chapters.filter(c => c.id !== action.id) };

    case 'ADD_XP': {
      const newXp = (state.userState.xp || 0) + action.amount;
      const newLevel = Math.floor(newXp / 200) + 1;
      const prevLevel = state.userState.level;
      let newBadges = [...(state.userState.badges || [])];
      if (newLevel >= 3 && !newBadges.includes('level_3')) newBadges.push('level_3');
      if (newLevel >= 5 && !newBadges.includes('level_5')) newBadges.push('level_5');
      return {
        ...state,
        userState: { ...state.userState, xp: newXp, level: newLevel, badges: newBadges },
      };
    }

    case 'AWARD_BADGE': {
      const badges = state.userState.badges || [];
      if (badges.includes(action.badge)) return state;
      return {
        ...state,
        userState: { ...state.userState, badges: [...badges, action.badge] },
      };
    }

    case 'ADD_QUIZ_RESULT':
      return { ...state, quizResults: [...(state.quizResults || []), action.payload] };

    case 'SET_USER_NAME':
      return { ...state, userState: { ...state.userState, name: action.name } };

    case 'LOGIN': {
      const role = action.payload.username.toLowerCase() === 'admin' ? 'admin' : 'student';
      return { ...state, isAuthenticated: true, userState: { ...state.userState, name: action.payload.username, role } };
    }

    case 'LOGOUT':
      return { ...state, isAuthenticated: false };

    case 'SIGNUP':
      return { ...state, isAuthenticated: true, userState: { ...state.userState, name: action.payload.username, role: 'student' } };

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => { saveState(state); }, [state]);

  // Check night owl badge
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 22 || hour < 4) dispatch({ type: 'AWARD_BADGE', badge: 'night_owl' });
  }, []);

  // Check five chapters badge
  useEffect(() => {
    if (state.chapters.length >= 5) dispatch({ type: 'AWARD_BADGE', badge: 'five_chapters' });
  }, [state.chapters.length]);

  const api = {
    ...state,
    user: { ...state.userState, totalXP: state.userState.xp || 0, avatar: state.userState.role === 'admin' ? '🛡️' : '👤' },
    earnedBadges: BADGES.filter(b => (state.userState.badges || []).includes(b.id)),
    levelProgress: ((state.userState.xp || 0) % 200) / 200 * 100,
    login: (username, password) => dispatch({ type: 'LOGIN', payload: { username, password } }),
    logout: () => dispatch({ type: 'LOGOUT' }),
    signup: (username, password) => dispatch({ type: 'SIGNUP', payload: { username, password } }),
    addChapter: (ch) => {
      dispatch({ type: 'ADD_CHAPTER', payload: ch });
      dispatch({ type: 'AWARD_BADGE', badge: 'first_upload' });
      dispatch({ type: 'ADD_XP', amount: 50 });
    },
    updateChapter: (id, payload) => dispatch({ type: 'UPDATE_CHAPTER', id, payload }),
    deleteChapter: (id) => dispatch({ type: 'DELETE_CHAPTER', id }),
    addXP: (amount) => dispatch({ type: 'ADD_XP', amount }),
    awardBadge: (badge) => dispatch({ type: 'AWARD_BADGE', badge }),
    addQuizResult: (r) => dispatch({ type: 'ADD_QUIZ_RESULT', payload: r }),
    setUserName: (name) => dispatch({ type: 'SET_USER_NAME', name }),
  };

  return <AppContext.Provider value={api}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
