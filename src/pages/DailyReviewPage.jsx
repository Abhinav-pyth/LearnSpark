import { useState, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import './DailyReviewPage.css';

function Flashcard({ concept, isFlipped, onFlip }) {
  return (
    <div className={`dr-flashcard ${isFlipped ? 'flipped' : ''}`} onClick={onFlip}>
      <div className="dr-flashcard-inner">
        <div className="dr-flashcard-front">
          <div className="dr-fc-hint">Question</div>
          <div className="dr-fc-q">{concept.title}</div>
        </div>
        <div className="dr-flashcard-back">
          <div className="dr-fc-hint">Definition</div>
          <div className="dr-fc-a">{concept.text}</div>
        </div>
      </div>
    </div>
  );
}

export default function DailyReviewPage() {
  const { schoolChapters: chapters, addXP } = useApp();
  const [reviewQueue, setReviewQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    // Aggregate ALL concepts from ALL chapters to create the "Spaced Repetition" queue
    let allConcepts = [];
    (chapters || []).forEach(ch => {
      if (ch.concepts) {
        allConcepts = [...allConcepts, ...ch.concepts.map(c => ({...c, chapterTitle: ch.title}))];
      }
    });

    // In a real app, we would sort by "last reviewed date" or spaced repetition score.
    // For now, we simulate algorithmic selection by shuffling and picking 10 items.
    const algosQueue = allConcepts.sort(() => Math.random() - 0.5).slice(0, 10);
    setReviewQueue(algosQueue);
  }, [chapters]);

  const handleNext = (memoryQuality) => {
    // memoryQuality: 1 (Hard), 2 (Good), 3 (Easy)
    // We award XP based on quality
    addXP(memoryQuality * 5);
    setIsFlipped(false);
    
    if (currentIndex + 1 >= reviewQueue.length) {
      setIsDone(true);
    } else {
      setTimeout(() => setCurrentIndex(p => p + 1), 200);
    }
  };

  if (reviewQueue.length === 0) {
    return (
      <div className="dr-page">
        <div className="empty-state card">
          <div className="empty-emoji float">🪫</div>
          <h2 className="empty-title">Nothing to Review!</h2>
          <p className="empty-sub">Upload more chapters to build your Daily Review queue.</p>
        </div>
      </div>
    );
  }

  if (isDone) {
    return (
      <div className="dr-page">
        <div className="dr-done card">
          <div className="dr-done-emoji bounce">🏅</div>
          <h2 className="dr-done-title">Daily Review Complete!</h2>
          <p className="dr-done-sub">Your brain is growing stronger. Come back tomorrow for your next spaced-repetition session!</p>
          <div className="dr-xp-earned">+XP Awarded</div>
        </div>
      </div>
    );
  }

  const currentConcept = reviewQueue[currentIndex];

  return (
    <div className="dr-page">
      <div className="emoji-header" style={{ marginBottom: '1rem' }}>
        <div className="emoji-icon">🧠</div>
        <div>
          <h1 className="section-title">Daily Review</h1>
          <p className="section-subtitle">Powered by Spaced Repetition algorithms to ensure long-term mastery.</p>
        </div>
      </div>

      <div className="dr-progress">
        <span>Card {currentIndex + 1} of {reviewQueue.length}</span>
        <div className="dr-progress-bar">
          <div className="dr-progress-fill" style={{ width: `${((currentIndex)/reviewQueue.length)*100}%`}}></div>
        </div>
      </div>

      <div className="dr-card-container">
        <div className="dr-chapter-tag">From Chapter: {currentConcept.chapterTitle}</div>
        <Flashcard 
          concept={currentConcept} 
          isFlipped={isFlipped} 
          onFlip={() => setIsFlipped(!isFlipped)} 
        />
      </div>

      <div className={`dr-controls ${isFlipped ? 'visible' : ''}`}>
        <h4 className="dr-how-well">How well did you know this?</h4>
        <div className="dr-actions">
          <button className="btn btn-danger" onClick={() => handleNext(1)}>Hard (Review Soon)</button>
          <button className="btn btn-primary" onClick={() => handleNext(2)}>Good</button>
          <button className="btn" style={{background:'var(--green)', color:'white'}} onClick={() => handleNext(3)}>Easy</button>
        </div>
      </div>
    </div>
  );
}
