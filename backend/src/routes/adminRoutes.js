import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { User } from "../models/User.js";
import { Project } from "../models/Project.js";

const router = Router();

// Users
router.get("/users", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const users = await User.find({}).select("-password").lean();
    res.json(
      users.map((u) => ({
        id: u._id.toString(),
        email: u.email,
        role: u.role,
        wallet: u.wallet || null,
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Unable to fetch users" });
  }
});

router.post("/users/:id/role", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!["USER", "AUDITOR", "ADMIN"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json({ id: updated._id.toString(), email: updated.email, role: updated.role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Unable to update role" });
  }
});

// Projects
router.post("/projects", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !description) return res.status(400).json({ message: "Missing fields" });
    const created = await Project.create({ name, description });
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Unable to create project" });
  }
});

router.patch("/projects/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;
    const update = {};
    if (name) update.name = name;
    if (description) update.description = description;
    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Unable to update project" });
  }
});

router.delete("/projects/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Unable to delete project" });
  }
});

export default router;

