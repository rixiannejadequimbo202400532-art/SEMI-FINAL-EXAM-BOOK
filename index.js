const express = require('express');
const app = express();

app.use(express.json());

// In-memory storage
let books = [];
let students = [];
let borrows = [];

// Separate ID counters
let bookIdCounter = 1;
let studentIdCounter = 1;
let borrowIdCounter = 1;

/* -------------------- BOOK ROUTES -------------------- */

// Get all books
app.get('/books', (req, res) => {
  res.json(books);
});

// Add a book
app.post('/books', (req, res) => {
  const { title, author } = req.body;

  if (!title || !author) {
    return res.status(400).json({ message: 'Title and author are required' });
  }

  const book = {
    id: bookIdCounter++,
    title,
    author,
    available: true,
  };

  books.push(book);
  res.status(201).json(book);
});

/* -------------------- STUDENT ROUTES -------------------- */

// Get all students
app.get('/students', (req, res) => {
  res.json(students);
});

// Add a student
app.post('/students', (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Student name is required' });
  }

  const student = {
    id: studentIdCounter++,
    name,
  };

  students.push(student);
  res.status(201).json(student);
});

/* -------------------- BORROW ROUTES -------------------- */

// Borrow a book
app.post('/borrow', (req, res) => {
  const { studentId, bookId } = req.body;

  const student = students.find((s) => s.id == studentId);
  if (!student) {
    return res.status(404).json({ message: 'Student not found' });
  }

  const book = books.find((b) => b.id == bookId);
  if (!book || !book.available) {
    return res.status(400).json({ message: 'Book not available' });
  }

  book.available = false;

  const record = {
    id: borrowIdCounter++,
    studentId,
    bookId,
    borrowDate: new Date(),
    returned: false,
  };

  borrows.push(record);
  res.status(201).json(record);
});

// Return a book
app.put('/return/:id', (req, res) => {
  const record = borrows.find((b) => b.id == req.params.id);

  if (!record) {
    return res.status(404).json({ message: 'Record not found' });
  }

  if (record.returned) {
    return res.status(400).json({ message: 'Book already returned' });
  }

  record.returned = true;

  const book = books.find((b) => b.id == record.bookId);
  if (book) {
    book.available = true;
  }

  res.json(record);
});

/* -------------------- SERVER -------------------- */

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});