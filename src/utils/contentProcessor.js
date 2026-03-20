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
  const patterns = [
    /([A-Z][a-z]+(?: [A-Za-z]+){0,3})\s+(?:is|are|was|were|refers? to|means?|denotes?)\s+([^.!?]+)/gi,
    /(?:The |A |An )?([A-Z][a-z]+(?: [A-Za-z]+){0,2})\s+(?:can be defined as|is defined as|is known as)\s+([^.!?]+)/gi,
  ];

  const conceptEmojis = ['💡','🔑','📌','⚡','🌟','🎯','🔥','💎','🚀','🌈'];
  const conceptColors = ['#6C63FF','#4D96FF','#FF6B6B','#6BCB77','#FFD93D','#FF9F43','#10B981','#EC4899'];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null && concepts.length < 6) {
      const term = match[1].trim();
      const def = match[2].trim().slice(0, 180);
      if (term.length > 2 && def.length > 10 && !concepts.find(c => c.title === term)) {
        concepts.push({
          title: term,
          definition: def,
          emoji: conceptEmojis[concepts.length % conceptEmojis.length],
          color: conceptColors[concepts.length % conceptColors.length],
          example: findExample(text, term),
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

  // Concept fill-in-the-blank style
  for (const concept of concepts) {
    if (questions.length >= 8) break;
    const opts = generateDistractors(concept.title, concepts);
    if (opts.length >= 3) {
      questions.push({
        question: `What is "${concept.title}"?`,
        options: shuffle([concept.title.slice(0, 60), ...opts.slice(0, 3)].map((o, i) => i === 0 ? concept.definition.slice(0, 80) + '...' : o + '...')),
        correct: concept.definition.slice(0, 80) + '...',
        type: 'definition',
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

function generateDistractors(correct, allConcepts) {
  return allConcepts
    .filter(c => c.title !== correct)
    .map(c => c.definition.slice(0, 80) + '...')
    .slice(0, 3);
}

function generateWordDistractors(word, count) {
  const pool = ['theory', 'principle', 'method', 'system', 'process', 'element', 'factor', 'concept', 'model', 'force'];
  return shuffle(pool.filter(w => w !== word.toLowerCase())).slice(0, count);
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}
