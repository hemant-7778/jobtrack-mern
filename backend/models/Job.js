const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            required: [true, "Company name is required"],
            trim: true
        },
        jobTitle: {
            type: String,
            required: [true, "Job title is required"],
            trim: true
        },
        location: {
            type: String,
            trim: true
        },
        jobType: {
            type: String,
            enum: ["Full-time", "Part-time", "Internship", "Remote"]
        },
        salary: {
            type: String,
            trim: true
        },
        applicationDate: {
            type: Date,
            default: Date.now
        },
        status: {
            type: String,
            enum: [
                "Applied",
                "Under Review",
                "Interview Scheduled",
                "Selected",
                "Rejected"
            ],
            default: "Applied"
        },
        jobDescription: {
            type: String,
            trim: true
        },
        notes: {
            type: String,
            trim: true
        },
        jobLink: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Job", jobSchema);
