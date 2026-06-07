import { Router } from "express";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

router.use(authenticateToken);

router.get("/", async (req, res) => {
  try {
    const { childId, milestoneId } = req.query;
    const where = { userId: req.user.id };
    if (childId) where.childId = childId;
    if (milestoneId) where.milestoneId = milestoneId;

    const photos = await prisma.photo.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    return res.json(photos);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { url, childId, milestoneId, caption, takenAt, thumbnailUrl } = req.body;

    if (!url) {
      return res.status(400).json({ error: "Photo URL is required" });
    }

    // Verify child belongs to user if provided
    if (childId) {
      const child = await prisma.child.findFirst({
        where: { id: childId, userId: req.user.id },
      });
      if (!child) {
        return res.status(404).json({ error: "Child not found" });
      }
    }

    const photo = await prisma.photo.create({
      data: {
        userId: req.user.id,
        url,
        thumbnailUrl: thumbnailUrl || null,
        childId: childId || null,
        milestoneId: milestoneId || null,
        caption: caption || null,
        takenAt: takenAt ? new Date(takenAt) : null,
        aiTags: [],
      },
    });
    return res.status(201).json(photo);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const existing = await prisma.photo.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Photo not found" });
    }

    const { caption, childId, milestoneId, selected, takenAt, aiScore, aiTags } = req.body;

    const photo = await prisma.photo.update({
      where: { id: req.params.id },
      data: {
        caption: caption !== undefined ? caption : existing.caption,
        childId: childId !== undefined ? childId : existing.childId,
        milestoneId: milestoneId !== undefined ? milestoneId : existing.milestoneId,
        selected: selected !== undefined ? selected : existing.selected,
        takenAt: takenAt !== undefined ? (takenAt ? new Date(takenAt) : null) : existing.takenAt,
        aiScore: aiScore !== undefined ? aiScore : existing.aiScore,
        aiTags: aiTags !== undefined ? aiTags : existing.aiTags,
      },
    });
    return res.json(photo);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.photo.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Photo not found" });
    }

    await prisma.photo.delete({ where: { id: req.params.id, userId: req.user.id } });
    return res.json({ message: "Photo deleted" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;