const express = require('express');
const app = express();
const mongoose = require('mongoose');
const Student = require('./models/Student');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mongoose.connect('mongodb://localhost:27017/lab').then(()=>{
    console.log('DB is connected');
})
.catch((error)=>{
    console.error('DB connection failed:', error.message);
});

app.set('view engine', 'ejs');

app.get('/', (req, res) => {
    res.render('home');
});

app.get('/students/new', (req, res) => {
    res.render('createStudent', {
        message: req.query.success ? 'Student created successfully.' : null,
        error: null,
        formData: {},
    });
});

app.post('/students', async (req, res) => {
    try {
        await Student.create(req.body);
        res.redirect('/students/new?success=1');
    } catch (error) {
        res.status(400).render('createStudent', {
            error: error.message,
            formData: req.body,
            message: null,
        });
    }
});

app.get('/api/students', async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch students' });
    }
});

app.post('/api/students', async (req, res) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.get('/api/students/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json(student);
    } catch (error) {
        res.status(400).json({ error: 'Invalid student ID' });
    }
});

app.put('/api/students/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json(student);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/students/:id', async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(400).json({ error: 'Invalid student ID' });
    }
});

app.listen(4000, () => {
    console.log('server is running on port 4000');
});