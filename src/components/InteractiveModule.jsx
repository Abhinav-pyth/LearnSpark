import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function InteractiveModule({ concepts, onComplete }) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [gameState, setGameState] = useState('playing'); // playing | finished
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    if (!concepts) return;
    // Game: Categorize items into "Concept Title" vs "Definition" or similar
    // For this module: "Match the Definition" Sorting Game
    const pool = (concepts || []).slice(0, 4).flatMap(c => [
       { id: `t-${c.title}`, text: c.title, matchId: c.title, type: 'term' },
       { id: `d-${c.title}`, text: c.definition.slice(0, 60) + '...', matchId: c.title, type: 'def' }
    ]);
    setItems(pool.sort(() => Math.random() - 0.5));
  }, [concepts]);

  const handleSelect = (item) => {
    if (selectedItem) {
      if (selectedItem.id === item.id) {
        setSelectedItem(null);
        return;
      }

      if (selectedItem.matchId === item.matchId && selectedItem.type !== item.type) {
        // MATCH!
        setItems(prev => prev.filter(i => i.matchId !== item.matchId));
        setCorrectCount(c => c + 1);
        setSelectedItem(null);
        
        if (items.length <= 2) {
          setGameState('finished');
          setTimeout(() => onComplete(100), 1500);
        }
      } else {
        // MISMATCH
        setSelectedItem(null);
      }
    } else {
      setSelectedItem(item);
    }
  };

  return (
    <div className="interactive-module card" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column', gap: '1.5rem', background: 'var(--bg-main)' }}>
      <div style={{ textAlign: 'center' }}>
        <h3 style={{ fontSize: '1.4rem', color: 'var(--blue)' }}>🧠 Brain Sorting Challenge</h3>
        <p style={{ color: 'var(--text-sub)' }}>Match the terms with their correct definitions!</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem', flexGrow: 1 }}>
        <AnimatePresence>
          {items.map(item => (
            <motion.div
              key={item.id}
              layout
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className={`sorting-item ${selectedItem?.id === item.id ? 'sorting-item-selected' : ''}`}
              style={{
                padding: '1rem',
                background: 'var(--bg-secondary)',
                border: '3px solid',
                borderColor: selectedItem?.id === item.id ? 'var(--blue)' : 'var(--border)',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: item.type === 'term' ? '800' : '400',
                boxShadow: 'var(--shadow-sm)'
              }}
              onClick={() => handleSelect(item)}
            >
              {item.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {gameState === 'finished' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="success-overlay"
          style={{ textAlign: 'center', color: 'var(--green)' }}
        >
          <div style={{ fontSize: '3rem' }}>🎉</div>
          <h3>Mastery Confirmed!</h3>
          <p>Bonus XP incoming...</p>
        </motion.div>
      )}

      <div className="module-footer" style={{ fontSize: '0.8rem', color: 'var(--text-sub)', textAlign: 'center' }}>
        Pairs Matched: {correctCount} / {concepts.slice(0, 4).length}
      </div>
    </div>
  );
}
