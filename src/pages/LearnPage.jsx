import { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { SUBJECTS } from '../utils/contentProcessor';
import InteractiveModule from '../components/InteractiveModule';
import './LearnPage.css';



function ConceptCard({ concept, index, isActive, onClick }) {
  return (
    <div
      className={`concept-card ${isActive ? 'concept-active' : ''}`}
      style={{ '--concept-color': concept.color, animationDelay: `${index * 0.1}s` }}
      onClick={onClick}
    >
      <div className={`concept-emoji ${concept.animation}`}>{concept.emoji}</div>
      <h3 className="concept-title">{concept.title}</h3>
      <p className="concept-text">{concept.text}</p>
      {isActive && (
        <div className="concept-expanded">
          <div className="concept-expanded-content">
            💡 <strong>Think About It:</strong> How does this connect to things you already know?
          </div>
        </div>
      )}
    </div>
  );
}

function Flashcard({ text, isFlipped, onFlip }) {
  return (
    <div className={`flashcard ${isFlipped ? 'flipped' : ''}`} onClick={onFlip}>
      <div className="flashcard-inner">
        <div className="flashcard-front">
          <div className="flashcard-hint">Click to reveal 👆</div>
          <div className="flashcard-question">🤔 Can you explain this in your own words?</div>
        </div>
        <div className="flashcard-back">
          <div className="flashcard-answer">{text}</div>
        </div>
      </div>
    </div>
  );
}

export default function LearnPage({ chapterId, onNavigate }) {
  const { chapters, updateChapter, addXP, awardBadge } = useApp();
  const chapter = chapters.find(c => c.id === chapterId) || chapters[chapters.length - 1];

  const [activeConceptIdx, setActiveConceptIdx] = useState(null);
  const [flippedCards, setFlippedCards] = useState({});
  const [currentFactIdx, setCurrentFactIdx] = useState(0);
  const [readingProgress, setReadingProgress] = useState(chapter?.progress || 0);

  const subj = chapter ? (SUBJECTS[chapter.subject] || SUBJECTS.general) : SUBJECTS.general;

  useEffect(() => {
    if (!chapter) return;
    const timer = setInterval(() => {
      setReadingProgress(prev => {
        const next = Math.min(prev + 2, 100);
        updateChapter(chapter.id, { progress: next, completed: next === 100 });
        if (next === 100) {
          addXP(100);
          awardBadge('bookworm');
        }
        return next;
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [chapter?.id]);

  useEffect(() => {
    if (!chapter?.funFacts?.length) return;
    const t = setInterval(() => {
      setCurrentFactIdx(p => (p + 1) % chapter.funFacts.length);
    }, 6000);
    return () => clearInterval(t);
  }, [chapter?.funFacts]);

  if (!chapter) {
    return (
      <div className="learn-empty">
        <div className="empty-emoji float">📖</div>
        <h2>No Chapter Selected</h2>
        <p>Go upload a chapter to start learning!</p>
        <button className="btn btn-primary" onClick={() => onNavigate('upload')}>📤 Upload Chapter</button>
      </div>
    );
  }

  return (
    <div className="learn-page">
      {/* Chapter Header */}
      <div className="learn-header" style={{ '--subject-color': subj.color }}>
        <div className="learn-breadcrumb">
          <button className="btn-back" onClick={() => onNavigate('chapters')}>← Back</button>
          <span className="learn-subject-tag">{subj.icon} {subj.label}</span>
        </div>
        <h1 className="learn-title">{chapter.title}</h1>
        <div className="learn-progress-row">
          <div className="learn-progress-label">
            <span>📖 Reading Progress</span>
            <span className="progress-pct">{readingProgress}%</span>
          </div>
          <div className="progress-bar-container" style={{ height: '12px' }}>
            <div className="progress-bar-fill" style={{ width: `${readingProgress}%` }}></div>
          </div>
        </div>
      </div>

      {/* Fun Fact Banner */}
      {chapter.funFacts?.length > 0 && (
        <div className="fun-fact-banner">
          <div className="fun-fact-label">🎉 Fun Fact!</div>
          <div className="fun-fact-text">{chapter.funFacts[currentFactIdx]}</div>
          <div className="fun-fact-dots">
            {chapter.funFacts.map((_, i) => (
              <span key={i} className={`fact-dot ${i === currentFactIdx ? 'fact-dot-active' : ''}`} />
            ))}
          </div>
        </div>
      )}

      {/* Summary Section */}
      {chapter.summary && (
        <section className="learn-section">
          <div className="section-title-row">
            <h2 className="learn-section-title">📋 Chapter Summary</h2>
            <span className="xp-reward">+20 XP</span>
          </div>
          <div className="summary-card card">
            <div className="summary-icon">🧠</div>
            <p className="summary-text">{chapter.summary}</p>
          </div>
        </section>
      )}

      {/* Key Concepts */}
      {chapter.concepts?.length > 0 && (
        <section className="learn-section">
          <div className="section-title-row">
            <h2 className="learn-section-title">💡 Key Concepts</h2>
            <span className="section-hint">Click to explore!</span>
          </div>
          <div className="concepts-grid">
            {chapter.concepts.map((concept, i) => (
              <ConceptCard
                key={concept.id}
                concept={concept}
                index={i}
                isActive={activeConceptIdx === i}
                onClick={() => setActiveConceptIdx(activeConceptIdx === i ? null : i)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Flashcards */}
      {chapter.concepts?.length > 0 && (
        <section className="learn-section">
          <div className="section-title-row">
            <h2 className="learn-section-title">🃏 Flashcards</h2>
            <span className="section-hint">Test your memory!</span>
          </div>
          <div className="flashcards-row">
            {chapter.concepts.slice(0, 4).map((concept, i) => (
              <div key={concept.id} className="flashcard-wrapper">
                <div className="flashcard-label">{concept.title}</div>
                <Flashcard
                  text={concept.text}
                  isFlipped={!!flippedCards[i]}
                  onFlip={() => setFlippedCards(p => ({ ...p, [i]: !p[i] }))}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Brain Sorting Challenge */}
      {chapter.concepts?.length >= 2 && (
        <section className="learn-section">
          <div className="section-title-row">
            <h2 className="learn-section-title">🧩 Brain Sorting Challenge</h2>
            <span className="section-hint">Prove your mastery!</span>
          </div>
          <InteractiveModule 
            concepts={chapter.concepts} 
            onComplete={(xp) => {
              addXP(xp);
              awardBadge('puzzle_master');
            }} 
          />
        </section>
      )}

      {/* Quiz CTA */}
      <div className="learn-quiz-cta">
        <div className="quiz-cta-emoji bounce">❓</div>
        <div className="quiz-cta-content">
          <h3>Ready to Test Your Knowledge?</h3>
          <p>Take a quiz on this chapter and earn XP! 🏆</p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('quiz')} style={{ whiteSpace: 'nowrap' }}>
          Start Quiz 🚀
        </button>
      </div>
    </div>
  );
}
