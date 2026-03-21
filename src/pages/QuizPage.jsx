import { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import './QuizPage.css';

const TIMER_SECONDS = 10;

const FEEDBACK = {
  correct: ['🎉 Awesome!', '⭐ Correct!', '🚀 Great job!', '🌟 You got it!', '🎯 Speedster!'],
  wrong: ['😅 Not quite!', '🤔 Try again!', '💪 Keep going!', '📚 Review this!'],
};

export default function QuizPage({ onNavigate }) {
  const { schoolChapters: chapters, addXP, awardBadge, addQuizResult } = useApp();
  const [mode, setMode] = useState('select'); // select | playing | result
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [totalXPEarned, setTotalXPEarned] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [timeBonusMsg, setTimeBonusMsg] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [streak, setStreak] = useState(0);

  const chaptersWithQuiz = chapters.filter(c => c.quiz?.length > 0);

  // Timer
  useEffect(() => {
    if (mode !== 'playing' || showFeedback) return;
    if (timeLeft <= 0) { handleAnswer(null); return; }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, mode, showFeedback]);

  const startQuiz = (chapter) => {
    setSelectedChapter(chapter);
    // Shuffle questions AND shuffle options for each question
    const qs = [...chapter.quiz].sort(() => Math.random() - 0.5).slice(0, 10).map(q => {
      const correctText = q.options[q.correctIndex || 0] || q.correct;
      const shuffledOptions = [...q.options].sort(() => Math.random() - 0.5);
      return { ...q, options: shuffledOptions, correctText };
    });
    setQuestions(qs);
    setCurrentQ(0);
    setScore(0);
    setTotalXPEarned(0);
    setAnswers([]);
    setStreak(0);
    setTimeLeft(TIMER_SECONDS);
    setMode('playing');
  };

  const handleAnswer = (option) => {
    if (selected !== null) return;
    setSelected(option);
    const q = questions[currentQ];
    const isCorrect = option === q.correctText;
    
    // Kahoot-style score multiplier based on speed
    const baseXP = 20;
    let earnedXP = 0;
    let bonusText = '';
    
    if (isCorrect) {
      const speedMultiplier = Math.max(1, Math.ceil(timeLeft / 2));
      earnedXP = baseXP * speedMultiplier;
      bonusText = speedMultiplier > 2 ? `🔥 ${speedMultiplier}x MULTIPLIER!` : `+${earnedXP} XP`;
      setScore(p => p + 1);
      setStreak(p => p + 1);
      setTotalXPEarned(p => p + earnedXP);
    } else {
      setStreak(0);
    }

    const msgs = isCorrect ? FEEDBACK.correct : FEEDBACK.wrong;
    setFeedbackMsg(msgs[Math.floor(Math.random() * msgs.length)]);
    setTimeBonusMsg(bonusText);
    setShowFeedback(true);
    
    setAnswers(prev => [...prev, { question: questions[currentQ], selected: option, correct: isCorrect, xp: earnedXP }]);
    
    setTimeout(() => {
      setShowFeedback(false);
      setSelected(null);
      if (currentQ + 1 >= questions.length) {
        finishQuiz(isCorrect ? score + 1 : score, answers.length + 1, totalXPEarned + earnedXP);
      } else {
        setCurrentQ(p => p + 1);
        setTimeLeft(TIMER_SECONDS);
      }
    }, 1800);
  };

  const finishQuiz = (finalScore, total, finalXP) => {
    addXP(finalXP);
    addQuizResult({ chapterId: selectedChapter.id, score: finalScore, total, xp: finalXP });
    if (finalScore === total) awardBadge('perfect_score');
    if (finalScore >= total * 0.8) awardBadge('scholar');
    setMode('result');
  };

  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  const gradeInfo = pct >= 90 ? { grade: 'A+', msg: '🏆 Outstanding!', color: 'var(--green)' }
    : pct >= 80 ? { grade: 'A', msg: '🌟 Excellent!', color: 'var(--green)' }
    : pct >= 70 ? { grade: 'B', msg: '👍 Good job!', color: 'var(--blue)' }
    : pct >= 60 ? { grade: 'C', msg: '📚 Keep studying!', color: 'var(--gold)' }
    : { grade: 'F', msg: '💪 Don\'t give up!', color: 'var(--red)' };

  // Chapter Selection
  if (mode === 'select') {
    return (
      <div className="quiz-page">
        <div className="emoji-header">
          <div className="emoji-icon">⚡</div>
          <div>
            <h1 className="section-title">Challenge Quizzes!</h1>
            <p className="section-subtitle">Answer faster to earn massive XP multipliers! 🔥</p>
          </div>
        </div>

        {chaptersWithQuiz.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-emoji float">📖</div>
            <h2 className="empty-title">No Quizzes Yet!</h2>
            <p className="empty-sub">Upload a chapter to generate fast-paced challenge questions!</p>
            <button className="btn btn-primary" onClick={() => onNavigate('upload')}>📤 Upload Chapter</button>
          </div>
        ) : (
          <div className="quiz-select-grid">
            {chaptersWithQuiz.map(ch => (
              <div key={ch.id} className="quiz-select-card card" onClick={() => startQuiz(ch)}>
                <div className="quiz-select-icon">⏱️</div>
                <h3 className="quiz-select-title">{ch.title}</h3>
                <div className="quiz-select-meta">
                  <span>📝 {ch.quiz.length} questions</span>
                  <span>⚡ Ultra-Fast Mode</span>
                </div>
                <button className="btn btn-primary" style={{ width: '100%' }}>
                  Play Now →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Quiz Playing
  if (mode === 'playing') {
    const q = questions[currentQ];
    const timerColor = timeLeft > 5 ? 'var(--green)' : timeLeft > 3 ? 'var(--gold)' : 'var(--red)';
    const timerPct = (timeLeft / TIMER_SECONDS) * 100;

    return (
      <div className="quiz-page quiz-playing">
        {/* Header */}
        <div className="quiz-play-header">
          <div className="quiz-meta">
            <span className="quiz-question-count">Q{currentQ + 1}/{questions.length}</span>
            {streak >= 3 && <span className="quiz-streak">🔥 {streak}x Streak!</span>}
          </div>
          <div className="quiz-score-badge">⭐ {totalXPEarned} XP</div>
        </div>

        {/* Timer bar */}
        <div className="quiz-timer-bar">
          <div className="quiz-timer-fill" style={{ width: `${timerPct}%`, background: timerColor }}></div>
        </div>
        <div className="quiz-timer-label" style={{ color: timerColor }}>
          ⏱️ {timeLeft}s remaining
        </div>

        {/* Progress dots */}
        <div className="quiz-progress-dots">
          {questions.map((_, i) => {
            const ans = answers[i];
            return (
              <span key={i} className={`q-dot ${i === currentQ ? 'q-dot-current' : ''} ${ans ? (ans.correct ? 'q-dot-correct' : 'q-dot-wrong') : ''}`} />
            );
          })}
        </div>

        {/* Question */}
        <div className={`quiz-question-card card ${showFeedback ? (selected === q.correct ? 'feedback-correct' : 'feedback-wrong') : ''}`}>
          {showFeedback && (
            <div className="feedback-banner">
              <div className="feedback-main">{feedbackMsg}</div>
              {timeBonusMsg && <div className="feedback-bonus bounce">{timeBonusMsg}</div>}
            </div>
          )}
          <div className="quiz-q-number">Question {currentQ + 1}</div>
          <h2 className="quiz-q-text">{q.question}</h2>
        </div>

        {/* Options */}
        <div className="quiz-options">
          {q.options.map((opt, i) => {
            let cls = 'quiz-option';
            if (selected !== null) {
              if (opt === q.correctText) cls += ' option-correct';
              else if (opt === selected) cls += ' option-wrong';
            }
            return (
              <button key={i} className={cls} onClick={() => handleAnswer(opt)} disabled={selected !== null}>
                <span className="option-letter">{['A','B','C','D'][i]}</span>
                <span className="option-text">{opt}</span>
                {selected !== null && opt === q.correctText && <span className="option-check">✓</span>}
                {selected !== null && opt === selected && opt !== q.correctText && <span className="option-x">✗</span>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Results
  if (mode === 'result') {
    return (
      <div className="quiz-page quiz-result">
        <div className="result-card card">
          <div className="result-grade" style={{ '--grade-color': gradeInfo.color }}>{gradeInfo.grade}</div>
          <h2 className="result-msg">{gradeInfo.msg}</h2>
          <div className="result-score">
            <span className="result-big">{score}</span>
            <span className="result-of">/ {questions.length}</span>
          </div>
          <div className="result-pct" style={{ color: gradeInfo.color }}>{pct}% Accuracy</div>

          <div className="result-xp-earned">
            <span>🏆 Total XP Earned:</span>
            <span className="xp-num">+{totalXPEarned} XP</span>
          </div>

          <div className="result-breakdown">
            {answers.map((ans, i) => (
              <div key={i} className={`breakdown-row ${ans.correct ? 'breakdown-correct' : 'breakdown-wrong'}`}>
                <span>{ans.correct ? '✅' : '❌'}</span>
                <span className="breakdown-q">{ans.question.question.slice(0, 50)}…</span>
                <span className="breakdown-xp">+{ans.xp} XP</span>
              </div>
            ))}
          </div>

          <div className="result-actions">
            <button className="btn btn-primary" onClick={() => startQuiz(selectedChapter)}>🔄 Play Again</button>
            <button className="btn btn-ghost" onClick={() => setMode('select')}>← Back to Chapters</button>
          </div>
        </div>
      </div>
    );
  }
}
