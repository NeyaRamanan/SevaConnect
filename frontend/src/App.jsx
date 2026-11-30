import React from "react";
import { useMemo, useState } from "react";
import {
  ArrowRight, Bell, Bookmark, BookOpen, Bot, Check, CheckCircle2, ChevronDown,
  CircleHelp, ClipboardCheck, FileText, Globe2, GraduationCap, HeartHandshake,
  Home, Languages, LayoutDashboard, LifeBuoy, Menu, Mic, Search, Send,
  ShieldCheck, Sparkles, UserRound, Wallet, X, Zap
} from "lucide-react";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const copy = {
  English: {
    welcome: "Your next opportunity starts here.",
    subtitle: "Discover support programmes that may fit your life. Understand the requirements, prepare your documents and take your next step with confidence.",
    find: "Find my schemes",
    explore: "Explore how it works",
  },
  हिन्दी: {
    welcome: "आपका अगला अवसर यहीं से शुरू होता है।",
    subtitle: "अपने लिए उपयुक्त सहायता योजनाएँ खोजें, आवश्यकताएँ समझें और आवेदन की तैयारी करें।",
    find: "योजनाएँ खोजें",
    explore: "जानें कैसे काम करता है",
  },
  தமிழ்: {
    welcome: "உங்களின் அடுத்த வாய்ப்பு இங்கே தொடங்குகிறது.",
    subtitle: "உங்களுக்கு பொருத்தமான உதவித் திட்டங்களை கண்டறிந்து, தேவைகளைப் புரிந்து கொண்டு விண்ணப்பிக்கத் தயாராகுங்கள்.",
    find: "திட்டங்களைக் கண்டறிய",
    explore: "எப்படி செயல்படுகிறது",
  },
};

const sampleDocuments = [
  "Proof of identity (do not upload Aadhaar in this demo)",
  "Proof of residence",
  "Income certificate, if required",
  "Educational certificate, if required",
  "Bank account proof, if required",
];

