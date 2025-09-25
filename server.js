// server.js - Node.js + Express + MongoDB
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentsdb';
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => {
    console.error('❌ DB connection error:', err);
    process.exit(1);
  });

// Schema & Model
const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rollNo: { type: String, required: true },
  gender: { type: String, enum: ['Male', 'Female'], required: true },
  department: { type: String, enum: ['IT', 'CSE', 'AIDS', 'CET'], required: true },
  section: { type: Number, enum: [1, 2, 3], required: true },
  skills: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

const Student = mongoose.model('Student', studentSchema);



// Save student
app.post('/students', async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.status(201).json({ message: 'Student saved', student });
  } catch (err) {
    console.error('❌ Save error:', err);
    res.status(500).json({ error: 'Save failed' });
  }
});

// List students
app.get('/students', async (req, res) => {
  try {
    const list = await Student.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    console.error('❌ Fetch error:', err);
    res.status(500).json({ error: 'Fetch failed' });
  }
});

// Root route (health check)
app.get('/', (req, res) => {
  res.send('🚀 Backend is running...');
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
