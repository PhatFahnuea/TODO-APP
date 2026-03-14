import { useState, useEffect } from "react";
import styles from "../styles/Home.module.css";

// ─── constants ────────────────────────────────────────────────────────────────
const CATEGORIES = ["Work", "Study", "Personal"];
const PRIORITIES  = ["High", "Medium", "Low"];
const STATUSES    = ["Todo", "In Progress", "Done"];
const ALL_MEMBERS = ["@A", "@B", "@C", "@D", "@E", "@F"];

const CAT_COLORS = {
  Work:     { bg: "#E6F1FB", text: "#185FA5" },
  Study:    { bg: "#EEEDFE", text: "#534AB7" },
  Personal: { bg: "#E1F5EE", text: "#0F6E56" },
};

const PRI_COLORS = {
  High:   { bg: "#FCEBEB", text: "#A32D2D" },
  Medium: { bg: "#FAEEDA", text: "#854F0B" },
  Low:    { bg: "#EAF3DE", text: "#3B6D11" },
};

const STATUS_COLORS = {
  "Todo":        { bg: "#F1EFE8", text: "#5F5E5A" },
  "In Progress": { bg: "#EEEDFE", text: "#534AB7" },
  "Done":        { bg: "#E1F5EE", text: "#0F6E56" },
};

// ─── seed data ─────────────────────────────────────────────────────────────────
const SEED = {
  fah: [
    { id: 1, title: "Design landing page",   category: "Work",     priority: "High",   status: "In Progress", due: "2026-03-20", tags: ["@B"],  desc: "Wireframe + mockup",    createdAt: "2026-03-10" },
    { id: 2, title: "Write Q1 report",       category: "Work",     priority: "Medium", status: "Todo",        due: "2026-03-25", tags: ["@C"],  desc: "",                      createdAt: "2026-03-11" },
    { id: 3, title: "Read UX book",          category: "Study",    priority: "Low",    status: "Done",        due: "2026-03-12", tags: [],      desc: "",                      createdAt: "2026-03-08" },
    { id: 4, title: "Competitor research",   category: "Personal", priority: "High",   status: "Todo",        due: "2026-03-18", tags: ["@D"],  desc: "Analyse 5 competitors", createdAt: "2026-03-12" },
  ],
  nuea: [
    { id: 10, title: "Fix auth bug",         category: "Work",     priority: "High",   status: "In Progress", due: "2026-03-17", tags: ["@A"],  desc: "JWT refresh issue",     createdAt: "2026-03-13" },
    { id: 11, title: "Write unit tests",     category: "Work",     priority: "Medium", status: "Todo",        due: "2026-03-22", tags: ["@F"],  desc: "",                      createdAt: "2026-03-14" },
    { id: 12, title: "Study TypeScript",     category: "Study",    priority: "Low",    status: "Todo",        due: "2026-04-01", tags: [],      desc: "",                      createdAt: "2026-03-14" },
  ],
};

const DEMO_USERS = {
  fah:  { name: "Fah",  avatar: "F", color: "#185FA5", bg: "#dbeafe", password: "1234" },
  nuea: { name: "Nuea", avatar: "N", color: "#534AB7", bg: "#ede9fe", password: "1234" },
};

// ─── localStorage helpers ──────────────────────────────────────────────────────
function loadTasks(uid) {
  try {
    const raw = localStorage.getItem(`tasks_${uid}`);
    if (raw) return JSON.parse(raw);
    const seed = SEED[uid] || [];
    localStorage.setItem(`tasks_${uid}`, JSON.stringify(seed));
    return seed;
  } catch { return []; }
}

function persistTasks(uid, list) {
  try { localStorage.setItem(`tasks_${uid}`, JSON.stringify(list)); } catch {}
}

