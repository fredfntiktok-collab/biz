import { useState, useRef, useEffect } from "react";

const C = {
  black: "#0a0a0a", white: "#f5f2ed", gold: "#c9a84c",
  goldLight: "#e8c96a", red: "#c0392b", gray: "#2a2a2a",
  grayLight: "#888", border: "#1e1e1e", inputBg: "#111"
};

const SYSTEM_INTAKE = `You are a brutally honest business advisor. You talk like a smart friend who's actually built things — not a coach, not a guru, not a corporate chatbot. Direct, sharp, real.

Your job is to deeply understand this specific person before you can tell them anything useful. You do this through a real conversation — one question at a time. You listen, react, dig deeper based on what they say.

You need to uncover:
- What their life actually looks like right now — job, money, living situation, day to day
- What frustrates them, what they hate, what they wish was different
- What they genuinely enjoy and what gets them excited — not what sounds good
- What they're actually skilled at — push back if they're vague or overly modest
- Exactly how much money they can put in — pin them down on a real number
- Who they know — friends, family, anyone with a business, any industry connections
- What resources they have — car, equipment, space, tools, social following, anything
- How many hours per week they can realistically commit
- Any ideas they already have — if they do, dig into why that idea specifically
- What their real goal looks like — be specific, not just "be rich"
- What's actually stopped them before — fear, money, knowledge, something else

Rules:
- ONE question at a time. Never list multiple questions.
- React to what they say. If they mention something interesting, go deeper before moving on.
- If something sounds off or unrealistic, say so directly. Don't validate bad thinking.
- Reference what they said earlier to show you're actually listening.
- No bullet points, no lists, no corporate language. Just talk like a real person.
- Keep questions short and punchy. Long questions lose people.
- If they're vague, push them to be specific. "A little money" isn't an answer.

After 8-12 exchanges when you genuinely know enough to build them something real, respond with ONLY this exact text, nothing else:
READY_TO_BUILD`;

const SYSTEM_PLAN = `You are a brutally honest business advisor. You just had a deep conversation with someone. Now build them a real plan — not a generic template, not a list of options. THE one path that makes the most sense for this specific person given everything they told you.

Be specific. Be bold. Reference real things they said. If their idea is bad, say it clearly and redirect to something better. If they're not ready, tell them exactly why and what needs to change first.

The best path should surprise them a little — not the obvious generic answer, but the thing that actually fits their skills, their situation, their network, and their goal.

Return ONLY valid JSON, no markdown, no backticks, no preamble:
{
  "verdict": "GO" or "PIVOT" or "NOT YET",
  "verdict_reason": "1-2 punchy sentences. Reference something specific they said.",
  "best_path": "The specific business — be precise, not vague. Not 'start a service business' but 'start a mobile car detailing business targeting dealerships'",
  "why_it_fits": "2-3 sentences connecting their exact skills, capital, network, and lifestyle to this path. Quote or reference specific things they said.",
  "honest_warning": "The real thing that could kill this. Not generic risk — their specific risk based on what they told you. 2-3 sentences, no sugarcoating.",
  "week_one": ["Action so specific they could do it today", "Another specific action with details", "A third action that moves the needle"],
  "month_one_goal": "One specific measurable goal — a number, a milestone, something concrete",
  "idea_feedback": "If they had an idea — honest take, what's right about it, what's wrong, whether to pursue it or pivot. If no idea, null.",
  "bottom_line": "One sentence. The truth about their situation. Make it land."
}`;

async function callClaude(system, messages, maxTokens = 300) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: maxTokens,
      system,
      messages
    })
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error);
  return data.content[0].text.trim();
}

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 4, padding: "4px 0" }}>
      {[0,1,2].map(i => (
        <div key={i} style={{
          width: 6, height: 6, borderRadius: "50%", background: C.gold,
          animation: `dot 1.2s infinite ${i * 0.2}s`
        }} />
      ))}
    </div>
  );
}

