import { useApp } from '../store/AppContext';
import { motion } from 'framer-motion';
import { SUBJECTS } from '../utils/contentProcessor';
import './MasteryPath.css';

export default function MasteryPath({ onNavigate }) {
  const { schoolChapters: chapters, userState } = useApp();

  // Logic: chapters are "unlocked" if the previous one has progress > 80% (or if it's the first one)
  const isUnlocked = (index) => {
    if (index === 0) return true;
    const prevChapter = chapters[index - 1];
    // In our mock logic, quiz results define progress. 
    // We'll assume a chapter is "passed" if the user has a quiz result for it with score >= 80
    // But for this UI, let's just use the 'completed' flag or similar
    return chapters[index - 1]?.completed || false;
  };

  if (chapters.length === 0) {
    return (
      <div className="empty-state card">
        <div className="empty-emoji float">🗺️</div>
        <h2 className="empty-title">Your Path is Empty</h2>
        <p className="empty-sub">Teachers haven't uploaded any chapters to your campus yet.</p>
      </div>
    );
  }

  return (
    <div className="mastery-path-container">
      <div className="emoji-header">
        <div className="emoji-icon">🗺️</div>
        <div>
          <h1 className="section-title">Mastery Path</h1>
          <p className="section-subtitle">Complete chapters to unlock the next challenge! 🏆</p>
        </div>
      </div>

      <div className="path-roadmap">
        {chapters.map((ch, idx) => {
          const unlocked = isUnlocked(idx);
          const subject = SUBJECTS[ch.subject] || SUBJECTS.general;
          
          return (
            <div key={ch.id} className="path-node-wrapper">
              {/* Connector line */}
              {idx < chapters.length - 1 && (
                <div className={`path-connector ${isUnlocked(idx + 1) ? 'connector-active' : ''}`} />
              )}

              <motion.div 
                className={`path-node ${unlocked ? 'node-unlocked' : 'node-locked'}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => unlocked && onNavigate('learn', { chapter: ch })}
                style={{ '--subject-color': subject.color }}
              >
                <div className="node-icon">
                  {unlocked ? subject.icon : '🔒'}
                </div>
                
                <div className="node-content">
                  <div className="node-step">Step {idx + 1}</div>
                  <h3 className="node-title">{ch.title}</h3>
                  <div className="node-status">
                    {ch.completed ? '✅ Completed' : unlocked ? '🎯 Ready to start' : '🔒 Locked'}
                  </div>
                </div>

                {ch.completed && (
                  <div className="node-badge">⭐</div>
                )}
              </motion.div>
            </div>
          );
        })}

        {/* Next Milestone Placeholder */}
        <div className="path-node-wrapper">
          <div className="path-node node-milestone">
            <div className="node-icon">🏁</div>
            <div className="node-content">
              <h3 className="node-title">Final Milestone</h3>
              <p className="node-status">Keep learning to reach the end!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
