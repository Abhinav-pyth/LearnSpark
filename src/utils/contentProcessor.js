// Subject classification
export const SUBJECTS = {
  math:       { label: 'Mathematics', icon: '🔢', color: '#6C63FF' },
  science:    { label: 'Science',     icon: '🔬', color: '#4D96FF' },
  history:    { label: 'History',     icon: '📜', color: '#FF9F43' },
  english:    { label: 'English',     icon: '📖', color: '#6BCB77' },
  geography:  { label: 'Geography',   icon: '🌍', color: '#10B981' },
  biology:    { label: 'Biology',     icon: '🧬', color: '#EC4899' },
  chemistry:  { label: 'Chemistry',   icon: '⚗️', color: '#F59E0B' },
  physics:    { label: 'Physics',     icon: '🔭', color: '#8B5CF6' },
  economics:  { label: 'Economics',   icon: '💰', color: '#14B8A6' },
  computers:  { label: 'Computers',   icon: '💻', color: '#0EA5E9' },
  general:    { label: 'General',     icon: '📚', color: '#6B7280' },
};

const SUBJECT_KEYWORDS = {
  math:      ['math','algebra','geometry','calculus','equation','triangle','circle','fraction','integer','proof','theorem','formula'],
  science:   ['science','experiment','hypothesis','lab','observation','matter','energy','force','motion'],
  history:   ['history','war','civilization','ancient','empire','revolution','dynasty','century','battle','king','queen'],
  english:   ['grammar','literature','poem','poetry','essay','novel','metaphor','simile','narrative','verb','noun','adjective'],
  geography: ['geography','continent','ocean','mountain','river','climate','map','country','latitude','longitude'],
  biology:   ['biology','cell','organism','dna','evolution','species','ecosystem','photosynthesis','gene','bacteria','virus'],
  chemistry: ['chemistry','atom','molecule','element','compound','reaction','periodic','bond','acid','base','solution'],
  physics:   ['physics','velocity','acceleration','gravity','mass','wave','light','electric','magnetic','quantum','nuclear'],
  economics: ['economics','supply','demand','market','inflation','gdp','trade','investment','currency','capital'],
  computers: ['computer','algorithm','programming','software','hardware','data','network','internet','code','binary','database'],
};

export function detectSubject(text) {
  const lower = text.toLowerCase();
  let best = 'general', bestScore = 0;
  for (const [subject, keywords] of Object.entries(SUBJECT_KEYWORDS)) {
    const score = keywords.reduce((s, kw) => {
      const re = new RegExp(`\\b${kw}\\b`, 'gi');
      return s + (lower.match(re) || []).length;
    }, 0);
    if (score > bestScore) { bestScore = score; best = subject; }
  }
  return best;
}

// ─── Main Processor ───────────────────────────────────────────────────────────
export function processContent(title, text) {
  const subject = detectSubject(title + ' ' + text);
  const summary = extractSummary(text);
  const concepts = extractConcepts(text);
  const quiz = generateQuiz(text, concepts);
  const flashcards = generateFlashcards(concepts);
  const funFacts = extractFunFacts(text);

  return {
    id: `ch_${Date.now()}`,
    title: title.trim() || 'Untitled Chapter',
    subject,
    text,
    summary,
    concepts,
    quiz,
    flashcards,
    funFacts,
    createdAt: Date.now(),
    progress: 0,
    completed: false,
  };
}

