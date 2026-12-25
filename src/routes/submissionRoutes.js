const router = require("express").Router();
const { body, param } = require("express-validator");
const Project = require("../models/Project");
const Submission = require("../models/Submission");
const upload = require("../middleware/upload");
const validate = require("../middleware/validate");
const { authenticate, allowRoles } = require("../middleware/auth");

router.use(authenticate);

router.post("/", allowRoles("student"), upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: "Attach one ZIP, PDF, DOC or DOCX file using the 'file' field." });
    const project = await Project.findById(req.body.projectId);
    if (!project || project.status !== "published") return res.status(404).json({ message: "Published project not found." });
    if (project.deadline && new Date() > project.deadline) return res.status(400).json({ message: "The submission deadline has passed." });

    const submission = await Submission.create({
      project: project._id,
      student: req.user._id,
      file: {
        originalName: req.file.originalname,
        storedName: req.file.filename,
        mimeType: req.file.mimetype,
        size: req.file.size
      }
    });
    res.status(201).json(submission);
  } catch (error) {
    if (req.file) require("fs").promises.unlink(req.file.path).catch(() => {});
    if (error.code === 11000) return res.status(409).json({ message: "You have already submitted to this project." });
    next(error);
  }
});

router.get("/mine", allowRoles("student"), async (req, res, next) => {
  try {
    const items = await Submission.find({ student: req.user._id }).populate("project", "title deadline status").sort({ createdAt: -1 });
    res.json(items);
  } catch (error) { next(error); }
});

router.get("/:id", [param("id").isMongoId()], validate, async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id).populate("project").populate("student", "name email");
    if (!submission) return res.status(404).json({ message: "Submission not found." });
    const isOwner = submission.student._id.equals(req.user._id);
    if (!isOwner && !["admin", "evaluator"].includes(req.user.role)) return res.status(403).json({ message: "Access denied." });
    res.json(submission);
  } catch (error) { next(error); }
});

router.patch("/:id/status", allowRoles("admin", "evaluator"), [
  param("id").isMongoId(),
  body("status").isIn(["under_review", "revision_requested"])
], validate, async (req, res, next) => {
  try {
    const submission = await Submission.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!submission) return res.status(404).json({ message: "Submission not found." });
    res.json(submission);
  } catch (error) { next(error); }
});

router.patch("/:id/evaluate", allowRoles("admin", "evaluator"), [
  param("id").isMongoId(),
  body("score").isFloat({ min: 0, max: 100 }),
  body("feedback").trim().notEmpty().isLength({ max: 5000 })
], validate, async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) return res.status(404).json({ message: "Submission not found." });
    submission.evaluation = {
      score: Number(req.body.score),
      feedback: req.body.feedback,
      evaluatedBy: req.user._id,
      evaluatedAt: new Date()
    };
    submission.status = "evaluated";
    await submission.save();
    res.json(submission);
  } catch (error) { next(error); }
});

module.exports = router;
