import { useEffect, useState } from "react";
import { request } from "./api.js";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [mode, setMode] = useState("login");
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", description: "", categoryId: "" });
  const [search, setSearch] = useState("");

  async function load() {
    const [taskData, categoryData] = await Promise.all([
      request("/tasks" + (search ? "?q=" + encodeURIComponent(search) : "")),
      request("/categories")
    ]);
    setTasks(taskData.tasks); setCategories(categoryData.categories);
  }
  useEffect(() => {
    if (!token) return;
    Promise.all([request("/me"), load()]).then(([me]) => setUser(me.user)).catch((e) => { setError(e.message); logout(); });
  }, [token]);
  async function authenticate(e) {
    e.preventDefault(); setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const result = await request("/auth/" + mode, { method: "POST", body: JSON.stringify(data) });
      localStorage.setItem("token", result.token); setToken(result.token); setUser(result.user);
    } catch (e) { setError(e.message); }
  }
  function logout() { localStorage.removeItem("token"); setToken(null); setUser(null); setTasks([]); }
  async function addTask(e) {
    e.preventDefault(); setError("");
    try { await request("/tasks", { method: "POST", body: JSON.stringify(form) }); setForm({ title: "", description: "", categoryId: "" }); await load(); }
    catch (e) { setError(e.message); }
  }
  async function toggleTask(task) {
    try { await request("/tasks/" + task.id, { method: "PUT", body: JSON.stringify({ completed: !task.completed }) }); await load(); }
    catch (e) { setError(e.message); }
  }
  async function deleteTask(id) {
    try { await request("/tasks/" + id, { method: "DELETE" }); await load(); }
    catch (e) { setError(e.message); }
  }
  async function addCategory() {
    const name = prompt("Жаңа санат атауы:");
    if (!name) return;
    try { await request("/categories", { method: "POST", body: JSON.stringify({ name }) }); await load(); }
    catch (e) { setError(e.message); }
  }

  if (!token) return <main className="auth-wrap"><section className="auth-card">
    <div className="logo">✓</div><h1>Task Manager</h1><p>Тапсырмаларыңызды бір жерде басқарыңыз.</p>
    <div className="tabs"><button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Кіру</button><button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Тіркелу</button></div>
    <form onSubmit={authenticate}>
      {mode === "register" && <label>Аты-жөні<input name="name" required placeholder="Атыңыз" /></label>}
      <label>Email<input name="email" type="email" required placeholder="name@example.com" /></label>
      <label>Пароль<input name="password" type="password" minLength="6" required placeholder="Кемінде 6 таңба" /></label>
      <button className="primary" type="submit">{mode === "login" ? "Кіру" : "Аккаунт ашу"}</button>
    </form>{error && <p className="error">{error}</p>}
    <small>Демо: demo@example.com / demo123 (seed іске қосылғаннан кейін)</small>
  </section></main>;

  return <main className="app-shell">
    <header><div><span className="eyebrow">ЖЕКЕ ЖОСПАРЛАУ</span><h1>Менің тапсырмаларым</h1><p>Сәлем, {user?.name || "пайдаланушы"}!</p></div><button className="ghost" onClick={logout}>Шығу</button></header>
    {error && <div className="error-banner">{error}<button onClick={() => setError("")}>×</button></div>}
    <section className="stats"><div><b>{tasks.length}</b><span>Барлығы</span></div><div><b>{tasks.filter(t => t.completed).length}</b><span>Орындалды</span></div><div><b>{tasks.filter(t => !t.completed).length}</b><span>Қалғаны</span></div></section>
    <section className="panel"><h2>Жаңа тапсырма</h2><form className="task-form" onSubmit={addTask}>
      <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Тапсырма атауы" required maxLength="160" />
      <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Қысқаша сипаттама" />
      <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}><option value="">Санатсыз</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <button className="primary">Қосу</button>
    </form><button className="text-button" onClick={addCategory}>+ Санат қосу</button></section>
    <section className="list-head"><h2>Тапсырмалар</h2><input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && load().catch(x => setError(x.message))} placeholder="Іздеу..." /></section>
    <section className="task-list">{tasks.map(task => <article className={"task " + (task.completed ? "done" : "")} key={task.id}>
      <button className="check" onClick={() => toggleTask(task)}>{task.completed ? "✓" : ""}</button><div className="task-info"><strong>{task.title}</strong><p>{task.description}</p><small>{task.categoryName || "Санатсыз"}</small></div><button className="delete" onClick={() => deleteTask(task.id)}>Жою</button>
    </article>)}{tasks.length === 0 && <p className="empty">Әзірге тапсырма жоқ. Жоғарыдан жаңа тапсырма қосыңыз.</p>}</section>
    <footer>Fullstack бақылау жұмысы №2 · React + Express + PostgreSQL</footer>
  </main>;
}
