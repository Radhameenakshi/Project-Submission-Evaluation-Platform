const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, required: true, trim: true, maxlength: 5000 },
  deadline: { type: Date },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["draft", "published", "closed"], default: "published" },
  allowedFileTypes: { type: [String], default: [".zip", ".pdf", ".doc", ".docx"] }
}, { timestamps: true });

projectSchema.index({ status: 1, deadline: 1 });
projectSchema.index({ createdBy: 1, createdAt: -1 });
projectSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Project", projectSchema);
