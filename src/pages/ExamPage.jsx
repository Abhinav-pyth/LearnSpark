import { useState } from 'react';
import { useApp } from '../store/AppContext';
import Certificate from '../components/Certificate';

export default function ExamPage({ onNavigate }) {
  const { userState, schoolExams, schoolChapters, addQuizResult, addXP } = useApp();
  const [activeExam, setActiveExam] = useState(null);
  const [examState, setExamState] = useState('list'); // 'list', 'taking', 'result', 'certificate'
  
  // State for the randomized questions array
  const [questions, setQuestions] = useState([]);
  
  // Answers maps questionIndex -> string of the selected option text
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(0);

  const handleStart = (exam) => {
    // 1. Determine which quizzes to pull from based on the Teacher's chapter selection
    let srcQuizzes = [];
    if (exam.chapterId) {
      const ch = schoolChapters.find(c => c.id === exam.chapterId);
      if (ch) srcQuizzes = ch.quiz || [];
    } else {
      srcQuizzes = schoolChapters.flatMap(c => c.quiz || []);
    }

    if (srcQuizzes.length === 0) {
      alert("No questions available for this exam. Teachers need to upload more content!");
      return;
    }

    // 2. Randomly select questions to make it dynamic
    const selectedQuestions = srcQuizzes.sort(() => Math.random() - 0.5).slice(0, 10); // up to 10 questions per exam

    // 3. Shuffle the options (A,B,C,D) for EACH question so it's not memorizable!
    const randomizedQuestions = selectedQuestions.map(q => {
      const correctText = q.options[q.correctIndex || 0];
      const shuffledOptions = [...q.options].sort(() => Math.random() - 0.5);
      return {
        question: q.question,
        options: shuffledOptions,
        correctText: correctText // Store the exact string to verify correctness later
      };
    });

    setQuestions(randomizedQuestions);
    setActiveExam(exam);
    setAnswers({});
    setExamState('taking');
  };

  const handleSelect = (qIdx, optText) => {
    setAnswers({ ...answers, [qIdx]: optText });
  };

  const handleSubmit = () => {
    let correct = 0;
    
    // Strict string matching comparison instead of flawed array indices
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctText) correct++;
    });
    
    const finalScore = Math.round((correct / questions.length) * 100);
    setScore(finalScore);
    
    addQuizResult({ examTitle: activeExam.title, score: finalScore, timestamp: Date.now() });
    
    if (finalScore >= 80) {
      addXP(150); // Big reward!
      setExamState('certificate');
    } else {
      addXP(20); // Try again reward
      setExamState('result');
    }
  };

  if (examState === 'certificate') {
    return (
      <div className="card" style={{ textAlign: 'center' }}>
        <h2 className="section-title">Congratulations! 🎉</h2>
        <p className="section-subtitle">You scored {score}% and earned a certificate!</p>
        <div style={{ marginTop: '2rem' }}>
          <Certificate studentName={userState.name} examName={activeExam?.title || 'General Exam'} date={new Date().toLocaleDateString()} score={score} />
        </div>
        <button className="btn btn-primary" style={{ marginTop: '2rem', background: 'var(--blue)' }} onClick={() => setExamState('list')}>
          Back to Exams
        </button>
      </div>
    );
  }

  if (examState === 'result') {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{score >= 50 ? '👍' : '💪'}</div>
        <h2 className="section-title">Exam Completed!</h2>
        <p className="section-subtitle">You scored <strong>{score}%</strong>.</p>
        <p style={{ marginTop: '1rem', color: 'var(--text-sub)' }}>
          Keep studying and try again to unlock your certificate! (Need 80%+)
        </p>
        <button className="btn btn-primary" style={{ marginTop: '2rem', background: 'var(--blue)' }} onClick={() => setExamState('list')}>
          Back to Exams
        </button>
      </div>
    );
  }

  if (examState === 'taking') {
    return (
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <h2 className="card-title">📝 {activeExam.title}</h2>
          <div style={{ color: 'var(--text-sub)' }}>
            Question {Object.keys(answers).length} of {questions.length}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {questions.map((q, qIdx) => (
            <div key={qIdx} style={{ background: 'var(--bg-hover)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
              <h3 style={{ marginBottom: '1rem', color: 'var(--text-main)', fontSize: '1.1rem' }}>
                {qIdx + 1}. {q.question}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {q.options.map((optText, optIdx) => {
                  const isSelected = answers[qIdx] === optText;
                  return (
                    <button
                      key={optIdx}
                      className="btn btn-ghost"
                      style={{ 
                        justifyContent: 'flex-start', 
                        textAlign: 'left',
                        background: isSelected ? 'rgba(2, 132, 199, 0.1)' : '',
                        borderColor: isSelected ? 'var(--blue)' : '',
                        color: isSelected ? 'var(--blue)' : ''
                      }}
                      onClick={() => handleSelect(qIdx, optText)}
                    >
                      {optText}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <button 
          className="btn btn-primary btn-lg" 
          style={{ width: '100%', marginTop: '2rem', background: 'var(--blue)' }}
          disabled={Object.keys(answers).length < questions.length}
          onClick={handleSubmit}
        >
          Submit Exam ✅
        </button>
      </div>
    );
  }

  // List view
  return (
    <div>
      <div className="emoji-header" style={{ marginBottom: '2rem' }}>
        <div className="emoji-icon">📝</div>
        <div>
          <h1 className="section-title">Campus Exams</h1>
          <p className="section-subtitle">Take exams assigned by your teachers to earn certificates!</p>
        </div>
      </div>

      <div className="card">
        {schoolExams.length === 0 ? (
          <div className="empty-state" style={{ padding: '3rem 1rem' }}>
            <div className="empty-emoji float">⏳</div>
            <h2 className="empty-title">No Pending Exams</h2>
            <p className="empty-sub">Check back later when a teacher schedules a new exam.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {schoolExams.map(ex => {
              const examDateStr = new Date(ex.date).toLocaleString([], {weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'});
              return (
                <div key={ex.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--border)'
                }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '0.2rem' }}>{ex.title}</h3>
                    <div style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>Scheduled: {examDateStr}</div>
                  </div>
                  <button 
                    className="btn btn-primary"
                    style={{ background: 'var(--blue)' }}
                    onClick={() => handleStart(ex)}
                  >
                    Start Exam ▶
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