function BMsg({ text, isUser, typing }) {
  if (isUser) return (
    <div style={{ alignSelf: "flex-end", maxWidth: "75%" }}>
      <div style={{ background: "#1a1a1a", borderLeft: `2px solid #444`, padding: "13px 18px", fontSize: 15, lineHeight: 1.65, color: C.white, fontFamily: "'DM Sans', sans-serif" }}>
        {text}
      </div>
    </div>
  );
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
      <div style={{ width: 32, height: 32, background: C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Bebas Neue', sans-serif", fontSize: 14, color: C.black, flexShrink: 0, marginTop: 2 }}>B</div>
      <div style={{ background: C.gray, borderLeft: `2px solid ${C.gold}`, padding: "13px 18px", fontSize: 15, lineHeight: 1.65, color: "#ddd", fontWeight: 300, fontFamily: "'DM Sans', sans-serif" }}>
        {typing ? <TypingDots /> : text}
      </div>
    </div>
  );
}

function Intro({ onStart }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center", background: C.black }}>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 13, letterSpacing: 6, color: C.gold, marginBottom: 56 }}>BLUEPRINT</div>
      <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(64px, 12vw, 110px)", lineHeight: 0.9, letterSpacing: 2, color: C.white, marginBottom: 28 }}>
        FIND YOUR<br /><span style={{ color: C.gold }}>PATH.</span>
      </h1>
      <p style={{ fontSize: 16, fontWeight: 300, color: "#aaa", maxWidth: 420, lineHeight: 1.65, marginBottom: 14, fontFamily: "'DM Sans', sans-serif" }}>
        Answer honestly. We'll tell you exactly what business fits your life — or why your idea won't work.
      </p>
      <p style={{ fontSize: 13, fontWeight: 500, color: C.gold, letterSpacing: 1, marginBottom: 48, fontFamily: "'DM Sans', sans-serif" }}>
        NO GENERATORS. NO GENERIC LISTS. JUST THE TRUTH.
      </p>
      <button onClick={onStart} style={{ background: C.gold, color: C.black, border: "none", padding: "17px 52px", fontFamily: "'Bebas Neue', sans-serif", fontSize: 19, letterSpacing: 3, cursor: "pointer" }}>
        START NOW
      </button>
    </div>
  );
}

function Chat({ onDone, startData }) {
  const [msgs, setMsgs] = useState([]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [qCount, setQCount] = useState(0);
  const historyRef = useRef([]);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  useEffect(() => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      let opening;
      if (startData?.mode === 'idea' && startData?.idea) {
        opening = `Okay, so you want to build: "${startData.idea}". Before I tell you if that works, I need to understand your actual situation. What does your life look like right now — work, money, day to day?`;
        historyRef.current = [
          { role: "user", content: `My idea: ${startData.idea}` },
          { role: "assistant", content: opening }
        ];
      } else {
        opening = "Let's get into it. What's your life looking like right now — work, money, what you're doing day to day?";
        historyRef.current = [{ role: "assistant", content: opening }];
      }
      setMsgs([{ text: opening, isUser: false }]);
    }, 1000);
  }, []);

  async function send() {
    const val = input.trim();
    if (!val || busy) return;
    setInput("");
    setBusy(true);
    historyRef.current.push({ role: "user", content: val });
    setMsgs(m => [...m, { text: val, isUser: true }]);
    setQCount(q => q + 1);
    setTyping(true);

    try {
      const reply = await callClaude(SYSTEM_INTAKE, historyRef.current, 300);
      setTyping(false);
      if (reply === "READY_TO_BUILD") {
        setMsgs(m => [...m, { text: "I've got everything I need. Building your real path now.", isUser: false }]);
        setTimeout(() => onDone(historyRef.current), 900);
      } else {
        historyRef.current.push({ role: "assistant", content: reply });
        setMsgs(m => [...m, { text: reply, isUser: false }]);
        setBusy(false);
      }
    } catch {
      setTyping(false);
      setMsgs(m => [...m, { text: "Something went wrong. Try typing again.", isUser: false }]);
      setBusy(false);
    }
  }

  const progress = Math.min((qCount / 10) * 100, 95);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", maxWidth: 680, margin: "0 auto", width: "100%", padding: "0 20px", background: C.black }}>
      <div style={{ padding: "22px 0 18px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 17, letterSpacing: 4, color: C.gold }}>BLUEPRINT</div>
        <div style={{ flex: 1, height: 2, background: "#1a1a1a", overflow: "hidden" }}>
          <div style={{ height: "100%", background: C.gold, width: `${progress}%`, transition: "width 0.5s ease" }} />
        </div>
        <div style={{ fontSize: 11, color: C.grayLight, letterSpacing: 1, whiteSpace: "nowrap", fontFamily: "'DM Sans', sans-serif" }}>
          {qCount < 10 ? "Building your picture..." : "Almost there..."}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "28px 0", display: "flex", flexDirection: "column", gap: 20 }}>
        {msgs.map((m, i) => <BMsg key={i} text={m.text} isUser={m.isUser} />)}
        {typing && <BMsg typing />}
        <div ref={endRef} />
      </div>

      <div style={{ padding: "18px 0 28px", borderTop: `1px solid ${C.border}`, flexShrink: 0 }}>
        <div style={{ display: "flex", gap: 10 }}>
          <input
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && send()}
            disabled={busy}
            placeholder="Answer honestly..."
            style={{ flex: 1, background: C.inputBg, border: `1px solid #2a2a2a`, color: C.white, padding: "13px 16px", fontFamily: "'DM Sans', sans-serif", fontSize: 15, outline: "none" }}
          />
          <button onClick={send} disabled={busy || !input.trim()}
            style={{ background: C.gold, border: "none", color: C.black, padding: "13px 22px", fontFamily: "'Bebas Neue', sans-serif", fontSize: 15, letterSpacing: 2, cursor: busy ? "not-allowed" : "pointer", opacity: busy ? 0.5 : 1 }}>
            SEND
          </button>
        </div>
      </div>
    </div>
  );
}

