const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  file: {
    originalName: { type: String, required: true },
    storedName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true }
  },
  status: { type: String, enum: ["submitted", "under_review", "evaluated", "revision_requested"], default: "submitted" },
  evaluation: {
    score: { type: Number, min: 0, max: 100 },
    feedback: { type: String, maxlength: 5000 },
    evaluatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    evaluatedAt: Date
  }
}, { timestamps: true });

submissionSchema.index({ project: 1, student: 1 }, { unique: true });
submissionSchema.index({ project: 1, status: 1, createdAt: -1 });
submissionSchema.index({ student: 1, createdAt: -1 });

module.exports = mongoose.model("Submission", submissionSchema);
