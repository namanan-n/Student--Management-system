
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const dataDir = path.join(__dirname, "data");
const dataFile = path.join(dataDir, "students.json");

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);
if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, "[]");

const readStudents = () => JSON.parse(fs.readFileSync(dataFile, "utf8"));
const saveStudents = (students) =>
  fs.writeFileSync(dataFile, JSON.stringify(students, null, 2));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.get("/api/students", (req, res) => {
  res.json({ success: true, data: readStudents() });
});

app.get("/api/students/:id", (req, res) => {
  const student = readStudents().find(s => s.id === req.params.id);
  if (!student) return res.status(404).json({ message: "Student not found" });
  res.json({ success: true, data: student });
});

app.post("/api/students", (req, res) => {
  const students = readStudents();
  const { name, rollNumber, email, marks = [] } = req.body;
  if (!name || !rollNumber || !email)
    return res.status(400).json({ message: "Name, roll number and email required" });

  if (students.some(s => s.rollNumber === rollNumber || s.email === email))
    return res.status(409).json({ message: "Roll number or email already exists" });

  const student = {
    id: Date.now().toString(),
    name, rollNumber, email, marks,
    enrolledAt: new Date(),
    isActive: true
  };
  students.push(student);
  saveStudents(students);
  res.status(201).json({ success: true, data: student });
});

app.put("/api/students/:id", (req, res) => {
  const students = readStudents();
  const index = students.findIndex(s => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Student not found" });
  students[index] = { ...students[index], ...req.body, id: req.params.id };
  saveStudents(students);
  res.json({ success: true, data: students[index] });
});

app.patch("/api/students/:id", (req, res) => {
  const students = readStudents();
  const index = students.findIndex(s => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "Student not found" });
  students[index] = { ...students[index], ...req.body };
  saveStudents(students);
  res.json({ success: true, data: students[index] });
});

app.delete("/api/students/:id", (req, res) => {
  const students = readStudents();
  const updated = students.filter(s => s.id !== req.params.id);
  if (updated.length === students.length)
    return res.status(404).json({ message: "Student not found" });
  saveStudents(updated);
  res.json({ success: true, message: "Student deleted" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
