import { Router } from "express";
import Document from "../models/Document.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

const router = Router();

router.use(requireAuth, requirePermission("content:read"));

router.get("/", async (_req, res, next) => {
  try {
    const documents = await Document.find()
      .sort({ updatedAt: -1 })
      .populate("createdBy", "name");
    return res.json({ documents });
  } catch (error) {
    return next(error);
  }
});

router.post("/", requirePermission("content:write"), async (req, res, next) => {
  const { title, body, category } = req.body;
  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ message: "A document title is required." });
  }
  if (body !== undefined && typeof body !== "string") {
    return res.status(400).json({ message: "Document content must be text." });
  }
  if (category !== undefined && typeof category !== "string") {
    return res.status(400).json({ message: "Document category must be text." });
  }

  try {
    const document = await Document.create({
      title: title.trim(),
      body: body ?? "",
      category: category?.trim() || "General",
      createdBy: req.user.id,
    });
    return res.status(201).json({ document });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id", requirePermission("content:write"), async (req, res, next) => {
  const { title, body, category } = req.body;
  if (
    (title !== undefined && (typeof title !== "string" || !title.trim())) ||
    (body !== undefined && typeof body !== "string") ||
    (category !== undefined && typeof category !== "string")
  ) {
    return res.status(400).json({ message: "Enter a valid title, content, and category." });
  }

  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ message: "Document not found." });
    }
    if (title !== undefined) document.title = title.trim();
    if (body !== undefined) document.body = body;
    if (category !== undefined) document.category = category.trim() || "General";
    await document.save();
    return res.json({ document });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", requirePermission("content:write"), async (req, res, next) => {
  try {
    const document = await Document.findByIdAndDelete(req.params.id);
    if (!document) {
      return res.status(404).json({ message: "Document not found." });
    }
    return res.json({ message: "Document removed." });
  } catch (error) {
    return next(error);
  }
});

export default router;
