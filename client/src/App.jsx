
import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

// Local MongoDB-connected backend
const API_URL = "http://localhost:3002";
const ATTENDANCE_KEY = "studenthub_attendance";

export default function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [dark, setDark] = useState(false);
  const [selected, setSelected] = useState(null);

  const [attendance, setAttendance] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(ATTENDANCE_KEY)) || {};
    } catch {
      return {};
    }
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    rollNumber: "",
    email: "",
    marks: ""
  });

  const loadStudents = async () => {
    try {
      const response = await fetch(`${API_URL}/api/students`);

      if (!response.ok) {
        throw new Error("Could not load students");
      }

      const result = await response.json();
      setStudents(result.data || []);
    } catch (error) {
      setMessage("Unable to connect to backend. Make sure your server is running on port 3002.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(attendance));
  }, [attendance]);

  const today = new Date().toISOString().slice(0, 10);

  const filtered = useMemo(
    () =>
      students.filter(student =>
        `${student.name} ${student.rollNumber} ${student.email}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [students, search]
  );

  const activeCount = students.filter(
    student => student.isActive !== false
  ).length;

  const averageMarks = student => {
    const marks = student.marks || [];

    if (!marks.length) return 0;

    return Math.round(
      marks.reduce(
        (sum, mark) => sum + Number(mark.score || 0),
        0
      ) / marks.length
    );
  };

  const classAverage = students.length
    ? Math.round(
        students.reduce(
          (sum, student) => sum + averageMarks(student),
          0
        ) / students.length
      )
    : 0;

  const presentCount = students.filter(
    student =>
      attendance[student.id || student._id]?.[today] === "Present"
  ).length;

  const markAttendance = (student, status) => {
    const id = student.id || student._id || student.rollNumber;

    setAttendance(previous => ({
      ...previous,
      [id]: {
        ...previous[id],
        [today]: status
      }
    }));

    setMessage(`${student.name}: marked ${status}`);
  };

  const addStudent = async event => {
    event.preventDefault();
    setMessage("");

    const marks = form.marks
      ? form.marks.split(",").filter(Boolean).map(item => {
          const [subject, score] = item.split(":");

          return {
            subject: subject?.trim(),
            score: Number(score) || 0
          };
        })
      : [];

    try {
      const response = await fetch(`${API_URL}/api/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: form.name,
          rollNumber: form.rollNumber,
          email: form.email,
          marks
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not add student");
      }

      setForm({
        name: "",
        rollNumber: "",
        email: "",
        marks: ""
      });

      setMessage("Student added successfully!");

      await loadStudents();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deleteStudent = async student => {
    if (!window.confirm(`Delete ${student.name}?`)) return;

    try {
      const id = student.id || student._id;

      const response = await fetch(
        `${API_URL}/api/students/${id}`,
        {
          method: "DELETE"
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not delete student");
      }

      setStudents(previous =>
        previous.filter(item => (item.id || item._id) !== id)
      );

      setSelected(null);
      setMessage("Student deleted successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const exportCSV = () => {
    const rows = [
      ["Name", "Roll Number", "Email", "Average Marks", "Status"],
      ...students.map(student => [
        student.name,
        student.rollNumber,
        student.email,
        averageMarks(student),
        student.isActive === false ? "Inactive" : "Active"
      ])
    ];

    const csv = rows
      .map(row =>
        row
          .map(value =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "student-records.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const cardStyle = {
    background: dark ? "#1e293b" : "#fff",
    color: dark ? "#f1f5f9" : "#1e293b",
    borderRadius: 14,
    padding: 20,
    boxShadow: "0 3px 14px rgba(0,0,0,.06)"
  };

  const buttonStyle = {
    border: 0,
    borderRadius: 7,
    padding: "10px 14px",
    cursor: "pointer",
    background: "#3159bd",
    color: "white",
    fontWeight: 600
  };

  const inputStyle = {
    width: "100%",
    padding: 12,
    borderRadius: 7,
    border: "1px solid #cbd5e1",
    background: dark ? "#334155" : "white",
    color: dark ? "white" : "#1e293b",
    marginBottom: 10,
    boxSizing: "border-box"
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: dark ? "#0f172a" : "#f1f5f9",
        color: dark ? "#f1f5f9" : "#1e293b",
        fontFamily: "Arial, sans-serif",
        transition: "background .2s"
      }}
    >
      <style>{`
        .sh-grid {
          display:grid;
          grid-template-columns:repeat(3,minmax(0,1fr));
          gap:16px;
        }

        .sh-layout {
          display:grid;
          grid-template-columns:220px minmax(0,1fr);
          min-height:100vh;
        }

        .sh-sidebar {
          padding:25px 16px;
          background:#172554;
          color:white;
        }

        .sh-main {
          padding:30px;
          min-width:0;
        }

        .sh-table {
          width:100%;
          border-collapse:collapse;
          min-width:650px;
        }

        .sh-table th,.sh-table td {
          padding:13px 10px;
          border-bottom:1px solid #94a3b833;
          text-align:left;
          font-size:13px;
        }

        .sh-table th {
          color:#94a3b8;
        }

        .sh-actions {
          display:flex;
          gap:7px;
          flex-wrap:wrap;
        }

        .sh-muted {
          color:${dark ? "#cbd5e1" : "#64748b"};
        }

        .sh-panel {
          background:${dark ? "#1e293b" : "#fff"};
          border-radius:14px;
          padding:20px;
          margin-bottom:20px;
        }

        .sh-form {
          display:grid;
          grid-template-columns:repeat(2,minmax(0,1fr));
          gap:10px;
        }

        .sh-table-wrap {
          overflow-x:auto;
        }

        @media(max-width:750px) {
          .sh-layout {
            grid-template-columns:1fr;
          }

          .sh-sidebar {
            padding:12px;
          }

          .sh-sidebar p,.sh-sidebar .sh-nav {
            display:none;
          }

          .sh-main {
            padding:15px;
          }

          .sh-grid {
            grid-template-columns:1fr;
          }

          .sh-form {
            grid-template-columns:1fr;
          }

          .sh-header {
            align-items:flex-start !important;
            flex-direction:column;
          }
        }
      `}</style>

      <div className="sh-layout">
        <aside className="sh-sidebar">
          <h2>🎓 StudentHub</h2>

          <p style={{ color: "#a5b4fc", marginTop: 35 }}>
            MANAGEMENT
          </p>

          <div
            className="sh-nav"
            style={{
              padding: 12,
              background: "#334b82",
              borderRadius: 8
            }}
          >
            ▦ Dashboard
          </div>

          <div className="sh-nav" style={{ padding: 12 }}>
            ♙ Students
          </div>

          <div className="sh-nav" style={{ padding: 12 }}>
            📊 Analytics
          </div>

          <div className="sh-nav" style={{ padding: 12 }}>
            📅 Attendance
          </div>

          <p
            style={{
              position: "relative",
              marginTop: 60,
              fontSize: 12,
              color: "#cbd5e1"
            }}
          >
            Student Management System
          </p>
        </aside>

        <main className="sh-main">
          <header
            className="sh-header"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 15,
              marginBottom: 25
            }}
          >
            <div>
              <h1 style={{ margin: "0 0 7px" }}>
                Student Dashboard
              </h1>

              <p className="sh-muted" style={{ margin: 0 }}>
                Manage your students and academic performance.
              </p>
            </div>

            <button
              style={buttonStyle}
              onClick={() => setDark(!dark)}
            >
              {dark ? "☀ Light Mode" : "🌙 Dark Mode"}
            </button>
          </header>

          {message && (
            <div
              role="status"
              style={{
                padding: 12,
                marginBottom: 15,
                borderRadius: 8,
                background: dark ? "#334155" : "#dbeafe"
              }}
            >
              {message}
            </div>
          )}

          <section className="sh-grid" style={{ marginBottom: 20 }}>
            {[
              ["Total Students", students.length, "👥"],
              ["Active Students", activeCount, "✅"],
              ["Class Average", `${classAverage}%`, "📈"],
              ["Present Today", presentCount, "🟢"],
              ["Absent Today", students.length - presentCount, "🔴"],
              [
                "Attendance Rate",
                students.length
                  ? `${Math.round(presentCount / students.length * 100)}%`
                  : "0%",
                "📅"
              ]
            ].map(([label, value, emoji]) => (
              <div key={label} style={cardStyle}>
                <div className="sh-muted">
                  {emoji} {label}
                </div>

                <h2
                  style={{
                    fontSize: 30,
                    color: "#4f73d9",
                    margin: "12px 0 0"
                  }}
                >
                  {value}
                </h2>
              </div>
            ))}
          </section>

          <section className="sh-panel">
            <h2>Add New Student</h2>

            <form className="sh-form" onSubmit={addStudent}>
              <input
                style={inputStyle}
                placeholder="Student Name"
                required
                value={form.name}
                onChange={event =>
                  setForm({ ...form, name: event.target.value })
                }
              />

              <input
                style={inputStyle}
                placeholder="Roll Number"
                required
                value={form.rollNumber}
                onChange={event =>
                  setForm({ ...form, rollNumber: event.target.value })
                }
              />

              <input
                style={inputStyle}
                type="email"
                placeholder="Email Address"
                required
                value={form.email}
                onChange={event =>
                  setForm({ ...form, email: event.target.value })
                }
              />

              <input
                style={inputStyle}
                placeholder="Marks e.g. Maths:90,Science:85"
                value={form.marks}
                onChange={event =>
                  setForm({ ...form, marks: event.target.value })
                }
              />

              <button style={buttonStyle} type="submit">
                + Add Student
              </button>
            </form>
          </section>

          <section className="sh-panel">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 12,
                marginBottom: 15
              }}
            >
              <div>
                <h2 style={{ margin: "0 0 5px" }}>
                  Student Records
                </h2>

                <span className="sh-muted">
                  {students.length} registered students
                </span>
              </div>

              <div className="sh-actions">
                <input
                  style={{ ...inputStyle, width: 190, margin: 0 }}
                  placeholder="Search students..."
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                />

                <button style={buttonStyle} onClick={exportCSV}>
                  ⬇ Export CSV
                </button>
              </div>
            </div>

            {loading ? (
              <p>Loading students...</p>
            ) : (
              <div className="sh-table-wrap">
                <table className="sh-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Roll Number</th>
                      <th>Email</th>
                      <th>Average</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filtered.map(student => {
                      const id =
                        student.id || student._id || student.rollNumber;

                      return (
                        <tr key={id}>
                          <td>
                            <strong>{student.name}</strong>
                          </td>

                          <td>{student.rollNumber}</td>
                          <td>{student.email}</td>
                          <td>{averageMarks(student)}%</td>

                          <td>
                            {student.isActive === false
                              ? "Inactive"
                              : "Active"}
                          </td>

                          <td>
                            <div className="sh-actions">
                              <button
                                style={buttonStyle}
                                onClick={() => setSelected(student)}
                              >
                                Profile
                              </button>

                              <button
                                style={{
                                  ...buttonStyle,
                                  background: "#dc8b24"
                                }}
                                onClick={() =>
                                  markAttendance(student, "Present")
                                }
                              >
                                Present
                              </button>

                              <button
                                style={{
                                  ...buttonStyle,
                                  background: "#b94b4b"
                                }}
                                onClick={() =>
                                  markAttendance(student, "Absent")
                                }
                              >
                                Absent
                              </button>

                              <button
                                style={{
                                  ...buttonStyle,
                                  background: "#b91c1c"
                                }}
                                onClick={() => deleteStudent(student)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan="6">No students found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="sh-panel">
            <h2>📊 Performance Analytics</h2>

            <p className="sh-muted">
              Average marks by student
            </p>

            {students.map(student => (
              <div
                key={student.id || student._id || student.rollNumber}
                style={{ marginBottom: 15 }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 5
                  }}
                >
                  <span>{student.name}</span>
                  <strong>{averageMarks(student)}%</strong>
                </div>

                <div
                  style={{
                    height: 10,
                    background: dark ? "#475569" : "#e2e8f0",
                    borderRadius: 10
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${Math.min(100, averageMarks(student))}%`,
                      background: "#4f73d9",
                      borderRadius: 10
                    }}
                  />
                </div>
              </div>
            ))}
          </section>

          {selected && (
            <div
              onClick={() => setSelected(null)}
              style={{
                position: "fixed",
                inset: 0,
                background: "#0009",
                display: "grid",
                placeItems: "center",
                padding: 15,
                zIndex: 10
              }}
            >
              <div
                onClick={event => event.stopPropagation()}
                style={{
                  ...cardStyle,
                  width: "min(420px,100%)",
                  maxHeight: "85vh",
                  overflowY: "auto"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between"
                  }}
                >
                  <h2>Student Profile</h2>

                  <button
                    style={buttonStyle}
                    onClick={() => setSelected(null)}
                  >
                    ✕
                  </button>
                </div>

                <h3>{selected.name}</h3>
                <p>Roll Number: {selected.rollNumber}</p>
                <p>Email: {selected.email}</p>

                <p>
                  Status:{" "}
                  {selected.isActive === false ? "Inactive" : "Active"}
                </p>

                <h3>Subject Marks</h3>

                {(selected.marks || []).length ? (
                  selected.marks.map((mark, index) => (
                    <p key={index}>
                      {mark.subject}: <strong>{mark.score}</strong>
                    </p>
                  ))
                ) : (
                  <p className="sh-muted">No marks entered.</p>
                )}

                <p>
                  Average: <strong>{averageMarks(selected)}%</strong>
                </p>

                <p>
                  Attendance today:{" "}
                  <strong>
                    {attendance[selected.id || selected._id]?.[today] ||
                      "Not marked"}
                  </strong>
                </p>
              </div>
            </div>
          )}

          <footer
            className="sh-muted"
            style={{
              textAlign: "center",
              padding: 20,
              fontSize: 12
            }}
          >
            StudentHub © 2026 | Student Management System
          </footer>
        </main>
      </div>
    </div>
  );
}
