import { useState, useEffect, useRef, useCallback } from "react";

const CORE_URL  = "https://core.studox.eu";
const FLOW_URL  = "https://flow.studox.eu";
const CLUBS_URL = "https://clubs.studox.eu";
const ORG_URL   = "https://studox.org";

/* ══════════════════════════════════════════════════════════════════════════════
   GLOBAL STYLES + KEYFRAMES
══════════════════════════════════════════════════════════════════════════════ */
const STYLES = `
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:#030310;}
  html{scroll-behavior:smooth;-webkit-text-size-adjust:100%;}
  input,textarea,select{font-size:16px!important;touch-action:manipulation;}
  button,a{touch-action:manipulation;-webkit-tap-highlight-color:transparent;}
  .hidden{display:none!important;}
  @media(min-width:768px){.md-show{display:flex!important;}.md-hide{display:none!important;}}
  ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:#030310}::-webkit-scrollbar-thumb{background:rgba(139,92,246,0.3);border-radius:3px}
  @keyframes fadeDown{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
  @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  @keyframes demo-slide-in{from{opacity:0;transform:translateX(40px) scale(0.97)}to{opacity:1;transform:none}}
  @keyframes xp-pop{0%{opacity:0;transform:translateY(0) scale(.5)}25%{opacity:1;transform:translateY(-24px) scale(1.1)}85%{opacity:1}100%{opacity:0;transform:translateY(-64px) scale(.85)}}
  @keyframes correct-glow{0%,100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}40%{box-shadow:0 0 0 10px rgba(34,197,94,.28)}}
  @keyframes wrong-shake{0%,100%{transform:none}20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}
  @keyframes level-up-in{0%{opacity:0;transform:scale(.4) rotate(-6deg)}60%{transform:scale(1.08) rotate(1deg)}100%{opacity:1;transform:none}}
  @keyframes streak-pop{0%{transform:scale(1)}50%{transform:scale(1.4)}100%{transform:scale(1)}}
  @keyframes join-success{0%{transform:scale(.8);opacity:0}70%{transform:scale(1.07)}100%{transform:scale(1);opacity:1}}
  @keyframes pulse-dot{0%,100%{opacity:.4;transform:scale(1)}50%{opacity:1;transform:scale(1.3)}}
  @keyframes bar-fill{from{width:0}to{width:var(--w)}}
  @keyframes combo-flash{0%,100%{opacity:1}50%{opacity:.5}}
  @keyframes confetti-fall{0%{transform:translateY(-20px) rotate(0deg);opacity:1}100%{transform:translateY(200px) rotate(720deg);opacity:0}}
  @keyframes card-in{from{opacity:0;transform:translateY(30px) scale(.95)}to{opacity:1;transform:none}}
  @keyframes typing{0%,100%{opacity:0}50%{opacity:1}}
  @keyframes EU-pulse{0%,100%{opacity:.7}50%{opacity:1}}
  @keyframes ring-expand{0%{transform:scale(1);opacity:.6}100%{transform:scale(1.8);opacity:0}}
`;

/* ─── Particle field ───────────────────────────────────────────────────────── */
function Particles() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, ctx = c.getContext("2d"); let raf;
    const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
    resize(); window.addEventListener("resize", resize);
    const pts = Array.from({ length: 90 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: Math.random() * 1.3 + 0.3,
      hue: 265 + Math.random() * 50, a: Math.random() * 0.45 + 0.08,
      vy: -(Math.random() * 0.18 + 0.04),
    }));
    const draw = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      pts.forEach(p => { p.y += p.vy; if (p.y < 0) { p.y = c.height; p.x = Math.random() * c.width; } ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = `hsla(${p.hue},70%,75%,${p.a})`; ctx.fill(); });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }} />;
}

/* ─── Navigation ────────────────────────────────────────────────────────────── */
function Nav({ active, setActive }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { const h = () => setScrolled(window.scrollY > 20); window.addEventListener("scroll", h); return () => window.removeEventListener("scroll", h); }, []);

  const tabs = [
    { label: "Demo",           id: "demo" },
    { label: "Schulen",        id: "schulen" },
    { label: "Privatpersonen", id: "privatpersonen" },
    { label: "Institutionen",  id: "institutionen" },
    { label: "Über uns",       id: "uber-uns" },
  ];
  const scrollTo = (id) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); };

  return (
    <>
      <nav style={{ position:"fixed",top:0,left:0,right:0,zIndex:100,padding:"0 20px",background:scrolled||menuOpen?"rgba(3,3,16,0.96)":"transparent",backdropFilter:scrolled||menuOpen?"blur(20px)":"none",borderBottom:scrolled||menuOpen?"1px solid rgba(139,92,246,0.12)":"none",transition:"all 0.3s",display:"flex",alignItems:"center",justifyContent:"space-between",height:60 }}>
        <a href="https://studox.eu" style={{ display:"flex",alignItems:"center",gap:8,textDecoration:"none",flexShrink:0 }}>
          <div style={{ width:32,height:32,borderRadius:9,background:"linear-gradient(135deg,#7c3aed,#0891b2)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:900,fontSize:16 }}>S</div>
          <span style={{ color:"#fff",fontWeight:800,fontSize:16 }}>StudoX</span>
          <span style={{ color:"#6b7280",fontSize:11,fontWeight:500 }}>.info</span>
        </a>
        <div style={{ display:"none",gap:2 }} className="md-show">
          {tabs.map(t => (
            <button key={t.id} onClick={() => { setActive(t.label); scrollTo(t.id); }}
              style={{ padding:"6px 13px",borderRadius:100,border:"none",cursor:"pointer",background:active===t.label?"rgba(139,92,246,0.2)":"transparent",color:active===t.label?"#c4b5fd":"#6b7280",fontSize:13,fontWeight:600,fontFamily:"inherit",outline:active===t.label?"1px solid rgba(139,92,246,0.3)":"1px solid transparent",transition:"all 0.2s" }}>
              {t.id === "demo" ? "🎮 Demo" : t.label}
            </button>
          ))}
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:6 }}>
          {/* Platform links */}
          <a href="https://studox.eu" target="_blank" rel="noopener"
            style={{ padding:"7px 12px",borderRadius:100,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",color:"#9ca3af",fontSize:12,fontWeight:700,textDecoration:"none",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:4 }}
            className="md-show" >
            <span style={{fontSize:10}}>🌐</span> studox.eu
          </a>
          <a href={ORG_URL} target="_blank" rel="noopener"
            style={{ padding:"7px 12px",borderRadius:100,background:"rgba(244,63,94,0.1)",border:"1px solid rgba(244,63,94,0.25)",color:"#fda4af",fontSize:12,fontWeight:700,textDecoration:"none",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:4 }}
            className="md-show">
            <span>❤️</span> studox.org
          </a>
          <button onClick={() => { scrollTo("demo"); setActive("Demo"); }} style={{ padding:"7px 14px",borderRadius:100,background:"rgba(139,92,246,0.15)",border:"1px solid rgba(139,92,246,0.3)",color:"#c4b5fd",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }} className="md-hide">
            🎮 Demo
          </button>
          <a href={CORE_URL} style={{ padding:"7px 16px",borderRadius:100,background:"linear-gradient(135deg,#7c3aed,#0891b2)",color:"#fff",fontSize:13,fontWeight:700,textDecoration:"none",boxShadow:"0 0 16px rgba(139,92,246,0.3)",whiteSpace:"nowrap" }}>
            Zum System →
          </a>
          <button onClick={() => setMenuOpen(o=>!o)} className="md-hide" style={{ background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:10,padding:"8px",color:"#9ca3af",cursor:"pointer",display:"flex",flexDirection:"column",gap:4,width:38,height:38,alignItems:"center",justifyContent:"center" }}>
            <div style={{ width:16,height:1.5,background:menuOpen?"transparent":"#9ca3af",transition:"all 0.2s",transform:menuOpen?"rotate(45deg) translate(3px,3px)":"none" }}/>
            <div style={{ width:16,height:1.5,background:"#9ca3af",transition:"all 0.2s",transform:menuOpen?"rotate(-45deg)":"none" }}/>
            {!menuOpen && <div style={{ width:16,height:1.5,background:"#9ca3af" }}/>}
          </button>
        </div>
      </nav>
      {menuOpen && (
        <div style={{ position:"fixed",top:60,left:0,right:0,zIndex:99,background:"rgba(3,3,16,0.98)",backdropFilter:"blur(20px)",borderBottom:"1px solid rgba(139,92,246,0.15)",padding:"12px 20px 20px",animation:"fadeDown .2s ease" }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => { setActive(t.label); setMenuOpen(false); scrollTo(t.id); }}
              style={{ display:"block",width:"100%",padding:"14px 16px",borderRadius:14,background:active===t.label?"rgba(139,92,246,0.12)":"transparent",color:active===t.label?"#c4b5fd":"#9ca3af",fontSize:16,fontWeight:600,fontFamily:"inherit",border:active===t.label?"1px solid rgba(139,92,246,0.2)":"1px solid transparent",textAlign:"left",cursor:"pointer",marginBottom:4 }}>
              {t.id === "demo" ? "🎮 Demo erleben" : t.label}
            </button>
          ))}
          <div style={{ borderTop:"1px solid rgba(255,255,255,0.06)",marginTop:8,paddingTop:12,display:"flex",gap:8 }}>
            <a href="https://studox.eu" target="_blank" rel="noopener"
              style={{ flex:1,padding:"12px",borderRadius:12,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",color:"#9ca3af",fontSize:13,fontWeight:700,textDecoration:"none",textAlign:"center" }}>
              🌐 studox.eu
            </a>
            <a href={ORG_URL} target="_blank" rel="noopener"
              style={{ flex:1,padding:"12px",borderRadius:12,background:"rgba(244,63,94,0.08)",border:"1px solid rgba(244,63,94,0.2)",color:"#fda4af",fontSize:13,fontWeight:700,textDecoration:"none",textAlign:"center" }}>
              ❤️ studox.org
            </a>
          </div>
        </div>
      )}
    </>
  );
}

