
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:3001/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    name: "", rollNumber: "", email: "", marks: ""
  });
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const loadStudents = async () => {
    try {
      const res = await fetch(API);
      const result = await res.json();
      setStudents(result.data || []);
    } catch {
      setMessage("Cannot connect to backend. Check port 3001.");
    }
  };

  useEffect(() => { loadStudents(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const student = {
      ...form,
      marks: form.marks
        ? form.marks.split(",").map(item => {
            const [subject, score] = item.split(":");
            return { subject: subject.trim(), score: Number(score) || 0 };
          })
        : []
    };

    try {
      const res = await fetch(editing ? `${API}/${editing}` : API, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(student)
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      setMessage(editing ? "Student updated!" : "Student added!");
      setForm({ name: "", rollNumber: "", email: "", marks: "" });
      setEditing(null);
      loadStudents();
    } catch (err) {
      setMessage(err.message || "Something went wrong");
    }
  };

  const editStudent = (s) => {
    setEditing(s.id);
    setForm({
      name: s.name,
      rollNumber: s.rollNumber,
      email: s.email,
      marks: (s.marks || []).map(m => `${m.subject}:${m.score}`).join(", ")
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteStudent = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessage("Student deleted!");
      loadStudents();
    }
  };

  const filtered = students.filter(s =>
    `${s.name} ${s.rollNumber} ${s.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>🎓 StudentHub</h2>
        <p>MANAGEMENT</p>
        <div className="nav active">▦ Dashboard</div>
        <div className="nav">♙ Students</div>
        <div className="nav">⚙ Settings</div>
        <div className="side-bottom">Student Management System</div>
      </aside>

      <main className="main">
        <header>
          <div>
            <h1>Student Dashboard</h1>
            <p>Manage your student records in one place.</p>
          </div>
          <span className="admin">Administrator</span>
        </header>

        <section className="stats">
          <div className="stat"><span>Total Students</span><h2>{students.length}</h2><small>Registered students</small></div>
          <div className="stat"><span>Active Students</span><h2>{students.filter(s => s.isActive).length}</h2><small>Currently active</small></div>
          <div className="stat"><span>Inactive Students</span><h2>{students.filter(s => !s.isActive).length}</h2><small>Not active</small></div>
        </section>

        <section className="panel">
          <h2>{editing ? "Edit Student" : "Add New Student"}</h2>
          <form onSubmit={handleSubmit}>
            <input placeholder="Student Name" required value={form.name} onChange={e => setForm({...form, name:e.target.value})}/>
            <input placeholder="Roll Number" required value={form.rollNumber} onChange={e => setForm({...form, rollNumber:e.target.value})}/>
            <input type="email" placeholder="Email Address" required value={form.email} onChange={e => setForm({...form, email:e.target.value})}/>
            <input placeholder="Marks e.g. Maths:90, Science:85" value={form.marks} onChange={e => setForm({...form, marks:e.target.value})}/>
            <button type="submit">{editing ? "Update Student" : "+ Add Student"}</button>
            {editing && <button type="button" className="cancel" onClick={() => {setEditing(null);setForm({name:"",rollNumber:"",email:"",marks:""});}}>Cancel</button>}
          </form>
          {message && <p className="message">{message}</p>}
        </section>

        <section className="panel">
          <div className="table-heading">
            <div><h2>Student Records</h2><p>View and manage all students</p></div>
            <input className="search" placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)}/>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Roll Number</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.rollNumber}</td>
                    <td>{s.email}</td>
                    <td><span className={s.isActive ? "status" : "inactive"}>{s.isActive ? "Active" : "Inactive"}</span></td>
                    <td><button className="edit" onClick={() => editStudent(s)}>Edit</button> <button className="delete" onClick={() => deleteStudent(s.id)}>Delete</button></td>
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan="5" className="empty">No students found. Add your first student above.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        <footer>StudentHub © 2026 | Student Management System</footer>
      </main>
    </div>
  );
}

export default App;
