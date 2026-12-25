import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { rolePermissions } from "../permissions.js";

const router = Router();

router.get("/", requireAuth, (req, res) => {
  res.json({
    role: req.user.role,
    permissions: rolePermissions[req.user.role],
    summary: {
      admin: "Manage your team and control access across the workspace.",
      editor: "Create and update shared workspace content.",
      viewer: "Explore workspace content with read-only access.",
    }[req.user.role],
  });
});

export default router;
