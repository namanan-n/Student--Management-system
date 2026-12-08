
const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    rollNumber: {
        type: String,
        unique: true,
        required: true
    },

    email: {
        type: String,
        unique: true,
        required: true,
        lowercase: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },

    marks: [
        {
            subject: {
                type: String,
                required: true
            },
            score: {
                type: Number,
                min: 0,
                max: 100
            }
        }
    ],

    enrolledAt: {
        type: Date,
        default: Date.now
    },

    isActive: {
        type: Boolean,
        default: true
    }
});

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
