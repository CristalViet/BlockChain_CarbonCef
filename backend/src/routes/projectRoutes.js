import { Router } from "express";
import { listProjects } from "../controllers/projectController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, listProjects);

export default router;

