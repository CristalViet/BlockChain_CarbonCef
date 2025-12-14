import { Router } from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import {
  approveClaim,
  createClaim,
  getClaim,
  listClaims,
  rejectClaim,
  uploadClaimFile,
} from "../controllers/claimController.js";
import { requireAuth, requireAuditor } from "../middleware/auth.js";

const router = Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, "..", "..", "uploads");

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    const allowed = ["application/pdf", "image/png", "image/jpeg"];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Invalid file type"));
    }
    cb(null, true);
  },
});

router.post("/", requireAuth, createClaim);
router.get("/", requireAuth, listClaims);
router.get("/:id", requireAuth, getClaim);
router.post("/:id/approve", requireAuth, requireAuditor, approveClaim);
router.post("/:id/reject", requireAuth, requireAuditor, rejectClaim);
router.post("/:id/files", requireAuth, upload.single("file"), uploadClaimFile);

export default router;

