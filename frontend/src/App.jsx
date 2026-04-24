import { useState, useRef, useEffect, useCallback } from "react";

/* ─── GOOGLE FONTS ───────────────────────────────────────────────────── */
const FontLink = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@300;400;500;600&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg:       #060b14;
      --surface:  #0d1628;
      --border:   rgba(0,212,255,0.15);
      --cyan:     #00d4ff;
      --cyan-dim: rgba(0,212,255,0.12);
      --amber:    #ffaa00;
      --green:    #00ff9d;
      --red:      #ff4d6d;
      --text:     #e2eaf5;
      --muted:    #6b7fa3;
      --glow:     0 0 24px rgba(0,212,255,0.25);
    }

    body { background: var(--bg); color: var(--text); font-family: 'JetBrains Mono', monospace; }

    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: var(--bg); }
    ::-webkit-scrollbar-thumb { background: var(--cyan); border-radius: 2px; }

    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0.4; }
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    @keyframes scanline {
      0%   { top: -10%; }
      100% { top: 110%; }
    }
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50%       { opacity: 0; }
    }
    @keyframes progressArc {
      from { stroke-dashoffset: 565; }
    }
    @keyframes slideIn {
      from { opacity: 0; transform: translateX(-12px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    @keyframes countUp {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50%       { transform: translateY(-6px); }
    }
  `}</style>
);

/* ─── CONSTANTS ──────────────────────────────────────────────────────── */
const JOB_ROLES = [
  "Data Scientist","Machine Learning Engineer","Frontend Developer",
  "Backend Developer","Full Stack Developer","DevOps Engineer",
  "Cloud Architect","Cybersecurity Analyst","Mobile Developer (React Native)",
  "AI/LLM Engineer","Product Manager","Data Analyst","Blockchain Developer",
  "Game Developer","Embedded Systems Engineer",
];

const DEGREES = [
  "B.Tech / B.E. – Computer Science",
  "B.Tech / B.E. – Information Technology",
  "B.Tech / B.E. – Electronics & Communication",
  "B.Sc Computer Science",
  "BCA / MCA",
  "M.Tech / M.E.",
  "MBA – Tech / Product",
  "Self-Taught / Bootcamp Graduate",
  "Other",
];

/* ─── SMALL HELPERS ──────────────────────────────────────────────────── */
const Glow = ({ color = "var(--cyan)", size = 120, x = 50, y = 50 }) => (
  <div style={{
    position:"absolute", pointerEvents:"none",
    width: size, height: size,
    borderRadius: "50%",
    background: color,
    filter: "blur(60px)",
    opacity: 0.18,
    left: `${x}%`, top: `${y}%`,
    transform: "translate(-50%,-50%)",
  }} />
);

const GridBg = () => (
  <div style={{
    position:"fixed", inset:0, pointerEvents:"none", zIndex:0,
    backgroundImage:`
      linear-gradient(rgba(0,212,255,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,212,255,0.04) 1px, transparent 1px)`,
    backgroundSize:"48px 48px",
  }} />
);

const Tag = ({ label, onRemove, color = "var(--cyan)" }) => (
  <span style={{
    display:"inline-flex", alignItems:"center", gap:6,
    background:`rgba(0,212,255,0.1)`, border:`1px solid ${color}44`,
    borderRadius:4, padding:"3px 10px 3px 10px",
    fontSize:12, color, fontFamily:"'JetBrains Mono',monospace",
    animation:"fadeUp .2s ease",
  }}>
    {label}
    {onRemove && (
      <button onClick={onRemove} style={{
        background:"none", border:"none", cursor:"pointer",
        color, fontSize:14, lineHeight:1, padding:0,
      }}>×</button>
    )}
  </span>
);

const Badge = ({ children, color = "var(--cyan)" }) => (
  <span style={{
    background:`${color}18`, border:`1px solid ${color}44`,
    borderRadius:3, padding:"2px 8px", fontSize:11,
    color, fontFamily:"'JetBrains Mono',monospace",
  }}>{children}</span>
);

/* ─── SKILL TAG INPUT ────────────────────────────────────────────────── */
function SkillTagInput({ value, onChange, placeholder }) {
  const [input, setInput] = useState("");
  const addTag = (raw) => {
    const tag = raw.trim();
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setInput("");
  };
  const handleKey = (e) => {
    if (["Enter","Tab",","].includes(e.key)) {
      e.preventDefault();
      addTag(input);
    } else if (e.key === "Backspace" && !input && value.length) {
      onChange(value.slice(0, -1));
    }
  };
  return (
    <div style={{
      display:"flex", flexWrap:"wrap", gap:8, alignItems:"center",
      background:"var(--surface)", border:"1px solid var(--border)",
      borderRadius:8, padding:"10px 12px", minHeight:54,
    }}>
      {value.map(t => (
        <Tag key={t} label={t} onRemove={() => onChange(value.filter(x => x !== t))} />
      ))}
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={handleKey}
        onBlur={() => input && addTag(input)}
        placeholder={value.length ? "" : placeholder}
        style={{
          flex:1, minWidth:120, background:"none", border:"none",
          outline:"none", color:"var(--text)", fontSize:13,
          fontFamily:"'JetBrains Mono',monospace",
        }}
      />
    </div>
  );
}

/* ─── SELECT ─────────────────────────────────────────────────────────── */
function Select({ value, onChange, options, placeholder }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        width:"100%", background:"var(--surface)",
        border:"1px solid var(--border)", borderRadius:8,
        padding:"12px 16px", color: value ? "var(--text)" : "var(--muted)",
        fontSize:13, fontFamily:"'JetBrains Mono',monospace",
        outline:"none", cursor:"pointer",
        appearance:"none",
        backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%2300d4ff' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
        backgroundRepeat:"no-repeat",
        backgroundPosition:"right 14px center",
        paddingRight:36,
      }}
    >
      <option value="" disabled>{placeholder}</option>
      {options.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

/* ─── CIRCULAR PROGRESS ──────────────────────────────────────────────── */
function CircularProgress({ pct, size = 160, label }) {
  const r = 70;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  const color = pct >= 75 ? "var(--green)" : pct >= 50 ? "var(--amber)" : "var(--red)";
  return (
    <div style={{ position:"relative", width:size, height:size, flexShrink:0 }}>
      <svg width={size} height={size} viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10"/>
        <circle
          cx="80" cy="80" r={r}
          fill="none" stroke={color} strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 80 80)"
          style={{ transition:"stroke-dashoffset 1.5s cubic-bezier(.4,0,.2,1)", filter:`drop-shadow(0 0 8px ${color})` }}
        />
        <text x="80" y="75" textAnchor="middle" fill={color}
          style={{ fontSize:28, fontFamily:"'Syne',sans-serif", fontWeight:800 }}>
          {pct}%
        </text>
        <text x="80" y="97" textAnchor="middle" fill="var(--muted)"
          style={{ fontSize:10, fontFamily:"'JetBrains Mono',monospace" }}>
          {label}
        </text>
      </svg>
    </div>
  );
}

/* ─── LOADING TERMINAL ───────────────────────────────────────────────── */
function AnalyzingScreen({ messages }) {
  const [visibleIdx, setVisibleIdx] = useState(0);
  const [dots, setDots] = useState("");
  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length >= 3 ? "" : d + "."), 400);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (visibleIdx < messages.length) {
      const t = setTimeout(() => setVisibleIdx(i => i+1), 900);
      return () => clearTimeout(t);
    }
  }, [visibleIdx, messages.length]);

  return (
    <div style={{
      display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
      minHeight:"60vh", gap:32, animation:"fadeUp .5s ease",
    }}>
      <div style={{ position:"relative" }}>
        <div style={{
          width:80, height:80, borderRadius:"50%",
          border:"2px solid var(--cyan)", borderTopColor:"transparent",
          animation:"spin 1s linear infinite",
        }}/>
        <div style={{
          position:"absolute", inset:10,
          width:60, height:60, borderRadius:"50%",
          border:"2px solid var(--amber)", borderBottomColor:"transparent",
          animation:"spin 1.5s linear infinite reverse",
        }}/>
      </div>
      <div style={{
        background:"var(--surface)", border:"1px solid var(--border)",
        borderRadius:12, padding:"24px 32px", width:"100%", maxWidth:480,
        fontFamily:"'JetBrains Mono',monospace", fontSize:12,
      }}>
        <div style={{ color:"var(--cyan)", marginBottom:16, fontSize:11 }}>
          ▶ SKILLBRIDGE_AI v2.0 — ANALYZING{dots}
        </div>
        {messages.slice(0, visibleIdx).map((m, i) => (
          <div key={i} style={{
            color: i === visibleIdx-1 ? "var(--text)" : "var(--muted)",
            marginBottom:6, animation:"slideIn .3s ease",
          }}>
            <span style={{ color:"var(--green)" }}>✓ </span>{m}
          </div>
        ))}
        {visibleIdx <= messages.length && (
          <div style={{ color:"var(--cyan)", marginTop:4 }}>
            <span style={{ animation:"blink 1s infinite" }}>█</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── ROADMAP ITEM ───────────────────────────────────────────────────── */
function RoadmapWeek({ week, title, tasks, resources, delay }) {
  return (
    <div style={{
      display:"flex", gap:16,
      animation:`slideIn .4s ease ${delay}ms both`,
    }}>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", flexShrink:0 }}>
        <div style={{
          width:36, height:36, borderRadius:"50%",
          background:"var(--surface)", border:"2px solid var(--cyan)",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:12, color:"var(--cyan)", fontWeight:600, flexShrink:0,
        }}>W{week}</div>
        <div style={{ width:2, flex:1, background:"var(--border)", minHeight:24 }}/>
      </div>
      <div style={{
        background:"var(--surface)", border:"1px solid var(--border)",
        borderRadius:10, padding:"14px 18px", marginBottom:12, flex:1,
      }}>
        <div style={{ color:"var(--text)", fontFamily:"'Syne',sans-serif", fontWeight:700, marginBottom:8, fontSize:14 }}>
          {title}
        </div>
        <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:10 }}>
          {tasks?.map((t, i) => (
            <Badge key={i} color="var(--cyan)">{t}</Badge>
          ))}
        </div>
        {resources?.length > 0 && (
          <div style={{ fontSize:11, color:"var(--muted)" }}>
            📚 {resources.join(" · ")}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── SKILL GAP CARD ─────────────────────────────────────────────────── */
function SkillGapCard({ skill, priority, reason, delay }) {
  const colorMap = { High:"var(--red)", Medium:"var(--amber)", Low:"var(--green)" };
  const color = colorMap[priority] || "var(--cyan)";
  return (
    <div style={{
      background:"var(--surface)", border:`1px solid ${color}30`,
      borderLeft:`3px solid ${color}`, borderRadius:8,
      padding:"12px 16px", display:"flex", alignItems:"flex-start", gap:12,
      animation:`slideIn .4s ease ${delay}ms both`,
    }}>
      <div style={{
        width:8, height:8, borderRadius:"50%",
        background:color, marginTop:5, flexShrink:0,
        boxShadow:`0 0 8px ${color}`,
      }}/>
      <div style={{ flex:1 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
          <span style={{ color:"var(--text)", fontSize:14, fontFamily:"'Syne',sans-serif", fontWeight:600 }}>{skill}</span>
          <Badge color={color}>{priority} Priority</Badge>
        </div>
        {reason && <div style={{ fontSize:11, color:"var(--muted)", lineHeight:1.5 }}>{reason}</div>}
      </div>
    </div>
  );
}

/* ─── COURSE CARD ────────────────────────────────────────────────────── */
function CourseCard({ name, platform, level, duration, url, delay }) {
  const levelColor = { Beginner:"var(--green)", Intermediate:"var(--amber)", Advanced:"var(--red)" }[level] || "var(--cyan)";
  return (
    <div style={{
      background:"var(--surface)", border:"1px solid var(--border)",
      borderRadius:10, padding:"14px 16px",
      animation:`slideIn .4s ease ${delay}ms both`,
    }}>
      <div style={{ color:"var(--text)", fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:13, marginBottom:6 }}>{name}</div>
      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:8 }}>
        <Badge color="var(--cyan)">{platform}</Badge>
        <Badge color={levelColor}>{level}</Badge>
        <Badge color="var(--muted)">{duration}</Badge>
      </div>
      {url && (
        <a href={url} target="_blank" rel="noreferrer" style={{
          fontSize:11, color:"var(--cyan)", textDecoration:"none",
        }}>→ Open Course</a>
      )}
    </div>
  );
}

/* ─── PROJECT CARD ───────────────────────────────────────────────────── */
function ProjectCard({ title, description, skills, difficulty, delay }) {
  const diffColor = { Easy:"var(--green)", Medium:"var(--amber)", Hard:"var(--red)" }[difficulty] || "var(--cyan)";
  return (
    <div style={{
      background:"var(--surface)", border:"1px solid var(--border)",
      borderRadius:10, padding:"14px 16px",
      animation:`slideIn .4s ease ${delay}ms both`,
    }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}>
        <div style={{ color:"var(--text)", fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:13 }}>🛠 {title}</div>
        <Badge color={diffColor}>{difficulty}</Badge>
      </div>
      <div style={{ fontSize:11, color:"var(--muted)", marginBottom:8, lineHeight:1.5 }}>{description}</div>
      <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
        {skills?.map((s, i) => <Badge key={i} color="var(--green)">{s}</Badge>)}
      </div>
    </div>
  );
}

/* ─── FILE UPLOADER ──────────────────────────────────────────────────── */
function FileUploader({ file, setFile }) {
  const ref = useRef();
  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && (f.type === "application/pdf" || f.type.startsWith("image/"))) setFile(f);
  };
  return (
    <div
      onDrop={handleDrop}
      onDragOver={e => e.preventDefault()}
      onClick={() => ref.current.click()}
      style={{
        border:`2px dashed ${file ? "var(--green)" : "var(--border)"}`,
        borderRadius:10, padding:"32px 24px", textAlign:"center",
        cursor:"pointer", transition:"border-color .2s",
        background: file ? "rgba(0,255,157,0.04)" : "transparent",
      }}
    >
      <input ref={ref} type="file" accept=".pdf,image/*" style={{ display:"none" }}
        onChange={e => e.target.files[0] && setFile(e.target.files[0])}
      />
      <div style={{ fontSize:32, marginBottom:8 }}>{file ? "📄" : "⬆️"}</div>
      {file
        ? <div style={{ color:"var(--green)", fontSize:13 }}>{file.name}</div>
        : <div>
            <div style={{ color:"var(--text)", fontSize:14, marginBottom:4 }}>Drop resume here or click to browse</div>
            <div style={{ color:"var(--muted)", fontSize:11 }}>PDF or image supported</div>
          </div>
      }
    </div>
  );
}

/* ─── MAIN DASHBOARD ─────────────────────────────────────────────────── */
function ResultsDashboard({ result, formData, onRetry }) {
  const { matchPercent, missingSkills, roadmap, courses, projects, jobInsights, strengths } = result;
  const [tab, setTab] = useState("overview");

  const tabs = [
    { id:"overview",  label:"Overview" },
    { id:"gaps",      label:"Skill Gaps" },
    { id:"roadmap",   label:"Roadmap" },
    { id:"courses",   label:"Courses" },
    { id:"projects",  label:"Projects" },
  ];

  return (
    <div style={{ animation:"fadeUp .5s ease" }}>
      {/* Hero Bar */}
      <div style={{
        background:"var(--surface)", border:"1px solid var(--border)",
        borderRadius:16, padding:"24px 28px", marginBottom:24,
        display:"flex", flexWrap:"wrap", gap:24, alignItems:"center",
        position:"relative", overflow:"hidden",
      }}>
        <Glow color="var(--cyan)" x={90} y={50} size={200}/>
        <CircularProgress pct={matchPercent} label="MATCH SCORE"/>
        <div style={{ flex:1, minWidth:220 }}>
          <div style={{ color:"var(--muted)", fontSize:11, marginBottom:4 }}>ANALYZING PROFILE FOR</div>
          <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, color:"var(--text)", marginBottom:6 }}>
            {formData.jobRole}
          </div>
          <div style={{ color:"var(--muted)", fontSize:12, marginBottom:12 }}>{formData.degree}</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {formData.skills.map(s => <Tag key={s} label={s}/>)}
          </div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:12, minWidth:180 }}>
          <Stat label="Skills You Have" value={formData.skills.length} color="var(--green)"/>
          <Stat label="Missing Skills" value={missingSkills?.length || 0} color="var(--red)"/>
          <Stat label="Weeks to Ready" value={roadmap?.length || 0} color="var(--amber)"/>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:"flex", gap:4, marginBottom:20, background:"var(--surface)", padding:4, borderRadius:10, border:"1px solid var(--border)" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex:1, padding:"8px 12px", borderRadius:7, border:"none",
            background: tab === t.id ? "var(--cyan)" : "transparent",
            color: tab === t.id ? "var(--bg)" : "var(--muted)",
            fontFamily:"'JetBrains Mono',monospace", fontSize:11, cursor:"pointer",
            fontWeight: tab === t.id ? 600 : 400, transition:"all .2s",
          }}>{t.label}</button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "overview" && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
          <Section title="💪 Your Strengths" color="var(--green)">
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {(strengths || []).map((s, i) => (
                <div key={i} style={{
                  display:"flex", alignItems:"center", gap:10, fontSize:13,
                  animation:`slideIn .3s ease ${i*80}ms both`,
                }}>
                  <span style={{ color:"var(--green)" }}>▸</span>
                  <span style={{ color:"var(--text)" }}>{s}</span>
                </div>
              ))}
            </div>
          </Section>
          <Section title="📊 Job Market Insights" color="var(--amber)">
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {(jobInsights || []).map((s, i) => (
                <div key={i} style={{
                  display:"flex", alignItems:"flex-start", gap:10, fontSize:12, lineHeight:1.5,
                  animation:`slideIn .3s ease ${i*80}ms both`,
                }}>
                  <span style={{ color:"var(--amber)", marginTop:2 }}>◆</span>
                  <span style={{ color:"var(--muted)" }}>{s}</span>
                </div>
              ))}
            </div>
          </Section>
          <Section title="🚨 Top Missing Skills" color="var(--red)" style={{ gridColumn:"1/-1" }}>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px,1fr))", gap:10 }}>
              {(missingSkills || []).slice(0,6).map((skill, i) => (
                <SkillGapCard key={i} {...skill} delay={i*60}/>
              ))}
            </div>
          </Section>
        </div>
      )}

      {tab === "gaps" && (
        <Section title="🔍 Complete Skill Gap Analysis" color="var(--red)">
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {(missingSkills || []).map((skill, i) => (
              <SkillGapCard key={i} {...skill} delay={i*50}/>
            ))}
          </div>
        </Section>
      )}

      {tab === "roadmap" && (
        <Section title="🗺 Weekly Learning Roadmap" color="var(--cyan)">
          <div style={{ paddingLeft:4 }}>
            {(roadmap || []).map((w, i) => (
              <RoadmapWeek key={i} week={i+1} {...w} delay={i*80}/>
            ))}
          </div>
        </Section>
      )}

      {tab === "courses" && (
        <Section title="🎓 Recommended Courses" color="var(--amber)">
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px,1fr))", gap:12 }}>
            {(courses || []).map((c, i) => <CourseCard key={i} {...c} delay={i*70}/>)}
          </div>
        </Section>
      )}

      {tab === "projects" && (
        <Section title="🛠 Practice Projects" color="var(--green)">
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px,1fr))", gap:12 }}>
            {(projects || []).map((p, i) => <ProjectCard key={i} {...p} delay={i*70}/>)}
          </div>
        </Section>
      )}

      <button onClick={onRetry} style={{
        marginTop:24, background:"transparent", border:"1px solid var(--border)",
        color:"var(--muted)", borderRadius:8, padding:"10px 20px",
        fontFamily:"'JetBrains Mono',monospace", fontSize:12, cursor:"pointer",
      }}>← Analyze Another Profile</button>
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div>
      <div style={{ color:"var(--muted)", fontSize:10, marginBottom:2 }}>{label}</div>
      <div style={{ color, fontSize:24, fontFamily:"'Syne',sans-serif", fontWeight:800 }}>{value}</div>
    </div>
  );
}

function Section({ title, color, children, style }) {
  return (
    <div style={{
      background:"var(--surface)", border:"1px solid var(--border)",
      borderRadius:12, padding:"20px 22px", ...style,
    }}>
      <div style={{
        fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700,
        color, marginBottom:16, display:"flex", alignItems:"center", gap:8,
      }}>
        {title}
      </div>
      {children}
    </div>
  );
}

/* ─── API CALL ───────────────────────────────────────────────────────── */
async function analyzeSkills({ skills, degree, jobRole, resumeBase64, resumeMimeType }) {
  const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/analyze";
  
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      skills,
      degree,
      jobRole,
      resumeBase64,
      resumeMimeType,
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to analyze skills. API responded with status " + res.status);
  }

  return await res.json();
}

/* ─── HERO ───────────────────────────────────────────────────────────── */
function Hero({ onStart }) {
  return (
    <div style={{
      display:"flex", flexDirection:"column", alignItems:"center",
      justifyContent:"center", minHeight:"80vh", textAlign:"center",
      animation:"fadeUp .8s ease", gap:24, position:"relative",
    }}>
      <Glow color="var(--cyan)" x={50} y={30} size={300}/>
      <Glow color="var(--amber)" x={20} y={70} size={200}/>

      <div style={{
        fontSize:12, letterSpacing:"0.3em", color:"var(--cyan)",
        fontFamily:"'JetBrains Mono',monospace",
      }}>▶ SKILLBRIDGE AI v2.0</div>

      <h1 style={{
        fontFamily:"'Syne',sans-serif", fontSize:"clamp(2.2rem,6vw,4rem)",
        fontWeight:800, lineHeight:1.1, maxWidth:720,
        background:"linear-gradient(135deg, var(--text) 0%, var(--cyan) 100%)",
        WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
      }}>
        Bridge the Gap Between<br/>Skills & Dream Jobs
      </h1>

      <p style={{
        color:"var(--muted)", maxWidth:520, lineHeight:1.7,
        fontSize:14, fontFamily:"'JetBrains Mono',monospace",
      }}>
        AI-powered skill gap analysis. Enter your skills, get a personalized
        learning roadmap, course recommendations, and project ideas — all in seconds.
      </p>

      <div style={{ display:"flex", gap:12, flexWrap:"wrap", justifyContent:"center" }}>
        {["Resume Analysis","Skill Gap Detection","AI Roadmap","Course Recommendations"].map(f => (
          <Badge key={f} color="var(--cyan)">{f}</Badge>
        ))}
      </div>

      <button onClick={onStart} style={{
        marginTop:8,
        background:"var(--cyan)", color:"var(--bg)",
        border:"none", borderRadius:10, padding:"14px 36px",
        fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700,
        cursor:"pointer", letterSpacing:"0.05em",
        boxShadow:"0 0 32px rgba(0,212,255,0.4)",
        transition:"transform .15s, box-shadow .15s",
      }}
        onMouseEnter={e => { e.target.style.transform="scale(1.04)"; e.target.style.boxShadow="0 0 48px rgba(0,212,255,0.6)"; }}
        onMouseLeave={e => { e.target.style.transform="scale(1)"; e.target.style.boxShadow="0 0 32px rgba(0,212,255,0.4)"; }}
      >
        Analyze My Skills →
      </button>
    </div>
  );
}

/* ─── FORM ───────────────────────────────────────────────────────────── */
function AnalysisForm({ onSubmit }) {
  const [step, setStep] = useState(1);
  const [skills, setSkills] = useState([]);
  const [degree, setDegree] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");

  const next = () => {
    if (step === 1 && skills.length < 1) { setError("Add at least one skill."); return; }
    if (step === 1 && !degree) { setError("Please select your degree."); return; }
    if (step === 1 && !jobRole) { setError("Please select a target job role."); return; }
    setError("");
    setStep(2);
  };

  const submit = async () => {
    let resumeBase64 = null;
    let resumeMimeType = null;
    if (resume) {
      resumeBase64 = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result.split(",")[1]);
        r.onerror = () => rej();
        r.readAsDataURL(resume);
      });
      resumeMimeType = resume.type;
    }
    onSubmit({ skills, degree, jobRole, resumeBase64, resumeMimeType });
  };

  const fieldLabel = (text) => (
    <div style={{ color:"var(--muted)", fontSize:11, marginBottom:8, letterSpacing:"0.15em" }}>{text}</div>
  );

  return (
    <div style={{
      maxWidth:600, margin:"0 auto", padding:"20px 0",
      animation:"fadeUp .5s ease",
    }}>
      {/* Step indicator */}
      <div style={{ display:"flex", gap:8, marginBottom:32, alignItems:"center" }}>
        {[1,2].map(s => (
          <div key={s} style={{
            height:3, flex:1, borderRadius:2,
            background: step >= s ? "var(--cyan)" : "var(--border)",
            transition:"background .3s",
          }}/>
        ))}
        <div style={{ fontSize:11, color:"var(--muted)", whiteSpace:"nowrap" }}>Step {step} / 2</div>
      </div>

      {step === 1 && (
        <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
          <div>
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, marginBottom:6 }}>
              Tell us about yourself
            </div>
            <div style={{ color:"var(--muted)", fontSize:12 }}>Enter your current skills & career target</div>
          </div>

          <div>
            {fieldLabel("YOUR CURRENT SKILLS")}
            <SkillTagInput value={skills} onChange={setSkills} placeholder="Type a skill and press Enter — e.g. Python, React, SQL..."/>
            <div style={{ fontSize:10, color:"var(--muted)", marginTop:6 }}>Press Enter, Tab, or comma to add each skill</div>
          </div>

          <div>
            {fieldLabel("DEGREE / BRANCH")}
            <Select value={degree} onChange={setDegree} options={DEGREES} placeholder="Select your degree..."/>
          </div>

          <div>
            {fieldLabel("TARGET JOB ROLE")}
            <Select value={jobRole} onChange={setJobRole} options={JOB_ROLES} placeholder="Select your target role..."/>
          </div>

          {error && <div style={{ color:"var(--red)", fontSize:12 }}>⚠ {error}</div>}

          <button onClick={next} style={{
            background:"var(--cyan)", color:"var(--bg)",
            border:"none", borderRadius:10, padding:"14px",
            fontFamily:"'Syne',sans-serif", fontSize:14, fontWeight:700,
            cursor:"pointer", width:"100%",
          }}>Continue →</button>
        </div>
      )}

      {step === 2 && (
        <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
          <div>
            <div style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:800, marginBottom:6 }}>
              Upload Resume <span style={{ color:"var(--muted)", fontSize:14, fontWeight:400 }}>(optional)</span>
            </div>
            <div style={{ color:"var(--muted)", fontSize:12 }}>AI will extract and add skills from your resume automatically</div>
          </div>

          <FileUploader file={resume} setFile={setResume}/>

          <div style={{
            background:"var(--surface)", border:"1px solid var(--border)",
            borderRadius:10, padding:"14px 16px", fontSize:12, color:"var(--muted)",
            lineHeight:1.6,
          }}>
            <div style={{ color:"var(--amber)", marginBottom:6 }}>🔍 Analysis will include:</div>
            <div>• Skill match percentage with {jobRole}</div>
            <div>• Missing skills with priority levels</div>
            <div>• {roadmapWeeks(jobRole)}-week personalized learning roadmap</div>
            <div>• Recommended courses & practice projects</div>
            <div>• Live job market insights</div>
          </div>

          <div style={{ display:"flex", gap:10 }}>
            <button onClick={() => setStep(1)} style={{
              flex:1, background:"transparent", border:"1px solid var(--border)",
              color:"var(--muted)", borderRadius:10, padding:"14px",
              fontFamily:"'JetBrains Mono',monospace", fontSize:12, cursor:"pointer",
            }}>← Back</button>
            <button onClick={submit} style={{
              flex:2, background:"var(--cyan)", color:"var(--bg)",
              border:"none", borderRadius:10, padding:"14px",
              fontFamily:"'Syne',sans-serif", fontSize:14, fontWeight:700, cursor:"pointer",
            }}>🚀 Analyze My Skills</button>
          </div>
        </div>
      )}
    </div>
  );
}

function roadmapWeeks(role) {
  const map = { "Data Scientist":10,"Machine Learning Engineer":12,"Frontend Developer":8 };
  return map[role] || 8;
}

/* ─── ROOT APP ───────────────────────────────────────────────────────── */
export default function App() {
  const [screen, setScreen] = useState("hero"); // hero | form | loading | result | error
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState(null);
  const [errMsg, setErrMsg] = useState("");

  const LOADING_MSGS = [
    "Parsing your skill profile...",
    "Cross-referencing with industry requirements...",
    "Identifying critical skill gaps...",
    "Generating personalized roadmap...",
    "Searching top learning resources...",
    "Building practice project suggestions...",
    "Analyzing job market trends...",
    "Finalizing your SkillBridge report...",
  ];

  const handleSubmit = async (data) => {
    setFormData(data);
    setScreen("loading");
    try {
      const res = await analyzeSkills(data);
      setResult(res);
      setScreen("result");
    } catch (e) {
      console.error(e);
      setErrMsg("Analysis failed. Please check your connection and try again.");
      setScreen("error");
    }
  };

  return (
    <div style={{ minHeight:"100vh", background:"var(--bg)", position:"relative" }}>
      <FontLink/>
      <GridBg/>

      {/* Nav */}
      <nav style={{
        position:"sticky", top:0, zIndex:50,
        background:"rgba(6,11,20,0.85)", backdropFilter:"blur(12px)",
        borderBottom:"1px solid var(--border)",
        padding:"14px 32px", display:"flex", alignItems:"center", gap:12,
      }}>
        <div style={{
          fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:16,
          color:"var(--cyan)", letterSpacing:"0.05em",
        }}>⬡ SKILLBRIDGE</div>
        <div style={{ flex:1 }}/>
        <div style={{ fontSize:11, color:"var(--muted)", fontFamily:"'JetBrains Mono',monospace" }}>
          AI-Powered Skill Gap Analyzer
        </div>
      </nav>

      {/* Content */}
      <div style={{ maxWidth:900, margin:"0 auto", padding:"32px 24px", position:"relative", zIndex:1 }}>
        {screen === "hero"    && <Hero onStart={() => setScreen("form")}/>}
        {screen === "form"    && <AnalysisForm onSubmit={handleSubmit}/>}
        {screen === "loading" && <AnalyzingScreen messages={LOADING_MSGS}/>}
        {screen === "result"  && result && (
          <ResultsDashboard
            result={result}
            formData={formData}
            onRetry={() => { setScreen("hero"); setResult(null); }}
          />
        )}
        {screen === "error" && (
          <div style={{ textAlign:"center", padding:"80px 20px", animation:"fadeUp .5s ease" }}>
            <div style={{ fontSize:48, marginBottom:16 }}>⚠️</div>
            <div style={{ color:"var(--red)", fontSize:16, marginBottom:8 }}>Analysis Failed</div>
            <div style={{ color:"var(--muted)", fontSize:13, marginBottom:24 }}>{errMsg}</div>
            <button onClick={() => setScreen("form")} style={{
              background:"var(--cyan)", color:"var(--bg)", border:"none",
              borderRadius:8, padding:"12px 28px",
              fontFamily:"'Syne',sans-serif", fontWeight:700, cursor:"pointer",
            }}>Try Again</button>
          </div>
        )}
      </div>
    </div>
  );
}