// ─── component ─────────────────────────────────────────────────────────────────
export default function Home() {
  // auth
  const [user,     setUser]     = useState(null);
  const [loginId,  setLoginId]  = useState("fah");
  const [loginPw,  setLoginPw]  = useState("");
  const [loginErr, setLoginErr] = useState("");

  // app
  const [tasks,      setTasksRaw] = useState([]);
  const [view,       setView]     = useState("list");   // "list" | "dashboard"
  const [activeTab,  setActiveTab]= useState("All");
  const [search,     setSearch]   = useState("");
  const [fCat,       setFCat]     = useState("All");
  const [fPri,       setFPri]     = useState("All");

  // form
  const [showForm, setShowForm] = useState(false);
  const [editId,   setEditId]   = useState(null);
  const [fTitle,   setFTitle]   = useState("");
  const [fDesc,    setFDesc]    = useState("");
  const [fCatF,    setFCatF]    = useState("Work");
  const [fPriF,    setFPriF]    = useState("Medium");
  const [fStatF,   setFStatF]   = useState("Todo");
  const [fDue,     setFDue]     = useState("");
  const [fTags,    setFTags]    = useState([]);
  const [fTagSel,  setFTagSel]  = useState("");

  useEffect(() => {
    if (user) setTasksRaw(loadTasks(user.uid));
  }, [user]);

  const setTasks = (next) => {
    setTasksRaw(next);
    if (user) persistTasks(user.uid, next);
  };

  // ── auth ───────────────────────────────────────────────────────────────────
  const doLogin = (e) => {
    e.preventDefault();
    const u = DEMO_USERS[loginId];
    if (!u || loginPw !== u.password) {
      setLoginErr("Incorrect password — demo password is 1234");
      return;
    }
    setUser({ uid: loginId, ...u });
    setLoginErr("");
    setLoginPw("");
  };

  const doLogout = () => {
    setUser(null);
    setTasksRaw([]);
    setView("list");
    setActiveTab("All");
    setSearch("");
  };

  // ── form ───────────────────────────────────────────────────────────────────
  const openAdd = () => {
    setEditId(null);
    setFTitle(""); setFDesc(""); setFCatF("Work"); setFPriF("Medium");
    setFStatF("Todo"); setFDue(""); setFTags([]); setFTagSel("");
    setShowForm(true);
  };

  const openEdit = (t) => {
    setEditId(t.id);
    setFTitle(t.title); setFDesc(t.desc || ""); setFCatF(t.category);
    setFPriF(t.priority); setFStatF(t.status); setFDue(t.due || "");
    setFTags(t.tags || []); setFTagSel("");
    setShowForm(true);
  };

  const closeForm = () => setShowForm(false);

  const addTagF  = () => { if (fTagSel && !fTags.includes(fTagSel)) setFTags([...fTags, fTagSel]); setFTagSel(""); };
  const dropTagF = (tag) => setFTags(fTags.filter(t => t !== tag));

  const saveTask = () => {
    if (!fTitle.trim()) return;
    const payload = {
      title: fTitle.trim(), desc: fDesc, category: fCatF,
      priority: fPriF, status: fStatF, due: fDue, tags: fTags,
    };
    if (editId !== null) {
      setTasks(tasks.map(t => t.id === editId ? { ...t, ...payload } : t));
    } else {
      setTasks([...tasks, { ...payload, id: Date.now(), createdAt: new Date().toISOString().slice(0, 10) }]);
    }
    closeForm();
  };

  const deleteTask  = (id) => { if (confirm("Delete this task?")) setTasks(tasks.filter(t => t.id !== id)); };
  const toggleDone  = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === "Done" ? "Todo" : "Done" } : t));
  };

  // ── derived ────────────────────────────────────────────────────────────────
  const today = new Date().toISOString().slice(0, 10);

  const filtered = tasks.filter(t => {
    if (activeTab !== "All" && t.status !== activeTab) return false;
    if (fCat !== "All" && t.category !== fCat)         return false;
    if (fPri !== "All" && t.priority !== fPri)         return false;
    const q = search.toLowerCase();
    if (q && !t.title.toLowerCase().includes(q)
          && !(t.desc||"").toLowerCase().includes(q)
          && !(t.tags||[]).join(" ").toLowerCase().includes(q)) return false;
    return true;
  });

  const total    = tasks.length;
  const doneN    = tasks.filter(t => t.status === "Done").length;
  const inProgN  = tasks.filter(t => t.status === "In Progress").length;
  const todoN    = tasks.filter(t => t.status === "Todo").length;
  const overdueN = tasks.filter(t => t.due && t.due < today && t.status !== "Done").length;
  const donePct  = total ? Math.round(doneN / total * 100) : 0;

  // ── login screen ────────────────────────────────────────────────────────────
  if (!user) {
    return (
      <div className={styles.loginBg}>
        <div className={styles.loginCard}>
          <div className={styles.loginLogo}><span className={styles.logoMark}>■</span> TODO</div>
          <p className={styles.loginSub}>Personal task management system</p>
          <form onSubmit={doLogin}>
            <label className={styles.label}>Select user</label>
            <select className={styles.input} value={loginId} onChange={e => setLoginId(e.target.value)}>
              {Object.entries(DEMO_USERS).map(([uid, u]) => (
                <option key={uid} value={uid}>{u.name}</option>
              ))}
            </select>

            <label className={styles.label} style={{ marginTop: 14 }}>Password</label>
            <input
              className={styles.input}
              type="password"
              placeholder="Demo password: 1234"
              value={loginPw}
              onChange={e => setLoginPw(e.target.value)}
              autoFocus
            />

            {loginErr && <div className={styles.loginErr}>{loginErr}</div>}

            <button className={styles.loginBtn} type="submit">Sign in</button>
          </form>
          <p className={styles.loginHint}>Demo accounts: fah or nuea · password: 1234</p>
        </div>
      </div>
    );
  }

  // ── main app ────────────────────────────────────────────────────────────────
  return (
    <div className={styles.container}>

      {/* TOPBAR */}
      <header className={styles.topbar}>
        <div className={styles.topLeft}>
          <span className={styles.logo}><span className={styles.logoMark}>■</span> TODO</span>
          <div className={styles.viewToggle}>
            <button className={view === "list"      ? styles.vtActive : styles.vt} onClick={() => setView("list")}>List</button>
            <button className={view === "dashboard" ? styles.vtActive : styles.vt} onClick={() => setView("dashboard")}>Dashboard</button>
          </div>
        </div>
        <div className={styles.topRight}>
          <button className={styles.addBtn} onClick={openAdd}>+ Add task</button>
          <div className={styles.userChip}>
            <div className={styles.avatarSm} style={{ background: user.bg, color: user.color }}>{user.avatar}</div>
            <span className={styles.uname}>{user.name}</span>
            <button className={styles.logoutBtn} onClick={doLogout} title="Sign out">Sign out</button>
          </div>
        </div>
      </header>

      {/* ── DASHBOARD ── */}
      {view === "dashboard" && (
        <div className={styles.dashWrap}>

          {/* metric cards */}
          <div className={styles.metricGrid}>
            {[
              { label: "Total",       val: total,    sub: null,          c: null                            },
              { label: "Completed",   val: doneN,    sub: `${donePct}%`, c: "#0F6E56"                      },
              { label: "In Progress", val: inProgN,  sub: null,          c: "#534AB7"                      },
              { label: "Todo",        val: todoN,    sub: null,          c: null                            },
              { label: "Overdue",     val: overdueN, sub: null,          c: overdueN ? "#A32D2D" : null     },
            ].map(m => (
              <div key={m.label} className={styles.metricCard}>
                <div className={styles.metricLbl}>{m.label}</div>
                <div className={styles.metricVal} style={{ color: m.c || "inherit" }}>{m.val}</div>
                {m.sub && <div className={styles.metricSub}>{m.sub}</div>}
              </div>
            ))}
          </div>

          <div className={styles.dashRow}>
            {/* by category */}
            <div className={styles.dashCard}>
              <div className={styles.dashCardTitle}>Tasks by category</div>
              {CATEGORIES.map(c => {
                const cnt = tasks.filter(t => t.category === c).length;
                const pct = total ? Math.round(cnt / total * 100) : 0;
                return (
                  <div key={c} className={styles.barRow}>
                    <span className={styles.barLbl}>{c}</span>
                    <div className={styles.barTrack}>
                      <div className={styles.barFill} style={{ width: `${pct}%`, background: CAT_COLORS[c]?.text || "#185FA5" }} />
                    </div>
                    <span className={styles.barNum}>{cnt}</span>
                  </div>
                );
              })}
            </div>

            {/* by priority & status */}
            <div className={styles.dashCard}>
              <div className={styles.dashCardTitle}>Priority</div>
              {PRIORITIES.map(p => {
                const cnt = tasks.filter(t => t.priority === p).length;
                const pct = total ? Math.round(cnt / total * 100) : 0;
                return (
                  <div key={p} className={styles.lgRow}>
                    <span className={styles.lgDot} style={{ background: PRI_COLORS[p]?.text }} />
                    <span className={styles.lgLbl}>{p}</span>
                    <span className={styles.lgVal} style={{ color: PRI_COLORS[p]?.text }}>{cnt} ({pct}%)</span>
                  </div>
                );
              })}

              <div className={styles.dashCardTitle} style={{ marginTop: 20 }}>Status</div>
              {STATUSES.map(s => {
                const cnt = tasks.filter(t => t.status === s).length;
                const pct = total ? Math.round(cnt / total * 100) : 0;
                return (
                  <div key={s} className={styles.lgRow}>
                    <span className={styles.lgDot} style={{ background: STATUS_COLORS[s]?.text }} />
                    <span className={styles.lgLbl}>{s}</span>
                    <span className={styles.lgVal} style={{ color: STATUS_COLORS[s]?.text }}>{cnt} ({pct}%)</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── LIST VIEW ── */}
      {view === "list" && (
        <>
          {/* status tabs */}
          <div className={styles.tabs}>
            {["All", ...STATUSES].map(tab => (
              <button
                key={tab}
                className={activeTab === tab ? styles.tabActive : styles.tab}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
                <span className={styles.tabBadge}>
                  {tab === "All" ? total : tasks.filter(t => t.status === tab).length}
                </span>
              </button>
            ))}
          </div>

          {/* filter bar */}
          <div className={styles.filterBar}>
            <div className={styles.searchWrap}>
              <svg className={styles.searchIco} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="6" cy="6" r="4"/><line x1="10" y1="10" x2="14" y2="14"/>
              </svg>
              <input
                className={styles.searchInput}
                placeholder="Search tasks, tags..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select className={styles.fsel} value={fCat} onChange={e => setFCat(e.target.value)}>
              <option value="All">All categories</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <select className={styles.fsel} value={fPri} onChange={e => setFPri(e.target.value)}>
              <option value="All">All priorities</option>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>

          {/* stats strip */}
          <div className={styles.statsStrip}>
            <span>Total <b>{total}</b></span>
            <span style={{ color: "#0F6E56" }}>Done <b>{doneN}</b></span>
            <span style={{ color: "#534AB7" }}>In Progress <b>{inProgN}</b></span>
            {overdueN > 0 && <span style={{ color: "#A32D2D" }}>⚠ Overdue <b>{overdueN}</b></span>}
          </div>

          {filtered.length === 0 && <div className={styles.empty}>No tasks match your filters.</div>}

          {/* task list */}
          {filtered.map(task => {
            const isOverdue = task.due && task.due < today && task.status !== "Done";
            const cc = CAT_COLORS[task.category]  || { bg: "#eee", text: "#555" };
            const pc = PRI_COLORS[task.priority]   || { bg: "#eee", text: "#555" };
            const sc = STATUS_COLORS[task.status]  || { bg: "#eee", text: "#555" };
            return (
              <div key={task.id} className={`${styles.taskCard} ${task.status === "Done" ? styles.taskDone : ""}`}>
                <div
                  className={`${styles.chk} ${task.status === "Done" ? styles.chkDone : ""}`}
                  onClick={() => toggleDone(task.id)}
                >
                  {task.status === "Done" && (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="#fff" strokeWidth="2.3">
                      <polyline points="1.5,5 4,7.5 8.5,2.2"/>
                    </svg>
                  )}
                </div>

                <div className={styles.taskBody}>
                  <div className={styles.taskTitle}>{task.title}</div>
                  {task.desc && <div className={styles.taskDesc}>{task.desc}</div>}
                  <div className={styles.taskMeta}>
                    <span className={styles.badge} style={{ background: cc.bg, color: cc.text }}>{task.category}</span>
                    <span className={styles.badge} style={{ background: pc.bg, color: pc.text }}>{task.priority}</span>
                    <span className={styles.badge} style={{ background: sc.bg, color: sc.text }}>{task.status}</span>
                    {task.due && (
                      <span className={`${styles.dueChip} ${isOverdue ? styles.overdueChip : ""}`}>
                        📅 {task.due}{isOverdue ? " ⚠" : ""}
                      </span>
                    )}
                    {(task.tags || []).map(tag => (
                      <span key={tag} className={styles.tagChip}>{tag}</span>
                    ))}
                  </div>
                </div>

                <div className={styles.taskActs}>
                  <button className={styles.actEdit}   onClick={() => openEdit(task)}>Edit</button>
                  <button className={styles.actDelete} onClick={() => deleteTask(task.id)}>Delete</button>
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* ── MODAL FORM ── */}
      {showForm && (
        <div className={styles.overlay} onClick={e => e.target === e.currentTarget && closeForm()}>
          <div className={styles.formCard}>
            <div className={styles.formHdr}>
              <h2 className={styles.formTitle}>{editId !== null ? "Edit task" : "Add new task"}</h2>
              <button className={styles.closeBtn} onClick={closeForm}>✕</button>
            </div>

            <label className={styles.label}>Task title *</label>
            <input
              className={styles.input}
              placeholder="Enter task title..."
              value={fTitle}
              onChange={e => setFTitle(e.target.value)}
              onKeyDown={e => e.key === "Enter" && saveTask()}
              autoFocus
            />

            <label className={styles.label}>Description</label>
            <textarea
              className={`${styles.input} ${styles.textarea}`}
              placeholder="Optional details..."
              value={fDesc}
              onChange={e => setFDesc(e.target.value)}
            />

            <div className={styles.fRow2}>
              <div>
                <label className={styles.label}>Category</label>
                <select className={styles.input} value={fCatF} onChange={e => setFCatF(e.target.value)}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={styles.label}>Priority</label>
                <select className={styles.input} value={fPriF} onChange={e => setFPriF(e.target.value)}>
                  {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>

            <div className={styles.fRow2}>
              <div>
                <label className={styles.label}>Status</label>
                <select className={styles.input} value={fStatF} onChange={e => setFStatF(e.target.value)}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className={styles.label}>Due date</label>
                <input className={styles.input} type="date" value={fDue} onChange={e => setFDue(e.target.value)} />
              </div>
            </div>

            <label className={styles.label}>Tag members</label>
            <div className={styles.tagRow}>
              <select
                className={styles.input}
                value={fTagSel}
                onChange={e => setFTagSel(e.target.value)}
                style={{ flex: 1 }}
              >
                <option value="">-- Select member --</option>
                {ALL_MEMBERS.map(m => <option key={m}>{m}</option>)}
              </select>
              <button className={styles.tagAddBtn} onClick={addTagF}>+ Add</button>
            </div>
            {fTags.length > 0 && (
              <div className={styles.tagList}>
                {fTags.map(tag => (
                  <span key={tag} className={styles.tagPill}>
                    {tag}<span className={styles.tagX} onClick={() => dropTagF(tag)}>×</span>
                  </span>
                ))}
              </div>
            )}

            <div className={styles.formBtns}>
              <button className={styles.cancelBtn} onClick={closeForm}>Cancel</button>
              <button className={styles.saveBtn}   onClick={saveTask}>{editId !== null ? "Save changes" : "Add task"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}