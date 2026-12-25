const router = require("express").Router();
const { body, param } = require("express-validator");
const Project = require("../models/Project");
const Submission = require("../models/Submission");
const { authenticate, allowRoles } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.use(authenticate);

router.post("/", allowRoles("admin", "evaluator"), [
  body("title").trim().notEmpty().isLength({ max: 140 }),
  body("description").trim().notEmpty().isLength({ max: 5000 }),
  body("deadline").optional({ values: "falsy" }).isISO8601()
], validate, async (req, res, next) => {
  try {
    const project = await Project.create({
      title: req.body.title,
      description: req.body.description,
      deadline: req.body.deadline || undefined,
      createdBy: req.user._id
    });
    res.status(201).json(project);
  } catch (error) { next(error); }
});

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === "student") filter.status = "published";
    if (req.query.status && ["draft", "published", "closed"].includes(req.query.status)) filter.status = req.query.status;
    const projects = await Project.find(filter).populate("createdBy", "name email").sort({ createdAt: -1 }).limit(100);
    res.json(projects);
  } catch (error) { next(error); }
});

router.get("/:id", [param("id").isMongoId()], validate, async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id).populate("createdBy", "name email");
    if (!project) return res.status(404).json({ message: "Project not found." });
    if (req.user.role === "student" && project.status !== "published") return res.status(404).json({ message: "Project not found." });
    res.json(project);
  } catch (error) { next(error); }
});

router.patch("/:id/status", allowRoles("admin", "evaluator"), [
  param("id").isMongoId(),
  body("status").isIn(["draft", "published", "closed"])
], validate, async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!project) return res.status(404).json({ message: "Project not found." });
    res.json(project);
  } catch (error) { next(error); }
});

router.get("/:id/submissions", allowRoles("admin", "evaluator"), [param("id").isMongoId()], validate, async (req, res, next) => {
  try {
    const submissions = await Submission.find({ project: req.params.id })
      .populate("student", "name email")
      .sort({ createdAt: -1 });
    res.json(submissions);
  } catch (error) { next(error); }
});

module.exports = router;