function App() {
  const [active, setActive] = useState("Overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [language, setLanguage] = useState("English");
  const [form, setForm] = useState({ age: "", state: "", occupation: "Student", annual_income: "" });
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [saved, setSaved] = useState([]);
  const [checkedDocs, setCheckedDocs] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: "Hello! I'm your SevaConnect AI assistant. Ask me about government schemes, eligibility requirements, application processes or documents. Please don't share sensitive personal information."
    }
  ]);

  const t = copy[language] || copy.English;
  const navItems = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Find schemes", icon: Search },
    { label: "AI assistant", icon: Bot },
    { label: "Documents", icon: ClipboardCheck },
    { label: "My dashboard", icon: UserRound },
  ];

  const go = (page) => {
    setActive(page);
    setMobileNav(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const findSchemes = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSchemes([]);
    setSearched(false);
    try {
      const response = await fetch(`${API_URL}/check-eligibility`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: Number(form.age),
          state: form.state.trim(),
          occupation: form.occupation,
          annual_income: Number(form.annual_income),
        }),
      });
      if (!response.ok) {
        const detail = await response.json().catch(() => ({}));
        throw new Error(detail.detail || "The eligibility request could not be completed.");
      }
      const data = await response.json();
      setSchemes(data.schemes || []);
      setSearched(true);
    } catch (err) {
      setError(err.message || "Could not connect to the backend. Check that FastAPI is running.");
    } finally {
      setLoading(false);
    }
  };

	const sendMessage = async (event) => {
	  event.preventDefault();

	  const question = chatInput.trim();

	  if (!question || chatLoading) return;

	  const updatedMessages = [
	    ...messages,
	    { from: "user", text: question },
	  ];

	  setMessages(updatedMessages);
	  setChatInput("");
	  setChatLoading(true);

	  try {
	    const response = await fetch(`${API_URL}/chat`, {
	      method: "POST",
	      headers: {
	        "Content-Type": "application/json",
	      },
	      body: JSON.stringify({
	        messages: updatedMessages
	          .slice(-12)
	          .map((message) => ({
	            role: message.from === "bot" ? "assistant" : "user",
	            content: message.text,
	          })),
	      }),
	    });

	    const data = await response.json();

	    if (!response.ok) {
	      throw new Error(data.detail || "AI request failed.");
	    }

	    setMessages((current) => [
	      ...current,
	      { from: "bot", text: data.reply },
	    ]);

	  } catch (error) {
	    setMessages((current) => [
	      ...current,
	      {
	        from: "bot",
	        text: `Sorry, I couldn't connect to the AI service. ${error.message}`,
	      },
	    ]);
	  } finally {
	    setChatLoading(false);
	  }
	};

  const savedCount = saved.length;
  const completedDocs = checkedDocs.length;
  const documentProgress = Math.round((completedDocs / sampleDocuments.length) * 100);
  const pageTitle = active === "Overview" ? "Good day. Let's find the support that fits you." : active;

  return (
    <div className="shell">
      {mobileNav && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><HeartHandshake size={23} /></div>
          <div><strong>SevaConnect</strong><span>PUBLIC BENEFIT DISCOVERY</span></div>
          <button className="icon-button close-nav" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={19}/></button>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={`side-link ${active === label ? "active" : ""}`} onClick={() => go(label)}>
              <Icon size={18} /><span>{label}</span>{label === "AI assistant" && <span className="new-pill">NEW</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><LifeBuoy size={18}/></div>
            <strong>Need a hand?</strong>
            <p>Learn how SevaConnect helps you discover opportunities.</p>
            <button onClick={() => go("AI assistant")}>Visit help centre <ArrowRight size={14}/></button>
          </div>
          <div className="profile-row">
            <div className="avatar">SC</div>
            <div><strong>Guest user</strong><span>Exploring SevaConnect</span></div>
            <ChevronDown size={16}/>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(true)}><Menu size={21}/></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div>
          <div className="top-actions">
            <label className="language-picker"><Globe2 size={16}/><select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Select language"><option>English</option><option>हिन्दी</option><option>தமிழ்</option></select></label>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={19}/><i/></button>
            <div className="top-avatar">SC</div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-intro">
            <div><div className="eyebrow"><span className="status-dot"/> YOUR PUBLIC BENEFIT COMPANION</div><h1>{pageTitle}</h1><p>Clear information. Better access. More informed next steps.</p></div>
            <div className="intro-date"><span>YOUR SPACE</span><strong>SevaConnect <ShieldCheck size={16}/></strong></div>
          </div>

          {active === "Overview" && (
            <>
              <section className="hero-panel">
                <div className="hero-copy">
                  <div className="hero-tag"><Sparkles size={14}/> SUPPORT, MADE SIMPLER</div>
                  <h2>{t.welcome}</h2>
                  <p>{t.subtitle}</p>
                  <div className="hero-actions"><button className="button-primary" onClick={() => go("Find schemes")}>{t.find}<ArrowRight size={17}/></button><button className="button-ghost" onClick={() => go("AI assistant")}>Ask the assistant <Bot size={17}/></button></div>
                  <div className="trust-line"><ShieldCheck size={15}/> Your details stay in this demo session. No Aadhaar number requested.</div>
                </div>
                <div className="hero-art" aria-hidden="true">
                  <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
                  <div className="hero-emblem"><HeartHandshake size={62}/></div>
                  <div className="floating-note note-top"><span className="note-check"><Check size={13}/></span><div><strong>Discover support</strong><small>Matched to your needs</small></div></div>
                  <div className="floating-note note-bottom"><div className="mini-bars"><i/><i/><i/><i/></div><div><strong>One clear next step</strong><small>Understand what to do</small></div></div>
                </div>
              </section>

              <section className="stat-grid">
                <div className="stat-card"><div className="stat-icon teal"><Search size={19}/></div><div><strong>Discover</strong><span>Explore relevant support</span></div><ArrowRight size={17}/></div>
                <div className="stat-card"><div className="stat-icon blue"><BookOpen size={19}/></div><div><strong>Understand</strong><span>Simple eligibility guidance</span></div><ArrowRight size={17}/></div>
                <div className="stat-card"><div className="stat-icon violet"><ClipboardCheck size={19}/></div><div><strong>Get prepared</strong><span>Know which documents to gather</span></div><ArrowRight size={17}/></div>
              </section>

              <div className="section-title-row"><div><span className="eyebrow">GETTING STARTED</span><h2>Your next steps</h2></div><span className="muted-label">A SIMPLE THREE-STEP JOURNEY</span></div>
              <section className="journey-grid">
                <button className="journey-card" onClick={() => go("Find schemes")}><span className="journey-number">01</span><div className="journey-icon"><GraduationCap size={21}/></div><h3>Tell us about you</h3><p>Share a few basic details to explore potentially relevant schemes.</p><span className="text-link">Start eligibility check <ArrowRight size={15}/></span></button>
                <button className="journey-card" onClick={() => go("AI assistant")}><span className="journey-number">02</span><div className="journey-icon"><Bot size={21}/></div><h3>Get clear answers</h3><p>Ask questions and understand scheme information in simple language.</p><span className="text-link">Meet the assistant <ArrowRight size={15}/></span></button>
                <button className="journey-card" onClick={() => go("Documents")}><span className="journey-number">03</span><div className="journey-icon"><FileText size={21}/></div><h3>Prepare confidently</h3><p>Keep track of documents you may need before applying.</p><span className="text-link">View checklist <ArrowRight size={15}/></span></button>
              </section>
              <div className="disclaimer"><ShieldCheck size={17}/><p><strong>Information you can trust starts with verified sources.</strong> This starter version contains fictional demo schemes. It does not determine official eligibility or submit applications.</p></div>
            </>
          )}

          {active === "Find schemes" && (
            <section className="content-card discovery-layout">
              <div className="card-heading"><div><span className="eyebrow">PERSONALISED DISCOVERY</span><h2>Check which schemes may fit</h2><p>Enter basic information. We'll compare it with the demonstration eligibility rules.</p></div><div className="heading-icon"><Search size={22}/></div></div>
              <form className="eligibility-form" onSubmit={findSchemes}>
                <div className="form-grid">
                  <label>Age <input type="number" name="age" min="1" max="120" value={form.age} onChange={handleChange} placeholder="e.g. 20" required/></label>
                  <label>State / Union Territory <input type="text" name="state" value={form.state} onChange={handleChange} placeholder="e.g. Maharashtra" required/></label>
                  <label>Occupation <select name="occupation" value={form.occupation} onChange={handleChange}><option>Student</option><option>Farmer</option><option>Employed</option><option>Self-employed</option><option>Unemployed</option><option>Other</option></select></label>
                  <label>Annual family income (₹) <input type="number" name="annual_income" min="0" value={form.annual_income} onChange={handleChange} placeholder="e.g. 250000" required/></label>
                </div>
                <div className="form-footer"><span><ShieldCheck size={15}/> Only basic details are needed. Never enter Aadhaar or bank passwords.</span><button className="button-primary" type="submit" disabled={loading}>{loading ? "Checking..." : "Check my matches"} <ArrowRight size={17}/></button></div>
              </form>
              {error && <div className="inline-error" role="alert">{error}</div>}
              {searched && <div className="results-area"><div className="results-head"><div><span className="eyebrow">YOUR RESULTS</span><h3>{schemes.length} potential {schemes.length === 1 ? "match" : "matches"} found</h3></div><span className="demo-badge">DEMO DATA</span></div>
                <p className="demo-warning">These are fictional demonstration records, not verified government schemes or official eligibility decisions.</p>
                {schemes.length ? <div className="scheme-grid">{schemes.map((scheme) => <article className="scheme-result" key={scheme.id}><div className="scheme-result-top"><span className="category-pill">{scheme.category}</span><button className={`save-button ${saved.includes(scheme.id) ? "saved" : ""}`} onClick={() => setSaved((old) => old.includes(scheme.id) ? old.filter(x => x !== scheme.id) : [...old, scheme.id])} aria-label="Save scheme"><Bookmark size={17}/></button></div><h3>{scheme.name}</h3><p>{scheme.description}</p><div className="match-explain"><CheckCircle2 size={16}/> Matches the current demo rules</div><button className="text-link" onClick={() => go("Documents")}>Prepare documents <ArrowRight size={15}/></button></article>)}</div> : <div className="no-results"><Search size={22}/><strong>No demo matches found</strong><span>Try adjusting the details and check again.</span></div>}
              </div>}
            </section>
          )}

          {active === "AI assistant" && (
            <section className="assistant-layout">
              <div className="assistant-intro content-card"><div className="assistant-orb"><Bot size={30}/></div><span className="eyebrow">SEVACONNECT AI</span><h2>Questions are easier when answers are clear.</h2><p>Ask about scheme terms, eligibility requirements or the documents you may need. The next integration step will connect this interface to a grounded AI service using verified scheme sources.</p><div className="assistant-safety"><ShieldCheck size={17}/> Answers will be grounded in approved scheme information, not guesses.</div><div className="suggested-prompts"><strong>Try asking</strong><button onClick={() => setChatInput("What does annual family income mean?")}>What does annual family income mean?</button><button onClick={() => setChatInput("How do I prepare before applying?")}>How do I prepare before applying?</button><button onClick={() => setChatInput("Why do I need an income certificate?")}>Why do I need an income certificate?</button></div></div>
              <div className="chat-panel"><div className="chat-header"><div className="chat-avatar"><Sparkles size={17}/></div><div><strong>SevaConnect assistant</strong><span><i/> Gemini AI · Connected through FastAPI </span></div><button className="icon-button" aria-label="Help"><CircleHelp size={18}/></button></div>
              
<div className="chat-messages">
  {messages.map((message, index) => (
    <div
      key={index}
      className={`chat-message ${message.from}`}
    >
      <div className="message-avatar">
        {message.from === "bot" ? (
          <Bot size={16} />
        ) : (
          <UserRound size={16} />
        )}
      </div>
      <p>{message.text}</p>
    </div>
  ))}

  {chatLoading && (
    <div className="chat-message bot">
      <div className="message-avatar">
        <Bot size={16} />
      </div>
      <p>SevaConnect is thinking...</p>
    </div>
  )}
</div>

<form className="chat-composer" onSubmit={sendMessage}><input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask a question..." aria-label="Your question"/><button type="submit" aria-label="Send message" disabled={!chatInput.trim() || chatLoading}><Send size={17}/></button></form><div className="chat-footnote"> Powered by Gemini AI. Do not share personal, financial or identity information. </div></div>
            </section>
          )}

          {active === "Documents" && (
            <section className="content-card documents-layout"><div className="card-heading"><div><span className="eyebrow">APPLICATION PREPARATION</span><h2>Your document readiness checklist</h2><p>Use this general checklist to organise documents. Exact requirements vary by scheme.</p></div><div className="heading-icon"><ClipboardCheck size={22}/></div></div>
              <div className="progress-panel"><div><strong>{completedDocs} of {sampleDocuments.length} items ready</strong><span>{documentProgress}% complete</span></div><div className="progress-track"><i style={{width: `${documentProgress}%`}}/></div></div>
              <div className="document-list">{sampleDocuments.map((doc, index) => <label className={`document-row ${checkedDocs.includes(index) ? "is-checked" : ""}`} key={doc}><input type="checkbox" checked={checkedDocs.includes(index)} onChange={(e) => setCheckedDocs((old) => e.target.checked ? [...old, index] : old.filter(x => x !== index))}/><span className="custom-check"><Check size={14}/></span><span>{doc}</span><small>{checkedDocs.includes(index) ? "READY" : "TO CHECK"}</small></label>)}</div>
              <div className="disclaimer"><ShieldCheck size={17}/><p>This is a general planning checklist, not an official document list. Check the relevant scheme's official portal before submitting anything. Do not upload sensitive identity documents to this demo.</p></div>
            </section>
          )}

          {active === "My dashboard" && (
            <section className="dashboard-view"><div className="dashboard-stats"><div className="metric-card"><span>Saved schemes</span><strong>{savedCount}</strong><Bookmark size={19}/><small>Saved during this session</small></div><div className="metric-card"><span>Documents ready</span><strong>{completedDocs}/{sampleDocuments.length}</strong><ClipboardCheck size={19}/><small>Checklist progress</small></div><div className="metric-card"><span>Profile status</span><strong>Guest</strong><UserRound size={19}/><small>No account required in this demo</small></div></div>
              <div className="content-card dashboard-empty"><div className="empty-illustration"><Wallet size={30}/></div><h2>Your opportunities, all in one place.</h2><p>Save schemes from your results and organise your preparation here. Application status tracking can be added when a secure user account and official application links are integrated.</p><button className="button-primary" onClick={() => go("Find schemes")}>Explore schemes <ArrowRight size={17}/></button></div>
              <div className="content-card"><div className="section-title-row compact"><div><span className="eyebrow">SAVED FOR LATER</span><h2>Your saved schemes</h2></div><span className="muted-label">{savedCount} SAVED</span></div>{savedCount === 0 ? <p className="muted-copy">No saved schemes yet. Run an eligibility check and bookmark a result to see it here.</p> : <p className="muted-copy">You have {savedCount} saved demo scheme(s). Your saved list is kept only while this page session remains open.</p>}</div>
            </section>
          )}

          <footer className="app-footer"><div className="footer-brand"><div className="brand-mark"><HeartHandshake size={19}/></div><strong>SevaConnect</strong></div><span>Built to make public-benefit information easier to access.</span><span className="footer-disclaimer">Prototype · Verify all scheme information with official sources.</span></footer>
        </div>
      </main>
    </div>
  );
}

export default App;
