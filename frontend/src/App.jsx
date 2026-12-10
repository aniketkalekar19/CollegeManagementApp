import React, { useEffect, useMemo, useState } from "react";

const API = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const blankStudent = { name: "", email: "", course: "", semester: "" };

async function request(path, { token, ...options } = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function Icon({ name, size = 18 }) {
  const paths = {
    cap: <><path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
    edit: <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const data = await request(`/auth/${mode === "login" ? "login" : "register"}`, { method: "POST", body: JSON.stringify(form) });
      onAuth(data);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  return <main className="auth-page">
    <div className="auth-art"><div className="art-top"><span className="brand-mark"><Icon name="cap" size={23}/></span><span>Campus Desk</span></div><div className="art-copy"><span className="eyebrow light">STUDENT MANAGEMENT</span><h1>Make room for<br/><em>what’s next.</em></h1><p>A simpler place to keep student information organized and within reach.</p><div className="art-decoration"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core"><Icon name="cap" size={44}/></div><span className="orbit-dot dot-one"/><span className="orbit-dot dot-two"/><span className="orbit-dot dot-three"/></div></div><div className="art-foot"><span>Simple tools for better learning.</span><span>01 — 03</span></div></div>
    <section className="auth-side"><div className="auth-card"><div className="mobile-brand"><span className="brand-mark"><Icon name="cap" size={20}/></span> Campus Desk</div><div className="auth-heading"><span className="eyebrow">WELCOME</span><h2>{mode === "login" ? "Good to see you" : "Create your account"}</h2><p>{mode === "login" ? "Sign in to continue to your workspace." : "Enter your details to get started."}</p></div>
      <div className="auth-tabs"><button className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>Sign in</button><button className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); }}>Create account</button></div>
      <form onSubmit={submit} className="form-stack">{mode === "register" && <label>Full name<input required autoComplete="name" placeholder="e.g. Asha Patel" value={form.name} onChange={e => setForm({...form, name: e.target.value})}/></label>}<label>Email address<input required type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})}/></label><label>Password<input required minLength={mode === "register" ? 8 : undefined} type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"} value={form.password} onChange={e => setForm({...form, password: e.target.value})}/></label>{error && <div className="alert error">{error}</div>}<button className="primary full" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}<span>→</span></button></form><p className="auth-note">New registrations start with student access.</p></div><div className="auth-side-foot">© 2025 Campus Desk <span>Built for your campus</span></div></section>
  </main>;
}

function StudentModal({ student, onClose, onSave }) {
  const [form, setForm] = useState(student ? { name: student.name, email: student.email, course: student.course, semester: student.semester } : blankStudent);
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event) { event.preventDefault(); setBusy(true); setError(""); try { await onSave({ ...form, semester: Number(form.semester) }, student?._id); onClose(); } catch (e) { setError(e.message); } finally { setBusy(false); } }
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><section className="modal"><div className="modal-head"><div><span className="eyebrow">STUDENT RECORD</span><h2>{student ? "Edit student" : "Add a student"}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close"/></button></div><form className="form-stack" onSubmit={submit}><label>Full name<input required placeholder="Student name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Email address<input required type="email" placeholder="student@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label><div className="form-row"><label>Course<input required placeholder="e.g. BTech" value={form.course} onChange={e=>setForm({...form,course:e.target.value})}/></label><label>Semester<input required type="number" min="1" max="12" placeholder="1–12" value={form.semester} onChange={e=>setForm({...form,semester:e.target.value})}/></label></div>{error && <div className="alert error">{error}</div>}<div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button className="primary" disabled={busy}>{busy ? "Saving…" : student ? "Save changes" : "Add student"}</button></div></form></section></div>;
}