// ─── Summary ──────────────────────────────────────────────────────────────────
function extractSummary(text) {
  const sentences = splitSentences(text);
  if (sentences.length === 0) return text.slice(0, 300);
  // Score sentences by position and keyword density
  const scored = sentences.slice(0, 20).map((s, i) => ({
    s,
    score: (i === 0 ? 3 : 1) + (s.split(' ').length > 10 ? 1 : 0),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map(x => x.s).join(' ');
}

// ─── Concepts ─────────────────────────────────────────────────────────────────
export function extractConcepts(text) {
  const sentences = splitSentences(text);
  const concepts = [];
  // 1. Relational Extraction: "A causes B" or "X leads to Y"
  const relationalPatterns = [
    /([^.!?]+)\s+(?:causes|leads to|results in|triggers|produces)\s+([^.!?]+)/gi,
    /([^.!?]+)\s+(?:is a result of|is caused by|stems from)\s+([^.!?]+)/gi,
  ];

  const conceptEmojis = ['💡','🔑','📌','⚡','🌟','🎯','🔥','💎','🚀','🌈'];
  const conceptColors = ['#6C63FF','#4D96FF','#FF6B6B','#6BCB77','#FFD93D','#FF9F43','#10B981','#EC4899'];

  // 2. Definitional Extraction (Existing)
  const patterns = [
    /([A-Z][a-z]+(?: [A-Za-z]+){0,3})\s+(?:is|are|was|were|refers? to|means?|denotes?)\s+([^.!?]+)/gi,
    /(?:The |A |An )?([A-Z][a-z]+(?: [A-Za-z]+){0,2})\s+(?:can be defined as|is defined as|is known as)\s+([^.!?]+)/gi,
  ];

  for (const pattern of [...relationalPatterns, ...patterns]) {
    let match;
    while ((match = pattern.exec(text)) !== null && concepts.length < 8) {
      const term = match[1].trim().slice(0, 50);
      const def = match[2].trim().slice(0, 180);
      if (term.length > 3 && def.length > 15 && !concepts.find(c => c.title === term)) {
        concepts.push({
          id: concepts.length + 1,
          title: term,
          definition: def,
          emoji: conceptEmojis[concepts.length % conceptEmojis.length],
          color: conceptColors[concepts.length % conceptColors.length],
          example: findExample(text, term),
          type: relationalPatterns.includes(pattern) ? 'relationship' : 'definition'
        });
      }
    }
  }

  // Fallback: extract prominent noun phrases from headers
  if (concepts.length < 3) {
    const headerRe = /^#{1,3}\s+(.+)$/gm;
    let m;
    while ((m = headerRe.exec(text)) !== null && concepts.length < 6) {
      const term = m[1].trim();
      if (!concepts.find(c => c.title === term)) {
        const context = findSentencesWith(text, term, 2);
        if (context) {
          concepts.push({
            id: concepts.length + 1,
            title: term,
            definition: context.slice(0, 180),
            emoji: conceptEmojis[concepts.length % conceptEmojis.length],
            color: conceptColors[concepts.length % conceptColors.length],
            example: '',
          });
        }
      }
    }
  }

  // Last resort: use first 4 sentences as concepts
  if (concepts.length < 2) {
    splitSentences(text).slice(0, 4).forEach((s, i) => {
      if (concepts.length >= 6) return;
      const words = s.split(' ');
      const term = words.slice(0, 3).join(' ');
      concepts.push({
        id: concepts.length + 1,
        title: term,
        definition: s.slice(0, 180),
        emoji: conceptEmojis[i % conceptEmojis.length],
        color: conceptColors[i % conceptColors.length],
        example: '',
      });
    });
  }

  return concepts;
}

// ─── Quiz ─────────────────────────────────────────────────────────────────────
export function generateQuiz(text, concepts = []) {
  const questions = [];
  const sentences = splitSentences(text);

  // 1. Contextual "Odd One Out" or "Relationship" logic
  concepts.forEach((concept, i) => {
    if (questions.length >= 10) return;
    
    if (concept.type === 'relationship') {
       questions.push({
         question: `Based on the text, what is the connection between "${concept.title}" and its effect?`,
         options: shuffle([
           concept.definition.slice(0, 100),
           "There is no direct correlation.",
           "They are mutually exclusive concepts.",
           "The relationship is purely coincidental."
         ]),
         correct: concept.definition.slice(0, 100),
         type: 'relationship'
       });
    } else {
       // Standard definition but with more complex distractors
       const distractors = generateConceptDistractors(concept, concepts);
       questions.push({
         question: `Which of the following best describes "${concept.title}"?`,
         options: shuffle([concept.definition.slice(0, 100), ...distractors]),
         correct: concept.definition.slice(0, 100),
         type: 'definition'
       });
    }
  });

  // 2. Negative Logic: "Which is NOT true?"
  if (concepts.length >= 4 && questions.length < 10) {
    const randomConcept = concepts[Math.floor(Math.random() * concepts.length)];
    const otherConcepts = concepts.filter(c => c.title !== randomConcept.title);
    if (otherConcepts.length > 0) {
      questions.push({
        question: `Which of the following statements about "${randomConcept.title}" is FALSE?`,
        options: shuffle([
          otherConcepts[0].definition,
          randomConcept.definition,
          `It is fundamentally related to ${randomConcept.title}.`,
          "It was discussed in the current chapter."
        ]),
        correct: otherConcepts[0].definition,
        type: 'negative'
      });
    }
  }

  // Sentence-based True/False → MCQ
  const informativeSentences = sentences.filter(s => s.length > 40 && s.length < 250);
  for (const sentence of informativeSentences) {
    if (questions.length >= 10) break;
    const words = sentence.split(' ');
    if (words.length < 8) continue;

    // Pick a keyword to blank out
    const keyIdx = Math.floor(words.length * 0.4);
    const keyword = words[keyIdx].replace(/[^a-zA-Z]/g, '');
    if (keyword.length < 4) continue;

    const blanked = words.map((w, i) => i === keyIdx ? '______' : w).join(' ');
    const distractors = generateWordDistractors(keyword, 3);
    if (distractors.length < 2) continue;

    questions.push({
      question: `Fill in the blank: "${blanked}"`,
      options: shuffle([keyword, ...distractors]),
      correct: keyword,
      type: 'blank',
    });
  }

  // Fallback generic questions from text
  if (questions.length < 3) {
    const fallbacks = [
      'What is the main topic of this chapter?',
      'Which concept is most central to this content?',
      'What is the key takeaway from this chapter?',
    ];
    fallbacks.forEach((q, i) => {
      if (questions.length >= 10) return;
      questions.push({
        question: q,
        options: ['To understand the theory', 'To learn key facts', 'To apply the knowledge', 'To review past ideas'],
        correct: 'To learn key facts',
        type: 'general',
      });
    });
  }

  return questions.slice(0, 10);
}

// ─── Flashcards ───────────────────────────────────────────────────────────────
function generateFlashcards(concepts) {
  return concepts.slice(0, 6).map(c => ({
    term: c.title,
    definition: c.definition.slice(0, 140),
    emoji: c.emoji,
  }));
}

// ─── Fun Facts ────────────────────────────────────────────────────────────────
function extractFunFacts(text) {
  const patterns = [/did you know[^.!?]+[.!?]/gi, /interesting[ly]?[^.!?]+[.!?]/gi, /surprisingly[^.!?]+[.!?]/gi];
  const facts = [];
  for (const p of patterns) {
    let m;
    while ((m = p.exec(text)) !== null) facts.push(m[0].trim());
  }
  if (facts.length === 0) {
    const sentences = splitSentences(text);
    return sentences.slice(0, 3).filter(s => s.length > 30);
  }
  return facts.slice(0, 5);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function splitSentences(text) {
  return text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 10);
}

function findSentencesWith(text, term, max = 1) {
  const sentences = splitSentences(text);
  return sentences
    .filter(s => s.toLowerCase().includes(term.toLowerCase()))
    .slice(0, max)
    .join(' ');
}

function findExample(text, term) {
  const re = new RegExp(`(?:for example|e\\.g\\.|such as|like)[^.!?]*${term}[^.!?]*[.!?]`, 'gi');
  const m = re.exec(text);
  return m ? m[0].trim().slice(0, 140) : '';
}

function generateConceptDistractors(target, all) {
  const others = all.filter(c => c.title !== target.title);
  const pool = others.length >= 3 ? others : [
    { definition: 'A theoretical framework used for advanced analysis.' },
    { definition: 'An environmental factor that limits growth.' },
    { definition: 'A historical perspective on the subject matter.' }
  ];
  return shuffle(pool.map(p => p.definition.slice(0, 100))).slice(0, 3);
}

function generateWordDistractors(word, count) {
  const pool = ['theory', 'principle', 'method', 'system', 'process', 'element', 'factor', 'concept', 'model', 'force', 'variable', 'structure', 'function', 'sequence'];
  return shuffle(pool.filter(w => w !== word.toLowerCase())).slice(0, count);
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}
