import { Router } from "express";
import User from "../models/User.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

const router = Router();
const validRoles = ["admin", "editor", "viewer"];

router.use(requireAuth, requirePermission("users:read"));

router.get("/", async (_req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select("name email role createdAt");
    return res.json({ users });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id/role", requirePermission("users:manage"), async (req, res, next) => {
  const { role } = req.body;
  if (!validRoles.includes(role)) {
    return res.status(400).json({ message: "Choose a valid role." });
  }

  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ message: "User not found." });
    }
    if (target.role === "admin" && role !== "admin") {
      const adminCount = await User.countDocuments({ role: "admin" });
      if (adminCount <= 1) {
        return res.status(409).json({ message: "At least one administrator must remain." });
      }
    }
    target.role = role;
    await target.save();
    return res.json({
      user: { id: target.id, name: target.name, email: target.email, role: target.role },
    });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", requirePermission("users:manage"), async (req, res, next) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: "You can’t delete your own account here." });
  }

  try {
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ message: "User not found." });
    }
    if (target.role === "admin" && (await User.countDocuments({ role: "admin" })) <= 1) {
      return res.status(409).json({ message: "At least one administrator must remain." });
    }
    await target.deleteOne();
    return res.json({ message: "User removed." });
  } catch (error) {
    return next(error);
  }
});

export default router;