function Dashboard({ session, onLogout }) {
  const [students, setStudents] = useState([]); const [search, setSearch] = useState(""); const [modal, setModal] = useState(null); const [error, setError] = useState(""); const [loading, setLoading] = useState(true);
  const isAdmin = session.user.role === "admin";
  async function load() { setLoading(true); try { const data = await request("/students", { token: session.token }); setStudents(data.students || []); setError(""); } catch (e) { setError(e.message); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  async function saveStudent(values, id) { await request(id ? `/students/${id}` : "/students", { token: session.token, method: id ? "PUT" : "POST", body: JSON.stringify(values) }); await load(); }
  async function removeStudent(student) { if (!window.confirm(`Delete ${student.name}'s record?`)) return; try { await request(`/students/${student._id}`, { token: session.token, method: "DELETE" }); await load(); } catch (e) { setError(e.message); } }
  const filtered = useMemo(() => students.filter(s => `${s.name} ${s.email} ${s.course}`.toLowerCase().includes(search.toLowerCase())), [students, search]);
  return <div className="app-shell"><aside className="sidebar"><a className="brand" href="#home"><span className="brand-mark"><Icon name="cap" size={22}/></span><span>Campus Desk<small>STUDENT MANAGEMENT</small></span></a><div className="side-label">WORKSPACE</div><a className="nav-item selected" href="#students"><Icon name="grid"/> Students <span className="nav-count">{students.length}</span></a><div className="sidebar-bottom"><div className="help-card"><span className="help-icon">✳</span><strong>Need a hand?</strong><p>Keep your student records up to date from one place.</p></div><div className="profile-row"><div className="avatar">{session.user.name?.slice(0,1).toUpperCase()}</div><div className="profile-info"><strong>{session.user.name}</strong><span>{session.user.email}</span></div><button className="icon-button logout" title="Sign out" onClick={onLogout}><Icon name="logout"/></button></div></div></aside>
    <main className="main-area"><header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>Students</strong></div><div className="top-user"><span className="status-dot"/> Connected <span className="top-divider"/><span className="role-pill">{session.user.role}</span></div></header><section className="content"><div className="page-title-row"><div><div className="eyebrow">YOUR WORKSPACE</div><h1>Students <span className="title-count">{students.length}</span></h1><p className="page-subtitle">Manage and keep track of student records.</p></div>{isAdmin && <button className="primary add-button" onClick={() => setModal({ student: null })}><Icon name="plus"/> Add student</button>}</div>
      <div className="stat-grid"><div className="stat-card"><span className="stat-icon blue"><Icon name="users"/></span><div><span className="stat-label">{isAdmin ? "TOTAL STUDENTS" : "YOUR RECORDS"}</span><strong>{students.length.toString().padStart(2,"0")}</strong></div><span className="stat-note">in your workspace</span></div><div className="stat-card"><span className="stat-icon mint">✳</span><div><span className="stat-label">ACCESS LEVEL</span><strong className="stat-role">{isAdmin ? "Administrator" : "Student"}</strong></div><span className="stat-note">current account</span></div><div className="stat-card welcome-stat"><span className="welcome-spark">✳</span><div><span className="stat-label">GOOD DAY</span><strong>{session.user.name?.split(" ")[0]}</strong><span className="stat-note">Great to have you here.</span></div></div></div>
      <section className="table-card"><div className="table-head"><div><h2>Student directory</h2><p>{isAdmin ? "A complete view of your student records." : "Your student records and details."}</p></div><div className="table-tools"><label className="search-box"><Icon name="search"/><input aria-label="Search students" placeholder="Search students..." value={search} onChange={e=>setSearch(e.target.value)}/></label>{isAdmin && <button className="primary mobile-add" onClick={() => setModal({ student: null })}><Icon name="plus"/></button>}</div></div>
      {error && <div className="alert error table-alert">{error}<button onClick={load}>Try again</button></div>}
      <div className="table-scroll"><table><thead><tr><th>STUDENT</th><th>COURSE</th><th>SEMESTER</th><th>EMAIL</th>{isAdmin && <th className="actions-heading">ACTIONS</th>}</tr></thead><tbody>{loading ? <tr><td colSpan={isAdmin?5:4} className="empty-state">Loading student records…</td></tr> : filtered.length === 0 ? <tr><td colSpan={isAdmin?5:4} className="empty-state"><span className="empty-icon"><Icon name="users" size={23}/></span><strong>{search ? "No matching students" : "No student records yet"}</strong><span>{search ? "Try another name, email, or course." : isAdmin ? "Add a student to start building your directory." : "Your account does not have a matching student record yet."}</span>{!search && isAdmin && <button className="text-button" onClick={() => setModal({ student: null })}>Add your first student <span>→</span></button>}</td></tr> : filtered.map(student => <tr key={student._id}><td><div className="student-cell"><div className="student-avatar">{student.name?.split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase()}</div><div><strong>{student.name}</strong><span>Student</span></div></div></td><td><span className="course-badge">{student.course}</span></td><td><span className="semester-text">Semester {student.semester}</span></td><td><a className="email-link" href={`mailto:${student.email}`}>{student.email}</a></td>{isAdmin && <td><div className="row-actions"><button className="icon-button" title="Edit student" onClick={() => setModal({ student })}><Icon name="edit" size={16}/></button><button className="icon-button delete-button" title="Delete student" onClick={() => removeStudent(student)}><Icon name="trash" size={16}/></button></div></td>}</tr>)}</tbody></table></div><div className="table-foot"><span>Showing <strong>{filtered.length}</strong> of <strong>{students.length}</strong> records</span><button className="refresh-button" onClick={load}>↻ <span>Refresh</span></button></div></section>
      <footer className="page-foot"><span>Campus Desk <span className="foot-dot">·</span> Student management, made simple.</span><span>Connected to your workspace <i/></span></footer></section></main>{modal && <StudentModal student={modal.student} onClose={() => setModal(null)} onSave={saveStudent}/>}
  </div>;
}

export default function App() {
  const [session, setSession] = useState(() => { try { return JSON.parse(localStorage.getItem("campus-session")); } catch { return null; } });
  function authenticate(data) { const next = { token: data.token, user: data.user }; localStorage.setItem("campus-session", JSON.stringify(next)); setSession(next); }
  function logout() { localStorage.removeItem("campus-session"); setSession(null); }
  return session?.token ? <Dashboard key={session.user.id} session={session} onLogout={logout}/> : <AuthScreen onAuth={authenticate}/>;
}
