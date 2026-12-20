const express = require("express");
const {
    createJob,
    getJobs,
    getJobStats,
    getJobById,
    updateJob,
    deleteJob
} = require("../controllers/jobController");

const router = express.Router();

router.route("/").post(createJob).get(getJobs);
router.get("/stats", getJobStats);
router.route("/:id").get(getJobById).put(updateJob).delete(deleteJob);

module.exports = router;