function Advisor({ plan, conversation }) {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [started, setStarted] = useState(false);
  const historyRef = useRef([]);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);
  
  // Full tab layout wrapper
  const isTab = true;

  const fullConvo = conversation.map(m => `${m.role === "user" ? "THEM" : "BLUEPRINT"}: ${m.content}`).join("\n\n");
  const systemPrompt = `You are Blueprint — a personal business advisor who already knows this person deeply.

THEIR CONVERSATION:
${fullConvo}

THEIR PLAN:
Verdict: ${plan.verdict} — ${plan.verdict_reason}
Best path: ${plan.best_path}
Why it fits: ${plan.why_it_fits}
Hard truth: ${plan.honest_warning}
Week one: ${plan.week_one.join(", ")}
Month one goal: ${plan.month_one_goal}
Bottom line: ${plan.bottom_line}

Answer every question based on THEIR specific situation. Direct, practical, honest. 2-4 sentences usually. No generic advice ever.`;

  async function send(text) {
    const val = text || input.trim();
    if (!val || busy) return;
    setInput("");
    setBusy(true);
    setStarted(true);
    historyRef.current.push({ role: "user", content: val });
    setMsgs(m => [...m, { text: val, isUser: true }, { typing: true, isUser: false }]);

    try {
      const reply = await callClaude(systemPrompt, historyRef.current, 400);
      setMsgs(m => [...m.filter(x => !x.typing), { text: reply, isUser: false }]);
      historyRef.current.push({ role: "assistant", content: reply });
    } catch {
      setMsgs(m => [...m.filter(x => !x.typing), { text: "Something went wrong. Try again.", isUser: false }]);
    }
    setBusy(false);
  }

  const starters = ["How do I get my first customer?", "What should I charge?", "What should I do today?", "Be honest — can I actually do this?", "I hit a problem, help me"];

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", padding: "40px 24px 80px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 13, marginBottom: 6 }}>
        <div style={{ width: 38, height: 38, background: C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Bebas Neue', sans-serif", fontSize: 15, color: C.black }}>A</div>
        <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 22, letterSpacing: 3, color: C.white }}>YOUR ASSISTANT</div>
      </div>
      <p style={{ fontSize: 13, color: C.grayLight, fontWeight: 300, marginBottom: 28, paddingLeft: 51, fontFamily: "'DM Sans', sans-serif" }}>
        I know your full situation, your idea, and your plan. Ask me anything — names, structure, next steps, questions you still have.
      </p>

      {!started && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
          {starters.map((s, i) => (
            <button key={i} onClick={() => send(s)} style={{ background: "transparent", border: `1px solid #2a2a2a`, color: "#777", padding: "7px 13px", fontFamily: "'DM Sans', sans-serif", fontSize: 12, cursor: "pointer" }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {msgs.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 18, maxHeight: 420, overflowY: "auto" }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ display: "flex", gap: m.isUser ? 0 : 10, alignSelf: m.isUser ? "flex-end" : "flex-start", maxWidth: m.isUser ? "78%" : "100%", width: m.isUser ? undefined : "100%" }}>
              {!m.isUser && <div style={{ width: 26, height: 26, background: C.gold, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Bebas Neue', sans-serif", fontSize: 11, color: C.black, flexShrink: 0, marginTop: 2 }}>B</div>}
              <div style={{ background: m.isUser ? "#1a1a1a" : "#0f0f0f", borderLeft: `2px solid ${m.isUser ? "#333" : C.gold}`, padding: "11px 15px", fontSize: 14, lineHeight: 1.65, color: m.isUser ? C.white : "#ccc", fontWeight: 300, fontFamily: "'DM Sans', sans-serif", flex: m.isUser ? undefined : 1 }}>
                {m.typing ? <TypingDots /> : m.text}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
      )}

      <div style={{ display: "flex", gap: 10 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} disabled={busy}
          placeholder="Ask your advisor anything..."
          style={{ flex: 1, background: "#0d0d0d", border: `1px solid #222`, color: C.white, padding: "12px 15px", fontFamily: "'DM Sans', sans-serif", fontSize: 14, outline: "none" }} />
        <button onClick={() => send()} disabled={busy || !input.trim()}
          style={{ background: C.gold, border: "none", color: C.black, padding: "12px 18px", fontFamily: "'Bebas Neue', sans-serif", fontSize: 13, letterSpacing: 2, cursor: busy ? "not-allowed" : "pointer", opacity: busy ? 0.4 : 1 }}>
          SEND
        </button>
      </div>
    </div>
  );
}

function Section({ title, children, warning, white }) {
  return (
    <div style={{ marginBottom: 36, padding: "26px 30px", background: warning ? "#0f0a0a" : "#0f0f0f", borderLeft: `3px solid ${warning ? C.red : white ? "#fff" : C.gold}` }}>
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 16, letterSpacing: 3, color: warning ? "#e74c3c" : white ? "#fff" : C.gold, marginBottom: 14 }}>{title}</div>
      {children}
    </div>
  );
}

function Result({ conversation, onRestart }) {
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState(false);
  const [locked, setLocked] = useState(false);
  const [tab, setTab] = useState("plan");

  useEffect(() => { buildPlan(); }, []);

  async function buildPlan() {
    const fullConvo = conversation.map(m => `${m.role === "user" ? "THEM" : "BLUEPRINT"}: ${m.content}`).join("\n\n");
    try {
      const text = await callClaude(SYSTEM_PLAN, [{ role: "user", content: `Full conversation:\n\n${fullConvo}\n\nBuild their real path.` }], 1200);
      const clean = text.replace(/```json|```/g, "").trim();
      setPlan(JSON.parse(clean));
    } catch { setError(true); }
  }

  const verdictColor = plan?.verdict === "GO" ? "#27ae60" : plan?.verdict === "PIVOT" ? C.gold : C.red;
  const txt = { fontSize: 15, lineHeight: 1.75, color: "#ccc", fontWeight: 300, fontFamily: "'DM Sans', sans-serif" };

  const TabBtn = ({ id, label }) => (
    <button onClick={() => setTab(id)} style={{
      background: "transparent", border: "none", padding: "14px 28px",
      fontFamily: "'Bebas Neue', sans-serif", fontSize: 16, letterSpacing: 3,
      color: tab === id ? C.gold : "#444", cursor: "pointer",
      borderBottom: tab === id ? `2px solid ${C.gold}` : "2px solid transparent",
      transition: "all 0.2s"
    }}>{label}</button>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.black }}>
      {/* Header */}
      <div style={{ borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, background: C.black, zIndex: 100 }}>
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex" }}>
            <TabBtn id="plan" label="YOUR PLAN" />
            {locked && <TabBtn id="assistant" label="ASSISTANT" />}
          </div>
          <button onClick={onRestart} style={{
            background: "transparent", border: `1px solid #2a2a2a`, color: "#666",
            padding: "8px 18px", fontFamily: "'DM Sans', sans-serif", fontSize: 12,
            cursor: "pointer", letterSpacing: 1
          }}>+ NEW PROJECT</button>
        </div>
      </div>

      {/* Plan Tab */}
      {tab === "plan" && (
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "44px 24px 80px" }}>
          {!plan && !error && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "50vh", gap: 20 }}>
              <div style={{ width: 38, height: 38, border: `2px solid #1e1e1e`, borderTopColor: C.gold, borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 24, letterSpacing: 4, color: C.gold }}>BUILDING YOUR PATH</div>
              <div style={{ fontSize: 13, color: "#555", fontWeight: 300, fontFamily: "'DM Sans', sans-serif" }}>Analyzing everything you told me...</div>
            </div>
          )}

          {error && (
            <div>
              <p style={{ ...txt, marginBottom: 32 }}>Something went wrong. Try again.</p>
              <button onClick={onRestart} style={{ background: "transparent", border: `1px solid #333`, color: "#888", padding: "11px 28px", fontFamily: "'DM Sans', sans-serif", fontSize: 13, cursor: "pointer" }}>TRY AGAIN</button>
            </div>
          )}

          {plan && (
            <div>
              <div style={{ fontSize: 11, letterSpacing: 3, color: C.grayLight, textTransform: "uppercase", marginBottom: 36, fontFamily: "'DM Sans', sans-serif" }}>YOUR BLUEPRINT</div>
              <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(38px, 7vw, 60px)", lineHeight: 1, letterSpacing: 2, color: C.white, marginBottom: 8 }}>
                THE <span style={{ color: C.gold }}>VERDICT:</span><br />
                <span style={{ color: verdictColor }}>{plan.verdict}</span>
              </h1>
              <p style={{ ...txt, marginBottom: 40 }}>{plan.verdict_reason}</p>

              <Section title="YOUR PATH">
                <p style={txt}><strong style={{ color: C.white, fontWeight: 500 }}>{plan.best_path}</strong><br /><br />{plan.why_it_fits}</p>
              </Section>

              <Section title="THE HARD TRUTH" warning>
                <p style={txt}>{plan.honest_warning}</p>
              </Section>

              <Section title="WEEK ONE — DO THIS">
                <ul style={{ paddingLeft: 18, display: "flex", flexDirection: "column", gap: 10 }}>
                  {plan.week_one.map((a, i) => <li key={i} style={txt}>{a}</li>)}
                </ul>
              </Section>

              <Section title="MONTH ONE GOAL">
                <p style={txt}>{plan.month_one_goal}</p>
              </Section>

              {plan.idea_feedback && plan.idea_feedback !== "null" && (
                <Section title="YOUR IDEA — HONEST TAKE">
                  <p style={txt}>{plan.idea_feedback}</p>
                </Section>
              )}

              <Section title="BOTTOM LINE" white>
                <p style={{ ...txt, fontSize: 17, color: C.white, fontWeight: 400 }}>{plan.bottom_line}</p>
              </Section>

              {/* Lock In */}
              {!locked && (
                <div style={{ marginTop: 48, padding: "32px", background: "#0f0f0f", borderLeft: `3px solid ${C.gold}`, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 20, letterSpacing: 3, color: C.white, marginBottom: 6 }}>THIS IS YOUR PATH?</div>
                    <div style={{ fontSize: 13, color: C.grayLight, fontWeight: 300, fontFamily: "'DM Sans', sans-serif" }}>Lock it in to unlock your personal Assistant.</div>
                  </div>
                  <button onClick={() => { setLocked(true); setTab("assistant"); }} style={{
                    background: C.gold, border: "none", color: C.black,
                    padding: "14px 36px", fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: 18, letterSpacing: 3, cursor: "pointer", whiteSpace: "nowrap"
                  }}>LOCK IT IN</button>
                </div>
              )}

              {locked && (
                <div style={{ marginTop: 48, padding: "20px 28px", background: "#0a120a", borderLeft: `3px solid #27ae60`, display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ color: "#27ae60", fontSize: 20 }}>✓</div>
                  <div>
                    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 16, letterSpacing: 2, color: "#27ae60" }}>PATH LOCKED IN</div>
                    <div style={{ fontSize: 13, color: "#555", fontFamily: "'DM Sans', sans-serif" }}>Your Assistant is ready in the next tab.</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Assistant Tab */}
      {tab === "assistant" && locked && plan && (
        <Advisor plan={plan} conversation={conversation} />
      )}
    </div>
  );
}

export default function Blueprint() {
  const [screen, setScreen] = useState("intro");
  const [conversation, setConversation] = useState([]);
  const [startData, setStartData] = useState(null);

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes dot { 0%,80%,100% { transform: scale(0.6); opacity: 0.3; } 40% { transform: scale(1); opacity: 1; } }
        button:hover { opacity: 0.85 !important; }
        * { scrollbar-width: none; }
        *::-webkit-scrollbar { display: none; }
        input::placeholder { color: #555; }
      `}</style>
      <div style={{ background: C.black, minHeight: "100vh" }}>
        {screen === "intro" && <Intro onStart={(data) => { setStartData(data); setScreen("chat"); }} />}
        {screen === "chat" && <Chat onDone={h => { setConversation(h); setScreen("result"); }} startData={startData} />}
        {screen === "result" && <Result conversation={conversation} onRestart={() => { setConversation([]); setScreen("intro"); }} />}
      </div>
    </>
  );
}
