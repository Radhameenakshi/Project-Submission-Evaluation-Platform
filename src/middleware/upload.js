const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

const allowedExtensions = new Set([".zip", ".pdf", ".doc", ".docx"]);
const maxBytes = (Number(process.env.MAX_UPLOAD_MB) || 20) * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(process.cwd(), "uploads")),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${ext}`);
  }
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowedExtensions.has(ext)) return cb(Object.assign(new Error("Only ZIP, PDF, DOC and DOCX files are accepted."), { status: 400 }));
  cb(null, true);
}

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxBytes, files: 1 }
});