/* ─── Hero ──────────────────────────────────────────────────────────────────── */
function Hero({ onDemoClick }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { setTimeout(() => setVis(true), 80); }, []);
  return (
    <section style={{ minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"80px 24px 60px",textAlign:"center",position:"relative" }}>
      <div style={{ position:"absolute",top:"30%",left:"50%",transform:"translate(-50%,-50%)",width:700,height:700,background:"radial-gradient(circle,rgba(139,92,246,0.1) 0%,transparent 70%)",pointerEvents:"none" }}/>
      <div style={{ opacity:vis?1:0,transform:vis?"none":"translateY(30px)",transition:"all 0.8s cubic-bezier(0.34,1.56,0.64,1)" }}>
        <div style={{ display:"inline-flex",alignItems:"center",gap:8,padding:"6px 18px",borderRadius:100,marginBottom:24,background:"rgba(139,92,246,0.1)",border:"1px solid rgba(139,92,246,0.25)" }}>
          <span style={{ fontSize:12 }}>🇪🇺</span>
          <span style={{ color:"#c4b5fd",fontSize:12,fontWeight:700,letterSpacing:.8 }}>EUROPAS DIGITALE LERNREVOLUTION</span>
        </div>
        <h1 style={{ fontSize:"clamp(40px,7vw,80px)",fontWeight:900,lineHeight:1.05,letterSpacing:-2,marginBottom:20,background:"linear-gradient(135deg,#fff 0%,#c4b5fd 40%,#67e8f9 80%)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent" }}>
          Lernen neu<br/>erfunden.
        </h1>
        <p style={{ color:"#9ca3af",fontSize:"clamp(15px,2.5vw,19px)",maxWidth:560,margin:"0 auto 36px",lineHeight:1.65 }}>
          StudoX vereint Gamification, KI-gestütztes Lernen und Community in einem Ökosystem das Schüler, Lehrer und Institutionen verbindet.
        </p>
        <div style={{ display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap" }}>
          <button onClick={onDemoClick} style={{ padding:"14px 32px",borderRadius:16,background:"linear-gradient(135deg,#7c3aed,#0891b2)",color:"#fff",fontWeight:800,fontSize:15,border:"none",cursor:"pointer",fontFamily:"inherit",boxShadow:"0 0 40px rgba(139,92,246,0.45)",transition:"transform .2s" }}
            onMouseEnter={e=>e.target.style.transform="translateY(-2px) scale(1.02)"}
            onMouseLeave={e=>e.target.style.transform="none"}>
            🎮 Demo ausprobieren
          </button>
          <a href={CORE_URL} style={{ padding:"14px 32px",borderRadius:16,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.12)",color:"#9ca3af",fontWeight:600,fontSize:15,textDecoration:"none" }}>
            Zum System →
          </a>
        </div>
        <div style={{ display:"flex",gap:40,justifyContent:"center",marginTop:60,flexWrap:"wrap" }}>
          {[["3+","Apps im Ökosystem"],["🇪🇺","Pan-Europäisch"],["100%","Kostenlos für Schüler"]].map(([v,l]) => (
            <div key={l} style={{ textAlign:"center" }}>
              <p style={{ fontSize:28,fontWeight:900,color:"#fff",letterSpacing:-1 }}>{v}</p>
              <p style={{ fontSize:12,color:"#6b7280",fontWeight:500,marginTop:4 }}>{l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   DEMO — STUDOX FLOW (Interactive Quiz)
══════════════════════════════════════════════════════════════════════════════ */
const QUIZ = [
  { q:"Was ist 2³?", opts:["4","6","8","9"], correct:2, subject:"Mathematik", emoji:"🔢", color:"#8b5cf6" },
  { q:"Hauptstadt von Österreich?", opts:["Graz","Wien","Salzburg","Innsbruck"], correct:1, subject:"Geographie", emoji:"🌍", color:"#06b6d4" },
  { q:"Was ist H₂O gemeinhin bekannt als?", opts:["Salz","Wasserstoff","Wasser","Helium"], correct:2, subject:"Chemie", emoji:"⚗️", color:"#10b981" },
  { q:"Wer schrieb 'Faust'?", opts:["Schiller","Kafka","Goethe","Mann"], correct:2, subject:"Literatur", emoji:"📚", color:"#f97316" },
];

function FlowDemo() {
  const [phase, setPhase]           = useState("idle");
  const [qIdx, setQIdx]             = useState(0);
  const [selected, setSelected]     = useState(null);
  const [answered, setAnswered]     = useState(false);
  const [xp, setXp]                 = useState(240);
  const [level, setLevel]           = useState(7);
  const [streak, setStreak]         = useState(0);
  const [combo, setCombo]           = useState(1);
  const [results, setResults]       = useState([]);
  const [xpPops, setXpPops]         = useState([]);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [xpBarAnim, setXpBarAnim]   = useState(false);
  const [wrongAnim, setWrongAnim]   = useState(false);

  const MAX_XP = 300;
  const xpPct  = Math.min((xp / MAX_XP) * 100, 100);

  const addXpPop = useCallback((amount) => {
    const id = Date.now() + Math.random();
    setXpPops(p => [...p, { id, amount }]);
    setTimeout(() => setXpPops(p => p.filter(x => x.id !== id)), 1000);
  }, []);

  const handleAnswer = (idx) => {
    if (answered) return;
    setSelected(idx);
    setAnswered(true);

    const q        = QUIZ[qIdx];
    const isRight  = idx === q.correct;
    const newStreak = isRight ? streak + 1 : 0;
    const newCombo  = isRight ? Math.min(combo + (newStreak >= 3 ? 0.5 : 0), 3) : 1;
    const xpGain    = isRight ? Math.round(25 * newCombo) : 0;
    const newXp     = xp + xpGain;

    setStreak(newStreak);
    setCombo(newCombo);
    setResults(r => [...r, { correct: isRight, xpGained: xpGain, idx: qIdx }]);

    if (isRight) {
      addXpPop(xpGain);
      setXpBarAnim(true);
      setTimeout(() => setXpBarAnim(false), 600);
      if (newXp >= MAX_XP) {
        setTimeout(() => { setShowLevelUp(true); setLevel(l => l + 1); }, 500);
        setTimeout(() => setShowLevelUp(false), 2200);
      }
    } else {
      setWrongAnim(true);
      setTimeout(() => setWrongAnim(false), 600);
    }
    setXp(Math.min(newXp, MAX_XP + 20));
    setTimeout(() => {
      if (qIdx < QUIZ.length - 1) { setQIdx(i => i + 1); setSelected(null); setAnswered(false); }
      else setPhase("final");
    }, 1600);
  };

  const reset = () => { setPhase("idle"); setQIdx(0); setSelected(null); setAnswered(false); setXp(240); setLevel(7); setStreak(0); setCombo(1); setResults([]); setXpPops([]); };

  const q = QUIZ[qIdx];
  const totalXPGained = results.reduce((s, r) => s + r.xpGained, 0);
  const accuracy = results.length ? Math.round(results.filter(r => r.correct).length / results.length * 100) : 0;
  const ANSWER_LABELS = ["A","B","C","D"];
  const ANSWER_COLORS = ["rgba(139,92,246,", "rgba(6,182,212,", "rgba(16,185,129,", "rgba(249,115,22,"];

  if (phase === "idle") return (
    <div style={{ display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",height:"100%",gap:20,padding:32,textAlign:"center" }}>
      <div style={{ fontSize:56,animation:"float 3s ease-in-out infinite" }}>🎓</div>
      <div>
        <p style={{ color:"#c4b5fd",fontWeight:900,fontSize:20,marginBottom:8 }}>StudoX Flow Quiz</p>
        <p style={{ color:"#6b7280",fontSize:14,lineHeight:1.5 }}>4 Fragen · XP · Streaks · Level-Up<br/>Erlebe gamifiziertes Lernen</p>
      </div>
      <div style={{ display:"flex",gap:12,flexWrap:"wrap",justifyContent:"center" }}>
        {QUIZ.map((q,i) => (
          <div key={i} style={{ padding:"6px 12px",borderRadius:100,background:`${q.color}18`,border:`1px solid ${q.color}35`,color:q.color,fontSize:12,fontWeight:700 }}>
            {q.emoji} {q.subject}
          </div>
        ))}
      </div>
      <button onClick={() => setPhase("playing")}
        style={{ padding:"14px 36px",borderRadius:16,background:"linear-gradient(135deg,#7c3aed,#06b6d4)",border:"none",color:"#fff",fontWeight:800,fontSize:15,cursor:"pointer",fontFamily:"inherit",boxShadow:"0 0 32px rgba(139,92,246,0.45)",transition:"transform .2s" }}
        onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px) scale(1.02)"}
        onMouseLeave={e=>e.currentTarget.style.transform="none"}>
        Quiz starten →
      </button>
    </div>
  );

  if (phase === "final") {
    const perfect = results.every(r => r.correct);
    return (
      <div style={{ display:"flex",flexDirection:"column",alignItems:"center",padding:"28px 24px",height:"100%",overflowY:"auto",animation:"demo-slide-in .4s ease" }}>
        <div style={{ fontSize:52,marginBottom:12,animation:"float 2s ease-in-out infinite" }}>{perfect?"🏆":accuracy>=50?"⭐":"📈"}</div>
        <p style={{ color:"#fff",fontWeight:900,fontSize:20,marginBottom:4 }}>{perfect?"Perfekt!":accuracy>=75?"Super gemacht!":accuracy>=50?"Gut versucht!":"Weiter üben!"}</p>
        <p style={{ color:"#6b7280",fontSize:13,marginBottom:20 }}>Quiz abgeschlossen</p>

        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,width:"100%",marginBottom:20 }}>
          {[
            { label:"XP verdient", value:`+${totalXPGained}`, color:"#c4b5fd", icon:"⚡" },
            { label:"Genauigkeit", value:`${accuracy}%`, color:"#67e8f9", icon:"🎯" },
            { label:"Streak",      value:results.filter(r=>r.correct).length+"x ✓", color:"#4ade80", icon:"🔥" },
            { label:"Level",       value:`${level}${level>7?" 🆙":""}`, color:"#fbbf24", icon:"📈" },
          ].map(s => (
            <div key={s.label} style={{ padding:"14px",borderRadius:14,background:`${s.color}10`,border:`1px solid ${s.color}22`,textAlign:"center" }}>
              <p style={{ fontSize:22,marginBottom:4 }}>{s.icon}</p>
              <p style={{ color:s.color,fontWeight:900,fontSize:18 }}>{s.value}</p>
              <p style={{ color:"#6b7280",fontSize:11,marginTop:2 }}>{s.label}</p>
            </div>
          ))}
        </div>

        {results.map((r,i) => (
          <div key={i} style={{ display:"flex",alignItems:"center",gap:10,width:"100%",padding:"8px 12px",borderRadius:12,marginBottom:6,background:r.correct?"rgba(34,197,94,0.06)":"rgba(239,68,68,0.06)",border:`1px solid ${r.correct?"rgba(34,197,94,0.2)":"rgba(239,68,68,0.15)"}` }}>
            <span style={{ fontSize:16 }}>{r.correct?"✅":"❌"}</span>
            <span style={{ color:"#9ca3af",fontSize:13,flex:1 }}>{QUIZ[r.idx].emoji} {QUIZ[r.idx].subject}</span>
            <span style={{ color:r.correct?"#4ade80":"#f87171",fontSize:13,fontWeight:700 }}>{r.correct?`+${r.xpGained} XP`:"±0 XP"}</span>
          </div>
        ))}

        <div style={{ display:"flex",gap:10,marginTop:16,width:"100%" }}>
          <button onClick={reset} style={{ flex:1,padding:"11px",borderRadius:14,background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",color:"#9ca3af",fontWeight:700,fontSize:14,cursor:"pointer",fontFamily:"inherit" }}>
            Nochmal
          </button>
          <a href={FLOW_URL} style={{ flex:2,padding:"11px",borderRadius:14,background:"linear-gradient(135deg,#7c3aed,#06b6d4)",color:"#fff",fontWeight:800,fontSize:14,textDecoration:"none",display:"flex",alignItems:"center",justifyContent:"center",gap:6 }}>
            Vollversion 🚀
          </a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display:"flex",flexDirection:"column",height:"100%",position:"relative",userSelect:"none" }}>
      {/* XP pop-ups */}
      {xpPops.map(p => (
        <div key={p.id} style={{ position:"absolute",top:"18%",left:"50%",transform:"translateX(-50%)",zIndex:20,pointerEvents:"none",animation:"xp-pop .9s ease forwards",fontWeight:900,fontSize:17,color:"#fbbf24",textShadow:"0 0 12px rgba(251,191,36,.6)",whiteSpace:"nowrap" }}>
          +{p.amount} XP ⚡
        </div>
      ))}

      {/* Level-up banner */}
      {showLevelUp && (
        <div style={{ position:"absolute",inset:0,zIndex:30,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,0.65)",backdropFilter:"blur(6px)",borderRadius:20,pointerEvents:"none" }}>
          <div style={{ textAlign:"center",animation:"level-up-in .5s cubic-bezier(.34,1.56,.64,1)" }}>
            <div style={{ fontSize:60,marginBottom:8 }}>🏆</div>
            <p style={{ color:"#fbbf24",fontWeight:900,fontSize:26,letterSpacing:-1 }}>LEVEL UP!</p>
            <p style={{ color:"#fff",fontWeight:800,fontSize:18,marginTop:4 }}>Level {level} erreicht!</p>
            <div style={{ display:"flex",gap:8,justifyContent:"center",marginTop:12 }}>
              {["⭐","✨","🌟"].map((s,i) => <span key={i} style={{ fontSize:22,animation:`streak-pop .4s ease ${i*0.1}s both` }}>{s}</span>)}
            </div>
          </div>
        </div>
      )}

      {/* HUD */}
      <div style={{ padding:"14px 16px 10px",borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8 }}>
          <div style={{ display:"flex",alignItems:"center",gap:6 }}>
            <div style={{ display:"flex",alignItems:"center",gap:5,padding:"3px 10px",borderRadius:100,background:"rgba(251,191,36,0.12)",border:"1px solid rgba(251,191,36,0.3)" }}>
              <span style={{ fontSize:13 }}>🔥</span>
              <span style={{ color:"#fbbf24",fontWeight:900,fontSize:14,animation:streak>0?"streak-pop .3s ease":"none" }}>{streak}</span>
            </div>
            {combo > 1 && (
              <div style={{ display:"flex",alignItems:"center",gap:4,padding:"3px 8px",borderRadius:100,background:"rgba(234,179,8,0.15)",border:"1px solid rgba(234,179,8,0.3)",animation:"combo-flash .5s ease infinite" }}>
                <span style={{ color:"#eab308",fontWeight:900,fontSize:12 }}>×{combo.toFixed(1)} COMBO</span>
              </div>
            )}
          </div>
          <div style={{ display:"flex",alignItems:"center",gap:6 }}>
            <span style={{ color:"#6b7280",fontSize:12,fontWeight:600 }}>LVL {level}</span>
            <span style={{ color:"#a78bfa",fontWeight:700,fontSize:13 }}>{xp}/{MAX_XP} XP</span>
          </div>
        </div>
        {/* XP Bar */}
        <div style={{ height:6,borderRadius:99,background:"rgba(255,255,255,0.06)",overflow:"hidden",position:"relative" }}>
          <div style={{ position:"absolute",left:0,top:0,height:"100%",borderRadius:99,background:"linear-gradient(90deg,#7c3aed,#06b6d4)",width:`${xpPct}%`,transition:xpBarAnim?"width 0.4s cubic-bezier(.16,1,.3,1)":"width 0.6s ease",boxShadow:xpBarAnim?"0 0 8px rgba(139,92,246,0.8)":"none" }}/>
        </div>
      </div>

      {/* Question */}
      <div style={{ flex:1,padding:"16px 16px 12px",display:"flex",flexDirection:"column",gap:12,overflowY:"auto" }}>
        <div>
          <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:10 }}>
            <span style={{ padding:"3px 10px",borderRadius:100,background:`${q.color}18`,border:`1px solid ${q.color}30`,color:q.color,fontSize:11,fontWeight:700 }}>{q.emoji} {q.subject}</span>
            <span style={{ color:"#374151",fontSize:11 }}>Frage {qIdx+1}/{QUIZ.length}</span>
          </div>
          <p style={{ color:"#fff",fontWeight:800,fontSize:"clamp(15px,4vw,18px)",lineHeight:1.4,animation:"demo-slide-in .3s ease" }}>{q.q}</p>
        </div>

        {/* Answer grid */}
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginTop:4 }}>
          {q.opts.map((opt,i) => {
            const isSelected = selected === i;
            const isCorrect  = i === q.correct;
            let bg    = `${ANSWER_COLORS[i]}0.08)`;
            let border= `${ANSWER_COLORS[i]}0.25)`;
            let color = "#9ca3af";
            let anim  = undefined;
            if (answered) {
              if (isCorrect) { bg=`${ANSWER_COLORS[i]}0.22)`; border=`${ANSWER_COLORS[i]}0.6)`; color="#fff"; anim="correct-glow .5s ease"; }
              else if (isSelected) { bg="rgba(239,68,68,0.12)"; border="rgba(239,68,68,0.4)"; color="#f87171"; anim=wrongAnim?"wrong-shake .4s ease":undefined; }
            } else if (!answered) {
              bg=`${ANSWER_COLORS[i]}0.06)`; color="#d1d5db";
            }
            return (
              <button key={i} onClick={() => handleAnswer(i)} disabled={answered}
                style={{ padding:"13px 10px",borderRadius:14,background:bg,border:`1.5px solid ${border}`,color,fontWeight:700,fontSize:"clamp(13px,3vw,15px)",cursor:answered?"default":"pointer",fontFamily:"inherit",textAlign:"left",display:"flex",alignItems:"center",gap:8,transition:"all .2s",animation:anim,outline:"none",position:"relative",overflow:"hidden" }}
                onMouseEnter={e=>{ if(!answered){e.currentTarget.style.transform="scale(1.03)";e.currentTarget.style.borderColor=`${ANSWER_COLORS[i]}0.5)`;} }}
                onMouseLeave={e=>{ if(!answered){e.currentTarget.style.transform="none";e.currentTarget.style.borderColor=`${ANSWER_COLORS[i]}0.25)`;} }}>
                <span style={{ width:22,height:22,borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",background:`${ANSWER_COLORS[i]}0.2)`,color,fontSize:11,fontWeight:900,flexShrink:0 }}>
                  {ANSWER_LABELS[i]}
                </span>
                {opt}
                {answered && isCorrect && <span style={{ position:"absolute",right:10,fontSize:14 }}>✓</span>}
              </button>
            );
          })}
        </div>

        {/* Progress dots */}
        <div style={{ display:"flex",gap:6,justifyContent:"center",marginTop:"auto",paddingTop:4 }}>
          {QUIZ.map((_,i) => (
            <div key={i} style={{ width:i===qIdx?20:8,height:8,borderRadius:99,transition:"width .3s ease",background:i<qIdx?"#8b5cf6":i===qIdx?"linear-gradient(90deg,#8b5cf6,#06b6d4)":"rgba(255,255,255,0.1)",boxShadow:i===qIdx?"0 0 8px rgba(139,92,246,0.6)":"none" }}/>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   DEMO — OFFLINE CLUBS (Club Browser)
══════════════════════════════════════════════════════════════════════════════ */
const CLUBS_DATA = [
  { id:1, name:"Mathe-Ninjas Wien", subject:"Mathematik", emoji:"🔢", color:"#8b5cf6", members:12, distance:"0.8 km", next:"Heute, 18:00", online:3, activity:"Lisa hat eine Aufgabe gelöst", avatars:["LM","TK","AS","MP","JR","BW"] },
  { id:2, name:"English Speakers",  subject:"Englisch",    emoji:"🇬🇧", color:"#06b6d4", members:8,  distance:"1.2 km", next:"Mo, 16:30",     online:2, activity:"Ben: 'Anyone up for vocab practice?'", avatars:["BH","SK","MR","AN","PL","CZ"] },
  { id:3, name:"Chemie-Labor 12b",  subject:"Chemie",      emoji:"⚗️", color:"#10b981", members:6,  distance:"2.1 km", next:"Di, 17:00",      online:1, activity:"Neue Session geplant", avatars:["FW","KL","IM","RS","TN","AV"] },
  { id:4, name:"Geschichte Crew",   subject:"Geschichte",  emoji:"📜", color:"#f97316", members:15, distance:"0.4 km", next:"Morgen, 15:00",  online:5, activity:"Max: '3 Tage bis zur Schularbeit!'", avatars:["MO","SK","LR","BF","AK","CM"] },
];

function ClubsDemo() {
  const [view, setView]       = useState("list"); // list | detail
  const [selected, setSelected] = useState(null);
  const [joined, setJoined]   = useState(new Set());
  const [joinAnim, setJoinAnim] = useState(null);
  const [filter, setFilter]   = useState("");
  const [typingDot, setTypingDot] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTypingDot(d => (d + 1) % 3), 500);
    return () => clearInterval(t);
  }, []);

  const handleJoin = (id, e) => {
    e.stopPropagation();
    setJoinAnim(id);
    setTimeout(() => { setJoined(s => new Set([...s, id])); setJoinAnim(null); }, 400);
  };

  const visible = CLUBS_DATA.filter(c =>
    !filter || c.name.toLowerCase().includes(filter.toLowerCase()) || c.subject.toLowerCase().includes(filter.toLowerCase())
  );

  if (view === "detail" && selected) {
    const c = selected;
    const isJoined = joined.has(c.id);
    return (
      <div style={{ display:"flex",flexDirection:"column",height:"100%",animation:"demo-slide-in .3s ease" }}>
        {/* Header */}
        <div style={{ padding:"14px 16px",borderBottom:"1px solid rgba(255,255,255,0.06)",display:"flex",alignItems:"center",gap:10 }}>
          <button onClick={() => { setView("list"); setSelected(null); }} style={{ background:"rgba(255,255,255,0.06)",border:"none",borderRadius:10,width:32,height:32,color:"#9ca3af",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0 }}>←</button>
          <div>
            <p style={{ color:"#fff",fontWeight:800,fontSize:16 }}>{c.emoji} {c.name}</p>
            <p style={{ color:c.color,fontSize:12,fontWeight:600 }}>{c.subject} · {c.distance}</p>
          </div>
        </div>

        <div style={{ flex:1,overflowY:"auto",padding:"16px" }}>
          {/* Stats row */}
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:16 }}>
            {[["👥",c.members,"Mitglieder"],[`🟢`,c.online,"Online"],["📅","Next","Session"]].map(([icon,val,label],i) => (
              <div key={i} style={{ padding:"10px 8px",borderRadius:12,background:`${c.color}10`,border:`1px solid ${c.color}20`,textAlign:"center" }}>
                <p style={{ fontSize:16,marginBottom:2 }}>{icon}</p>
                <p style={{ color:"#fff",fontWeight:800,fontSize:16 }}>{val}</p>
                <p style={{ color:"#6b7280",fontSize:10,marginTop:1 }}>{label}</p>
              </div>
            ))}
          </div>

          {/* Member avatars */}
          <div style={{ marginBottom:16 }}>
            <p style={{ color:"#6b7280",fontSize:11,fontWeight:700,letterSpacing:.8,textTransform:"uppercase",marginBottom:10 }}>Mitglieder</p>
            <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
              {c.avatars.map((av,i) => (
                <div key={i} style={{ width:36,height:36,borderRadius:"50%",background:`linear-gradient(135deg,${c.color}60,${c.color}30)`,border:`1.5px solid ${c.color}40`,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:11,fontWeight:800 }}>
                  {av}
                </div>
              ))}
              {c.members > c.avatars.length && <div style={{ width:36,height:36,borderRadius:"50%",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",display:"flex",alignItems:"center",justifyContent:"center",color:"#6b7280",fontSize:11,fontWeight:700 }}>+{c.members-c.avatars.length}</div>}
            </div>
          </div>

          {/* Activity feed */}
          <div style={{ marginBottom:16 }}>
            <p style={{ color:"#6b7280",fontSize:11,fontWeight:700,letterSpacing:.8,textTransform:"uppercase",marginBottom:10 }}>Aktivität</p>
            <div style={{ padding:"12px",borderRadius:14,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)" }}>
              <p style={{ color:"#9ca3af",fontSize:13,lineHeight:1.5 }}>💬 {c.activity}</p>
              <div style={{ display:"flex",gap:4,marginTop:8,alignItems:"center" }}>
                {[0,1,2].map(i => (
                  <div key={i} style={{ width:6,height:6,borderRadius:"50%",background:`${c.color}80`,animation:`pulse-dot 1s ease ${i*0.2}s infinite`,opacity:typingDot===i?1:0.4 }}/>
                ))}
                <span style={{ color:"#4b5563",fontSize:11,marginLeft:4 }}>jemand schreibt…</span>
              </div>
            </div>
          </div>

          {/* Next session */}
          <div style={{ padding:"14px",borderRadius:14,background:`${c.color}10`,border:`1px solid ${c.color}25`,marginBottom:16 }}>
            <p style={{ color:c.color,fontWeight:700,fontSize:13,marginBottom:4 }}>📅 Nächste Session</p>
            <p style={{ color:"#fff",fontWeight:800,fontSize:18 }}>{c.next}</p>
          </div>

          {/* Join / Joined */}
          <button onClick={(e) => !isJoined && handleJoin(c.id, e)}
            style={{ width:"100%",padding:"14px",borderRadius:16,border:"none",fontWeight:800,fontSize:15,cursor:isJoined?"default":"pointer",fontFamily:"inherit",transition:"all .3s",
              background:isJoined?"rgba(16,185,129,0.15)":joinAnim===c.id?"rgba(255,255,255,0.1)":`linear-gradient(135deg,${c.color},${c.color}aa)`,
              color:isJoined?"#4ade80":"#fff",
              boxShadow:isJoined?"none":`0 0 24px ${c.color}40`,
              animation:isJoined?"join-success .4s ease":undefined,
              border:isJoined?"1px solid rgba(16,185,129,0.3)":"none",
            }}>
            {isJoined ? "✓ Beigetreten" : "Diesem Club beitreten →"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display:"flex",flexDirection:"column",height:"100%" }}>
      {/* Search bar */}
      <div style={{ padding:"14px 16px 10px",borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ position:"relative" }}>
          <span style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",fontSize:15,pointerEvents:"none" }}>🔍</span>
          <input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Clubs suchen…"
            style={{ width:"100%",padding:"9px 12px 9px 36px",borderRadius:14,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",color:"#fff",fontSize:14,fontFamily:"inherit",outline:"none" }}/>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:6,marginTop:8 }}>
          <div style={{ width:7,height:7,borderRadius:"50%",background:"#4ade80",boxShadow:"0 0 6px #4ade80",animation:"pulse-dot 1.5s ease infinite" }}/>
          <p style={{ color:"#6b7280",fontSize:12 }}>Wien · 4 Clubs in deiner Nähe</p>
        </div>
      </div>

      {/* Club list */}
      <div style={{ flex:1,overflowY:"auto",padding:12,display:"flex",flexDirection:"column",gap:10 }}>
        {visible.map((c,i) => {
          const isJoined = joined.has(c.id);
          return (
            <div key={c.id} onClick={() => { setSelected(c); setView("detail"); }}
              style={{ borderRadius:16,border:`1px solid ${c.color}22`,background:`radial-gradient(ellipse at 0% 0%,${c.color}10 0%,rgba(5,5,18,.9) 70%)`,cursor:"pointer",transition:"all .2s",animation:`card-in .35s ease ${i*80}ms both`,overflow:"hidden" }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=`${c.color}45`;e.currentTarget.style.transform="translateY(-2px)";}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=`${c.color}22`;e.currentTarget.style.transform="none";}}>
              <div style={{ height:2,background:`linear-gradient(90deg,transparent,${c.color},transparent)`,opacity:.6 }}/>
              <div style={{ padding:"14px" }}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8 }}>
                  <div style={{ display:"flex",gap:10,alignItems:"center" }}>
                    <div style={{ width:40,height:40,borderRadius:12,background:`${c.color}20`,border:`1px solid ${c.color}30`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0 }}>{c.emoji}</div>
                    <div>
                      <p style={{ color:"#fff",fontWeight:800,fontSize:14,lineHeight:1.2 }}>{c.name}</p>
                      <p style={{ color:c.color,fontSize:12,fontWeight:600 }}>{c.subject}</p>
                    </div>
                  </div>
                  <button onClick={(e) => handleJoin(c.id, e)}
                    style={{ padding:"5px 14px",borderRadius:100,border:`1px solid ${isJoined?"rgba(34,197,94,0.4)":c.color+"50"}`,background:isJoined?"rgba(34,197,94,0.1)":`${c.color}12`,color:isJoined?"#4ade80":c.color,fontWeight:700,fontSize:12,cursor:isJoined?"default":"pointer",fontFamily:"inherit",flexShrink:0,transition:"all .2s",animation:joinAnim===c.id?"streak-pop .3s ease":undefined }}>
                    {isJoined?"✓ Dabei":"+ Join"}
                  </button>
                </div>
                <div style={{ display:"flex",gap:12,fontSize:12,color:"#6b7280" }}>
                  <span>👥 {c.members}</span>
                  <span style={{ color:"#4ade80" }}>🟢 {c.online} online</span>
                  <span>📍 {c.distance}</span>
                  <span style={{ marginLeft:"auto",color:c.color,fontWeight:600 }}>→</span>
                </div>
              </div>
            </div>
          );
        })}
        {visible.length === 0 && <div style={{ textAlign:"center",padding:32,color:"#4b5563" }}>Kein Club gefunden</div>}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   DEMO SECTION WRAPPER
══════════════════════════════════════════════════════════════════════════════ */
function DemoSection() {
  const [platform, setPlatform] = useState("flow");
  const [vis, setVis]           = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); io.disconnect(); } }, { threshold:.1 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section id="demo" ref={ref} style={{ padding:"100px 24px 80px",maxWidth:1100,margin:"0 auto" }}>
      <div style={{ opacity:vis?1:0,transform:vis?"none":"translateY(40px)",transition:"all .9s cubic-bezier(.34,1.2,.64,1)" }}>

        {/* Section header */}
        <div style={{ textAlign:"center",marginBottom:48 }}>
          <div style={{ display:"inline-flex",alignItems:"center",gap:8,padding:"6px 20px",borderRadius:100,marginBottom:20,background:"rgba(139,92,246,0.1)",border:"1px solid rgba(139,92,246,0.25)" }}>
            <span style={{ fontSize:14 }}>🎮</span>
            <span style={{ color:"#c4b5fd",fontSize:12,fontWeight:700,letterSpacing:.8 }}>LIVE INTERAKTIV — KEIN ACCOUNT NÖTIG</span>
          </div>
          <h2 style={{ fontSize:"clamp(30px,5.5vw,56px)",fontWeight:900,letterSpacing:-1.5,color:"#fff",lineHeight:1.1,marginBottom:16 }}>
            Erlebe StudoX<br/>
            <span style={{ background:"linear-gradient(135deg,#c4b5fd,#8b5cf6,#06b6d4)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent" }}>live in Aktion.</span>
          </h2>
          <p style={{ color:"#6b7280",fontSize:"clamp(14px,2vw,17px)",maxWidth:500,margin:"0 auto" }}>
            Teste die echten Features — keine Registrierung, kein Passwort. Einfach ausprobieren.
          </p>
        </div>

        {/* Platform selector */}
        <div style={{ display:"flex",justifyContent:"center",gap:12,marginBottom:32,flexWrap:"wrap" }}>
          {[
            { id:"flow",  label:"StudoX Flow",    emoji:"🎓", color:"#8b5cf6", desc:"Gamified Quiz" },
            { id:"clubs", label:"Offline Clubs",  emoji:"🏛️", color:"#10b981", desc:"Club Browser" },
          ].map(p => (
            <button key={p.id} onClick={() => setPlatform(p.id)}
              style={{ display:"flex",alignItems:"center",gap:12,padding:"14px 24px",borderRadius:18,border:`1.5px solid ${platform===p.id?p.color+"70":"rgba(255,255,255,0.08)"}`,background:platform===p.id?`${p.color}15`:"rgba(255,255,255,0.03)",cursor:"pointer",fontFamily:"inherit",transition:"all .25s",boxShadow:platform===p.id?`0 0 32px ${p.color}25`:"none" }}
              onMouseEnter={e=>{if(platform!==p.id){e.currentTarget.style.borderColor="rgba(255,255,255,0.15)";e.currentTarget.style.background="rgba(255,255,255,0.05)";}}}
              onMouseLeave={e=>{if(platform!==p.id){e.currentTarget.style.borderColor="rgba(255,255,255,0.08)";e.currentTarget.style.background="rgba(255,255,255,0.03)";}}} >
              <span style={{ fontSize:26 }}>{p.emoji}</span>
              <div style={{ textAlign:"left" }}>
                <p style={{ color:platform===p.id?p.color:"#9ca3af",fontWeight:800,fontSize:15,lineHeight:1.2 }}>{p.label}</p>
                <p style={{ color:"#4b5563",fontSize:12 }}>{p.desc}</p>
              </div>
              {platform===p.id && <div style={{ marginLeft:8,width:8,height:8,borderRadius:"50%",background:p.color,boxShadow:`0 0 8px ${p.color}`,animation:"pulse-dot 1.5s ease infinite" }}/>}
            </button>
          ))}
        </div>

        {/* Device frame */}
        <div style={{ maxWidth:480,margin:"0 auto",position:"relative" }}>
          {/* Glow behind frame */}
          <div style={{ position:"absolute",inset:"-20px",borderRadius:40,background:platform==="flow"?"radial-gradient(ellipse,rgba(139,92,246,0.18) 0%,transparent 70%)":"radial-gradient(ellipse,rgba(16,185,129,0.18) 0%,transparent 70%)",pointerEvents:"none",transition:"background .4s" }}/>

          {/* Browser chrome */}
          <div style={{ borderRadius:24,overflow:"hidden",border:"1px solid rgba(255,255,255,0.1)",boxShadow:"0 32px 80px rgba(0,0,0,0.7)",background:"#0d0d1a",position:"relative" }}>
            {/* Title bar */}
            <div style={{ display:"flex",alignItems:"center",gap:10,padding:"12px 16px",background:"rgba(255,255,255,0.03)",borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ display:"flex",gap:6 }}>
                {["#ef4444","#fbbf24","#4ade80"].map((c,i) => <div key={i} style={{ width:10,height:10,borderRadius:"50%",background:c,opacity:.7 }}/>)}
              </div>
              <div style={{ flex:1,display:"flex",alignItems:"center",justifyContent:"center" }}>
                <div style={{ padding:"4px 16px",borderRadius:8,background:"rgba(255,255,255,0.05)",display:"flex",alignItems:"center",gap:6 }}>
                  <div style={{ width:6,height:6,borderRadius:"50%",background:platform==="flow"?"#8b5cf6":"#10b981",boxShadow:`0 0 6px ${platform==="flow"?"#8b5cf6":"#10b981"}` }}/>
                  <span style={{ color:"#6b7280",fontSize:11,fontFamily:"monospace" }}>{platform==="flow"?"flow.studox.eu":"clubs.studox.eu"}</span>
                </div>
              </div>
            </div>

            {/* Demo content */}
            <div style={{ height:480,position:"relative",overflow:"hidden" }}>
              {platform === "flow" && <FlowDemo key="flow"/>}
              {platform === "clubs" && <ClubsDemo key="clubs"/>}
            </div>

            {/* Bottom bar */}
            <div style={{ padding:"10px 16px",background:"rgba(255,255,255,0.02)",borderTop:"1px solid rgba(255,255,255,0.05)",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
              <span style={{ color:"#374151",fontSize:11,fontFamily:"monospace" }}>StudoX OS v1.0 · Demo</span>
              <div style={{ display:"flex",gap:6,alignItems:"center" }}>
                <div style={{ width:5,height:5,borderRadius:"50%",background:"#4ade80",animation:"pulse-dot 1.5s ease infinite" }}/>
                <span style={{ color:"#374151",fontSize:11 }}>Live</span>
              </div>
            </div>
          </div>
        </div>

        {/* CTA below demo */}
        <div style={{ textAlign:"center",marginTop:36 }}>
          <p style={{ color:"#4b5563",fontSize:14,marginBottom:16 }}>
            Das war nur ein Bruchteil. Die echte Plattform hat hunderte Features.
          </p>
          <div style={{ display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap" }}>
            <a href={FLOW_URL} style={{ padding:"11px 24px",borderRadius:14,background:"rgba(139,92,246,0.15)",border:"1px solid rgba(139,92,246,0.35)",color:"#c4b5fd",fontWeight:700,fontSize:14,textDecoration:"none",transition:"all .2s" }}
              onMouseEnter={e=>{e.currentTarget.style.background="rgba(139,92,246,0.25)";e.currentTarget.style.transform="translateY(-2px)";}}
              onMouseLeave={e=>{e.currentTarget.style.background="rgba(139,92,246,0.15)";e.currentTarget.style.transform="none";}}>
              🎓 StudoX Flow vollständig
            </a>
            <a href={CLUBS_URL} style={{ padding:"11px 24px",borderRadius:14,background:"rgba(16,185,129,0.12)",border:"1px solid rgba(16,185,129,0.3)",color:"#6ee7b7",fontWeight:700,fontSize:14,textDecoration:"none",transition:"all .2s" }}
              onMouseEnter={e=>{e.currentTarget.style.background="rgba(16,185,129,0.22)";e.currentTarget.style.transform="translateY(-2px)";}}
              onMouseLeave={e=>{e.currentTarget.style.background="rgba(16,185,129,0.12)";e.currentTarget.style.transform="none";}}>
              🏛️ Offline Clubs starten
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Feature section ───────────────────────────────────────────────────────── */
function FeatureSection({ id, emoji, title, subtitle, color, features, cta }) {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); io.disconnect(); } }, { threshold:.15 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section id={id} ref={ref} style={{ padding:"100px 24px",maxWidth:1000,margin:"0 auto" }}>
      <div style={{ opacity:vis?1:0,transform:vis?"none":"translateY(40px)",transition:"all .8s cubic-bezier(.34,1.2,.64,1)" }}>
        <div style={{ display:"inline-flex",alignItems:"center",gap:8,padding:"5px 16px",borderRadius:100,marginBottom:20,background:`${color}15`,border:`1px solid ${color}35` }}>
          <span style={{ fontSize:14 }}>{emoji}</span>
          <span style={{ color,fontSize:12,fontWeight:700,letterSpacing:.8 }}>{subtitle}</span>
        </div>
        <h2 style={{ fontSize:"clamp(28px,5vw,52px)",fontWeight:900,letterSpacing:-1.5,color:"#fff",marginBottom:16,lineHeight:1.1 }}>{title}</h2>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:20,marginTop:40 }}>
          {features.map(f => (
            <div key={f.title} style={{ padding:"24px",borderRadius:20,background:`radial-gradient(ellipse at 0% 0%,${color}10 0%,rgba(5,5,18,.8) 70%)`,border:`1px solid ${color}20`,transition:"transform .25s,border-color .25s" }}
              onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.borderColor=`${color}40`;}}
              onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.borderColor=`${color}20`;}}>
              <div style={{ fontSize:28,marginBottom:12 }}>{f.icon}</div>
              <h3 style={{ color:"#fff",fontWeight:700,fontSize:15,marginBottom:8 }}>{f.title}</h3>
              <p style={{ color:"#6b7280",fontSize:13,lineHeight:1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
        <a href={CORE_URL} style={{ display:"inline-flex",alignItems:"center",gap:8,marginTop:36,padding:"12px 28px",borderRadius:14,background:`${color}20`,border:`1px solid ${color}40`,color,fontWeight:700,fontSize:14,textDecoration:"none",transition:"background .2s,transform .2s" }}
          onMouseEnter={e=>{e.currentTarget.style.background=`${color}30`;e.currentTarget.style.transform="translateY(-2px)";}}
          onMouseLeave={e=>{e.currentTarget.style.background=`${color}20`;e.currentTarget.style.transform="none";}}>
          {cta} →
        </a>
      </div>
    </section>
  );
}

/* ─── Apps overview ─────────────────────────────────────────────────────────── */
function AppsSection() {
  return (
    <section style={{ padding:"80px 24px",background:"rgba(255,255,255,0.015)",borderTop:"1px solid rgba(255,255,255,0.05)",borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
      <div style={{ maxWidth:1000,margin:"0 auto",textAlign:"center" }}>
        <h2 style={{ color:"#fff",fontWeight:900,fontSize:36,letterSpacing:-1,marginBottom:10 }}>Das StudoX Ökosystem</h2>
        <p style={{ color:"#6b7280",fontSize:15,marginBottom:48 }}>Drei spezialisierte Apps — ein zusammenhängendes Universum.</p>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:20 }}>
          {[
            { name:"StudoX Flow",  url:FLOW_URL,  color:"#8b5cf6", icon:"🎓", desc:"Vollständig gamifizierte Lernplattform. XP, Quests, Duelle und komplettes Schulmanagement.", status:"Live" },
            { name:"Offline Clubs",url:CLUBS_URL, color:"#10b981", icon:"🏛️", desc:"Lernclubs und Community. Studysessions, Aufgabenverteilung und Networking in deiner Nähe.", status:"Live" },
            { name:"StudoX Step",  url:"#",       color:"#f97316", icon:"🪜", desc:"Spielend lernen für Kinder. Lesen, Schreiben und Rechnen in einer magischen Abenteuerwelt.",  status:"Bald" },
          ].map(a => (
            <a key={a.name} href={a.url} style={{ textDecoration:"none" }}>
              <div style={{ padding:"28px 24px",borderRadius:24,cursor:"pointer",background:`radial-gradient(ellipse at 50% 0%,${a.color}12 0%,rgba(5,5,18,.9) 70%)`,border:`1px solid ${a.color}25`,transition:"transform .25s,border-color .25s,box-shadow .25s" }}
                onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-6px)";e.currentTarget.style.borderColor=`${a.color}50`;e.currentTarget.style.boxShadow=`0 0 40px ${a.color}15`;}}
                onMouseLeave={e=>{e.currentTarget.style.transform="none";e.currentTarget.style.borderColor=`${a.color}25`;e.currentTarget.style.boxShadow="none";}}>
                <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16 }}>
                  <span style={{ fontSize:36 }}>{a.icon}</span>
                  <span style={{ fontSize:10,fontWeight:700,padding:"3px 10px",borderRadius:100,background:a.status==="Live"?"rgba(16,185,129,0.15)":"rgba(249,115,22,0.15)",color:a.status==="Live"?"#10b981":"#f97316",border:`1px solid ${a.status==="Live"?"rgba(16,185,129,0.3)":"rgba(249,115,22,0.3)"}` }}>{a.status}</span>
                </div>
                <h3 style={{ color:"#fff",fontWeight:800,fontSize:17,marginBottom:10 }}>{a.name}</h3>
                <p style={{ color:"#6b7280",fontSize:13,lineHeight:1.6 }}>{a.desc}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Footer ────────────────────────────────────────────────────────────────── */
function Footer() {
  return (
    <footer style={{ padding:"60px 24px 40px",borderTop:"1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ maxWidth:1000,margin:"0 auto",display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:32 }}>
        <div>
          <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:12 }}>
            <div style={{ width:32,height:32,borderRadius:10,background:"linear-gradient(135deg,#7c3aed,#0891b2)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:900,fontSize:16 }}>S</div>
            <span style={{ color:"#fff",fontWeight:800,fontSize:16 }}>StudoX</span>
          </div>
          <p style={{ color:"#4b5563",fontSize:13,maxWidth:260,lineHeight:1.6 }}>Digitales Lernen. Neu definiert.<br/>Für Europa und die nächste Generation.</p>
        </div>
        <div style={{ display:"flex",gap:48,flexWrap:"wrap" }}>
          {[
            { title:"Produkte",    links:[["StudoX Flow",FLOW_URL],["Offline Clubs",CLUBS_URL],["StudoX Core",CORE_URL]] },
            { title:"Unternehmen", links:[["Über uns","#uber-uns"],["StudoX Impact",ORG_URL],["Kontakt","#kontakt"]] },
          ].map(col => (
            <div key={col.title}>
              <p style={{ color:"#fff",fontWeight:700,fontSize:13,marginBottom:12 }}>{col.title}</p>
              {col.links.map(([l,h]) => (
                <a key={l} href={h} style={{ display:"block",color:"#4b5563",fontSize:13,textDecoration:"none",marginBottom:8,transition:"color .2s" }}
                  onMouseEnter={e=>e.target.style.color="#9ca3af"} onMouseLeave={e=>e.target.style.color="#4b5563"}>{l}</a>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div style={{ maxWidth:1000,margin:"32px auto 0",paddingTop:24,borderTop:"1px solid rgba(255,255,255,0.05)",display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8 }}>
        <span style={{ color:"#374151",fontSize:12 }}>© 2026 StudoX. Alle Rechte vorbehalten.</span>
        <span style={{ color:"#374151",fontSize:12 }}>🇪🇺 Made in Europe · studox.eu · studox.info · studox.org</span>
      </div>
    </footer>
  );
}

/* ─── Root ──────────────────────────────────────────────────────────────────── */
export default function App() {
  const [activeTab, setActiveTab] = useState("Schulen");
  const demoRef = useRef(null);
  const scrollToDemo = () => { document.getElementById("demo")?.scrollIntoView({ behavior:"smooth" }); setActiveTab("Demo"); };

  return (
    <div style={{ minHeight:"100dvh",background:"#030310",color:"#fff",fontFamily:"'Inter Variable','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",overflowX:"hidden" }}>
      <style>{STYLES}</style>
      <Particles/>
      <div style={{ position:"fixed",inset:0,pointerEvents:"none",zIndex:0,backgroundImage:"linear-gradient(rgba(139,92,246,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(139,92,246,0.03) 1px,transparent 1px)",backgroundSize:"60px 60px" }}/>

      <div style={{ position:"relative",zIndex:1 }}>
        <Nav active={activeTab} setActive={setActiveTab}/>
        <Hero onDemoClick={scrollToDemo}/>
        <DemoSection ref={demoRef}/>
        <AppsSection/>

        <FeatureSection id="schulen" emoji="🏫" title="Für Schulen & Bildungseinrichtungen" subtitle="FÜR SCHULEN" color="#8b5cf6" features={[
          { icon:"🎯", title:"Klassenmanagement",   desc:"Erstelle Klassen, weise Schüler zu und verfolge Lernfortschritte in Echtzeit mit detaillierten Statistiken." },
          { icon:"📊", title:"Lehrpersonen-Dashboard", desc:"Quizzes erstellen, Fortschritte auswerten und Eltern informieren — alles in einem übersichtlichen Panel." },
          { icon:"🏆", title:"Gamified Lernen",      desc:"XP-Punkte, Ranglisten und Achievements motivieren Schüler nachhaltig und erhöhen die Lernbeteiligung." },
          { icon:"🔐", title:"StudoX-Codes",         desc:"Kein Passwort-Chaos: Zugangscodes pro Schüler, sicher und einfach zu verteilen via Admin-Dashboard." },
          { icon:"🌍", title:"Mehrsprachig",          desc:"StudoX unterstützt mehrere Sprachen und ist auf die Anforderungen europäischer Bildungssysteme ausgerichtet." },
          { icon:"💰", title:"Kostenlos für Schüler", desc:"StudoX ist und bleibt kostenlos für alle Lernenden. Bildung darf keine Frage des Geldes sein." },
        ]} cta="Schule jetzt registrieren"/>

        <FeatureSection id="privatpersonen" emoji="🎓" title="Für Privatpersonen & Selbstlernende" subtitle="FÜR PRIVATPERSONEN" color="#06b6d4" features={[
          { icon:"⚡", title:"Sofort loslegen",    desc:"Keinen Schulzugang? Kein Problem. Hol dir einen persönlichen Zugangscode und starte sofort." },
          { icon:"🏛️", title:"Lernclubs beitreten", desc:"Finde Lerngruppen in deiner Nähe, nimm an Studysessions teil oder gründe deinen eigenen Club." },
          { icon:"📈", title:"Eigenes Tempo",      desc:"Lerne wann und wie du willst. StudoX passt sich deinem Lernstil und Rhythmus an." },
          { icon:"🤝", title:"Community",          desc:"Verbinde dich mit anderen Lernenden, tausche Ressourcen aus und wachse gemeinsam." },
        ]} cta="Persönlichen Zugang holen"/>

        <FeatureSection id="institutionen" emoji="🏢" title="Für Institute & Organisationen" subtitle="FÜR INSTITUTIONEN" color="#10b981" features={[
          { icon:"🏗️", title:"White-Label Ready",  desc:"StudoX kann an das Branding deiner Einrichtung angepasst werden — für Nachhilfeinstitute, Jugendzentren und mehr." },
          { icon:"👥", title:"Bulk-Zugänge",        desc:"Erstelle hunderte Zugangscodes auf einmal und verwalte sie über ein übersichtliches Admin-Dashboard." },
          { icon:"📋", title:"Analytics",           desc:"Detaillierte Berichte über Nutzung, Lernfortschritt und Engagement — für interne Berichte und Förderanträge." },
          { icon:"🤲", title:"NGO-Förderung",       desc:"Als StudoX Impact unterstützen wir Bildungseinrichtungen in benachteiligten Regionen mit kostenlosen Lizenzen." },
        ]} cta="Institution registrieren"/>

        <section id="uber-uns" style={{ padding:"100px 24px",maxWidth:800,margin:"0 auto",textAlign:"center" }}>
          <div style={{ display:"inline-flex",alignItems:"center",gap:8,padding:"5px 16px",borderRadius:100,marginBottom:20,background:"rgba(139,92,246,0.1)",border:"1px solid rgba(139,92,246,0.25)" }}>
            <span style={{ fontSize:14 }}>✨</span><span style={{ color:"#c4b5fd",fontSize:12,fontWeight:700,letterSpacing:.8 }}>ÜBER UNS</span>
          </div>
          <h2 style={{ fontSize:"clamp(28px,5vw,52px)",fontWeight:900,letterSpacing:-1.5,color:"#fff",marginBottom:20,lineHeight:1.1 }}>
            Wir glauben,<br/>Bildung verändert Welten.
          </h2>
          <p style={{ color:"#9ca3af",fontSize:16,lineHeight:1.75,marginBottom:20 }}>
            StudoX entstand aus dem einfachen Gedanken: Lernen muss Spaß machen, zugänglich sein und die nächste Generation wirklich vorbereiten — nicht nur auf Prüfungen, sondern auf das Leben.
          </p>
          <p style={{ color:"#6b7280",fontSize:15,lineHeight:1.75,marginBottom:36 }}>
            Wir sind eine europaweite Initiative mit dem Ziel, digitales Lernen zur absoluten Normalität zu machen. Die gemeinnützige Organisation <strong style={{ color:"#93c5fd" }}>StudoX Impact</strong> reinvestiert jeden Cent in die Weiterentwicklung der Plattform und Bildungsprojekte in ganz Europa.
          </p>
          <div style={{ display:"flex",gap:14,justifyContent:"center",flexWrap:"wrap" }}>
            <a href={ORG_URL} style={{ padding:"12px 28px",borderRadius:14,background:"rgba(59,130,246,0.12)",border:"1px solid rgba(59,130,246,0.3)",color:"#93c5fd",fontWeight:700,fontSize:14,textDecoration:"none" }}>
              💙 StudoX Impact — Spenden & Mitmachen
            </a>
            <a href={CORE_URL} style={{ padding:"12px 28px",borderRadius:14,background:"linear-gradient(135deg,#7c3aed,#0891b2)",color:"#fff",fontWeight:700,fontSize:14,textDecoration:"none" }}>
              Jetzt starten →
            </a>
          </div>
        </section>

        <Footer/>
      </div>
    </div>
  );
}
