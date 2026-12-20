const mongoose = require("mongoose");
const Job = require("../models/Job");
const MAX_JOBS_PAGE_SIZE = 100;

const editableFields = [
    "companyName",
    "jobTitle",
    "location",
    "jobType",
    "salary",
    "applicationDate",
    "status",
    "jobDescription",
    "notes",
    "jobLink"
];

const getJobPayload = (body) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Request body must be a JSON object" };
    }

    const unsupportedFields = Object.keys(body).filter(
        (field) => !editableFields.includes(field)
    );

    if (unsupportedFields.length > 0) {
        return {
            error: `Unsupported field(s): ${unsupportedFields.join(", ")}`
        };
    }

    return { payload: body };
};

const handleJobError = (res, error, operation) => {
    if (error.name === "ValidationError") {
        const errors = Object.fromEntries(
            Object.entries(error.errors).map(([field, detail]) => [
                field,
                detail.message
            ])
        );

        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid job data",
            errors: {
                [error.path]: error.message
            }
        });
    }

    console.error(`${operation} failed:`, error.name);
    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};

const isValidJobId = (id) => mongoose.isObjectIdOrHexString(id);

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createJob = async (req, res) => {
    const { payload, error } = getJobPayload(req.body);

    if (error) {
        return res.status(400).json({ success: false, message: error });
    }

    try {
        const job = await Job.create(payload);

        return res.status(201).json({
            success: true,
            message: "Job application created successfully",
            data: job
        });
    } catch (createError) {
        return handleJobError(res, createError, "Create job");
    }
};

const getJobs = async (req, res) => {
    const query = req.query;
    const errors = {};
    const allowedParameters = new Set([
        "search",
        "status",
        "jobType",
        "sort",
        "page",
        "limit"
    ]);

    for (const parameter of Object.keys(query)) {
        if (!allowedParameters.has(parameter)) {
            errors[parameter] = "Unsupported query parameter";
        }
    }

    const readStringParameter = (name) => {
        const value = query[name];

        if (value === undefined) {
            return undefined;
        }

        if (typeof value !== "string") {
            errors[name] = "Must be a single string value";
            return undefined;
        }

        return value.trim();
    };

    const search = readStringParameter("search");
    const status = readStringParameter("status");
    const jobType = readStringParameter("jobType");
    const sortParameter = readStringParameter("sort");
    const sort = sortParameter === undefined ? "desc" : sortParameter.toLowerCase();

    const parsePositiveInteger = (name, defaultValue) => {
        const value = query[name];

        if (value === undefined) {
            return defaultValue;
        }

        if (typeof value !== "string" || !/^[1-9]\d*$/.test(value.trim())) {
            errors[name] = "Must be a positive integer";
            return defaultValue;
        }

        const parsedValue = Number(value);
        if (!Number.isSafeInteger(parsedValue)) {
            errors[name] = "Must be a safe integer";
            return defaultValue;
        }

        return parsedValue;
    };

    const page = parsePositiveInteger("page", 1);
    const limit = parsePositiveInteger("limit", 10);

    if (status !== undefined && !Job.schema.path("status").enumValues.includes(status)) {
        errors.status = "Must be a valid job status";
    }

    if (jobType !== undefined && !Job.schema.path("jobType").enumValues.includes(jobType)) {
        errors.jobType = "Must be a valid job type";
    }

    if (!["asc", "desc"].includes(sort)) {
        errors.sort = "Must be 'asc' or 'desc'";
    }

    if (limit > MAX_JOBS_PAGE_SIZE) {
        errors.limit = `Must not exceed ${MAX_JOBS_PAGE_SIZE}`;
    }

    const skip = (page - 1) * limit;
    if (!Number.isSafeInteger(skip)) {
        errors.page = "Requested page is too large";
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid query parameters",
            errors
        });
    }

    const filter = {};
    if (search) {
        const escapedSearch = escapeRegExp(search);
        filter.$or = [
            { companyName: { $regex: escapedSearch, $options: "i" } },
            { jobTitle: { $regex: escapedSearch, $options: "i" } }
        ];
    }
    if (status !== undefined) {
        filter.status = status;
    }
    if (jobType !== undefined) {
        filter.jobType = jobType;
    }

    try {
        const [totalRecords, jobs] = await Promise.all([
            Job.countDocuments(filter),
            Job.find(filter)
                .sort({ applicationDate: sort === "asc" ? 1 : -1 })
                .skip(skip)
                .limit(limit)
        ]);

        return res.status(200).json({
            success: true,
            message: "Jobs fetched successfully",
            data: jobs,
            pagination: {
                totalRecords,
                currentPage: page,
                totalPages: Math.ceil(totalRecords / limit),
                limit
            }
        });
    } catch (error) {
        return handleJobError(res, error, "Get jobs");
    }
};

const getJobStats = async (req, res) => {
    try {
        const [stats] = await Job.aggregate([
            {
                $group: {
                    _id: null,
                    totalApplications: { $sum: 1 },
                    applied: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Applied"] }, 1, 0]
                        }
                    },
                    underReview: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Under Review"] }, 1, 0]
                        }
                    },
                    interviewScheduled: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Interview Scheduled"] },
                                1,
                                0
                            ]
                        }
                    },
                    selected: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Selected"] }, 1, 0]
                        }
                    },
                    rejected: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "Rejected"] }, 1, 0]
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalApplications: 1,
                    applied: 1,
                    underReview: 1,
                    interviewScheduled: 1,
                    selected: 1,
                    rejected: 1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            message: "Dashboard statistics fetched successfully",
            data: stats || {
                totalApplications: 0,
                applied: 0,
                underReview: 0,
                interviewScheduled: 0,
                selected: 0,
                rejected: 0
            }
        });
    } catch (error) {
        return handleJobError(res, error, "Get job statistics");
    }
};

const getJobById = async (req, res) => {
    if (!isValidJobId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid job ID"
        });
    }

    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job application not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job application retrieved successfully",
            data: job
        });
    } catch (error) {
        return handleJobError(res, error, "Get job");
    }
};

const updateJob = async (req, res) => {
    if (!isValidJobId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid job ID"
        });
    }

    const { payload, error } = getJobPayload(req.body);

    if (error) {
        return res.status(400).json({ success: false, message: error });
    }

    if (Object.keys(payload).length === 0) {
        return res.status(400).json({
            success: false,
            message: "Provide at least one field to update"
        });
    }

    try {
        const job = await Job.findByIdAndUpdate(
            req.params.id,
            { $set: payload },
            { new: true, runValidators: true }
        );

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job application not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job application updated successfully",
            data: job
        });
    } catch (error) {
        return handleJobError(res, error, "Update job");
    }
};

const deleteJob = async (req, res) => {
    if (!isValidJobId(req.params.id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid job ID"
        });
    }

    try {
        const job = await Job.findByIdAndDelete(req.params.id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job application not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job application deleted successfully",
            data: { id: job._id }
        });
    } catch (error) {
        return handleJobError(res, error, "Delete job");
    }
};

module.exports = {
    createJob,
    getJobs,
    getJobStats,
    getJobById,
    updateJob,
    deleteJob
};
