import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Send, 
  Sparkles, 
  Settings, 
  Bot, 
  History, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  ChevronRight,
  HelpCircle
} from 'lucide-react';
import './App.css';

const API_BASE_URL = 'http://localhost:8000'; // Update with your actual backend URL

function App() {
  const [inputText, setInputText] = useState('');
  const [language, setLanguage] = useState('English');
  const [qagType, setQagType] = useState('Multitask');
  const [model, setModel] = useState('T5 SMALL');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const languages = [
    "English", "Japanese", "German", "Spanish", 
    "Italian", "Korean", "Russian", "French", "Chinese"
  ];

  const qagTypes = ["End2End", "Multitask", "Pipeline"];

  const models = [
    "T5 SMALL", "T5 BASE", "T5 LARGE", 
    "Flan-T5 SMALL", "Flan-T5 BASE", "Flan-T5 LARGE"
  ];

  const handleGenerate = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);
    setResults([]);

    try {
      const response = await axios.post(`${API_BASE_URL}/question_generation`, {
        input_text: inputText,
        language: language,
        qag_type: qagType,
        model: model,
        num_beams: 4,
        do_sample: true,
        max_length: 64,
        split: 'paragraph'
      });

      setResults(response.data.qa || []);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to generate questions. Please make sure the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <main className="app-main">
        {/* Sidebar */}
        <aside className="sidebar glass animate-fade-in">
          <div className="header-section">
            <div className="logo-icon">
              <Sparkles size={24} />
            </div>
            <div className="logo-text">
              <h1>QueryFlow</h1>
              <p>AI Question Generator</p>
            </div>
          </div>

          <div className="setting-group">
            <h3><Settings size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Parameters</h3>
            
            <div className="field" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label>Language</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                {languages.map(lang => <option key={lang} value={lang}>{lang}</option>)}
              </select>
            </div>

            <div className="field" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
              <label>Model Type</label>
              <select value={qagType} onChange={(e) => setQagType(e.target.value)}>
                {qagTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>

            <div className="field" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
              <label>Base Model</label>
              <select value={model} onChange={(e) => setModel(e.target.value)}>
                {models.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          <div className="sidebar-footer" style={{ marginTop: 'auto', paddingTop: '1rem', color: '#94a3b8' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem' }}>
              <Bot size={14} /> <span>Powered by T5 & PEFT</span>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <section className="content-area">
          <div className="input-card glass animate-fade-in">
            <label>Context Paragraph</label>
            <textarea 
              placeholder="Paste your text here to generate insightful questions..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <div className="action-bar">
              <button 
                className="btn btn-primary glow" 
                onClick={handleGenerate}
                disabled={isLoading || !inputText.trim()}
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={18} />
                ) : (
                  <Send size={18} />
                )}
                {isLoading ? 'Generating...' : 'Generate Questions'}
              </button>
            </div>
          </div>

          <div className="results-section">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.5rem' }}>
              <History size={18} style={{ color: '#94a3b8' }} />
              <h2 style={{ fontSize: '1.25rem' }}>Output</h2>
            </div>

            {error && (
              <div className="glass" style={{ padding: '1rem', borderLeft: '4px solid #ef4444', color: '#f87171', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <AlertCircle size={20} />
                <span>{error}</span>
              </div>
            )}

            {results.length > 0 ? (
              results.map((item, idx) => (
                <div key={idx} className="qa-card glass animate-fade-in" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="qa-header">
                    <span className="qa-badge">Confidence Score: {(item.score * 100).toFixed(1)}%</span>
                    <CheckCircle2 size={16} style={{ color: '#94a3b8' }} />
                  </div>
                  <h3 className="question">{item.question}</h3>
                  <p className="answer">{item.answer}</p>
                </div>
              ))
            ) : !isLoading && !error && (
              <div className="empty-state glass animate-fade-in">
                <HelpCircle size={48} />
                <p>No questions generated yet. Paste a context and click generate to start.</p>
              </div>
            )}

            {isLoading && (
              <div className="empty-state glass">
                <Loader2 className="animate-spin" size={48} />
                <p>Analyzing context and synthesizing questions...</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
