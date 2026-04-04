import { useState, useRef, useEffect } from 'react';
import { useApp } from '../store/AppContext';
import { processContent } from '../utils/contentProcessor';
import './UploadPage.css';

export default function UploadPage({ onNavigate }) {
  const { addChapter } = useApp();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [processingState, setProcessingState] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    setLoading(true);
    setProcessingState('Extracting text from file...');
    
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));

    try {
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        const pdfjsLib = await import('pdfjs-dist');
        if (typeof window !== 'undefined' && 'Worker' in window) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
        }
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let extractedText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const textContent = await page.getTextContent();
          extractedText += textContent.items.map(item => item.str).join(' ') + '\n';
        }
        setText(extractedText.trim());
      } else if (file.type.startsWith('image/')) {
        setProcessingState('Running OCR on image... This might take a moment.');
        const tesseractModule = await import('tesseract.js');
        const Tesseract = tesseractModule.default || tesseractModule;
        const result = await Tesseract.recognize(file, 'eng');
        setText(result.data.text.trim());
      } else {
        // Assume text file
        const fileText = await file.text();
        setText(fileText.trim());
      }
    } catch (err) {
      setError('Failed to process file: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
      setProcessingState('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  };

  const handleSubmit = async () => {
    if (!text.trim()) { setError('Please paste text or upload a file.'); return; }
    if (text.trim().length < 50) { setError('Content is too short. Add at least a paragraph.'); return; }
    setError('');
    setLoading(true);
    setProcessingState('Generating chapter and quiz...');
    // Simulate brief processing delay
    await new Promise(r => setTimeout(r, 1200));
    const chapter = processContent(title || 'Untitled Chapter', text.trim());
    addChapter(chapter);
    setLoading(false);
    setProcessingState('');
    setDone(true);
  };

  if (done) {
    return (
      <div className="upload-page">
        <div className="upload-success card">
          <div className="success-emoji float">🎉</div>
          <h2 className="success-title">Chapter Added!</h2>
          <p className="success-sub">Your chapter has been processed and is ready to learn from!</p>
          <div className="success-actions">
            <button className="btn btn-primary" onClick={() => onNavigate('chapters')}>📚 View Chapters</button>
            <button className="btn btn-ghost" onClick={() => { setDone(false); setTitle(''); setText(''); }}>
              ➕ Upload Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="upload-page">
      <div className="emoji-header">
        <div className="emoji-icon">📤</div>
        <div>
          <h1 className="section-title">Upload Chapter</h1>
          <p className="section-subtitle">Add study material to start learning! 🚀</p>
        </div>
      </div>

      <div className="upload-form card">
        <div className="form-group">
          <label className="form-label">Chapter Title</label>
          <input
            className="form-input"
            placeholder="e.g. Chapter 3: Photosynthesis"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
        </div>

        <div
          className={`drop-zone ${dragOver ? 'drag-over' : ''} ${loading ? 'loading' : ''}`}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !loading && fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.md,text/plain,application/pdf,image/*"
            style={{ display: 'none' }}
            onChange={e => handleFile(e.target.files[0])}
            disabled={loading}
          />
          {loading && processingState.includes('Extracting') || processingState.includes('OCR') ? (
             <div className="drop-icon rotating">⚙️</div>
          ) : (
             <div className="drop-icon">📂</div>
          )}
          
          <div className="drop-text">
            {processingState || (text ? '✅ File loaded! Edit below or upload another.' : 'Drag & drop a PDF, Image, or Text file here')}
          </div>
          {!processingState && <div className="drop-sub">or click to browse</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Or Paste Your Content</label>
          <textarea
            className="form-textarea"
            placeholder="Paste your chapter text, notes, or study material here…"
            value={text}
            onChange={e => setText(e.target.value)}
            rows={10}
            disabled={loading}
          />
          <div className="char-count">{text.length.toLocaleString()} characters</div>
        </div>

        {error && <div className="upload-error">⚠️ {error}</div>}

        <button
          className="btn btn-primary btn-lg"
          onClick={handleSubmit}
          disabled={loading || processingState.includes('Extracting') || processingState.includes('OCR')}
          style={{ width: '100%' }}
        >
          {loading && !processingState.includes('Extracting') && !processingState.includes('OCR') ? (
            <span className="loading-dots">
              <span className="loading-emoji">✨</span> Processing…
            </span>
          ) : '🚀 Process & Add Chapter'}
        </button>

        {loading && processingState.includes('Generating') && (
          <div className="processing-steps">
            {['📖 Reading content…', '🧠 Extracting concepts…', '❓ Generating quiz questions…', '🃏 Creating flashcards…'].map((step, i) => (
              <div key={i} className="processing-step" style={{ animationDelay: `${i * 0.3}s` }}>
                {step}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="upload-tips card">
        <h3 className="tips-title">💡 Supported Formats</h3>
        <ul className="tips-list">
          <li>📄 <strong>PDF Files:</strong> We will extract the text from the pages.</li>
          <li>🖼️ <strong>Images (JPG/PNG):</strong> We use OCR to read text from pictures.</li>
          <li>📝 <strong>Text/Markdown:</strong> Fast and direct processing.</li>
        </ul>
      </div>
    </div>
  );
}
