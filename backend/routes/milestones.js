import { Router } from "express";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

router.use(authenticateToken);

// Default milestone templates for NICU/medically complex children
const DEFAULT_TEMPLATES = [
  // Chapter 1: NICU Journey
  { title: "First breath on my own", category: "medical", typicalAgeWeeks: 0, chapter: 1, description: "The day I started breathing independently" },
  { title: "First kangaroo care", category: "bonding", typicalAgeWeeks: 0, chapter: 1, description: "First skin-to-skin time with mom or dad" },
  { title: "First bottle or breastfeed", category: "feeding", typicalAgeWeeks: 1, chapter: 1, description: "My first successful oral feeding" },
  { title: "Off the monitors", category: "medical", typicalAgeWeeks: 2, chapter: 1, description: "The day I was free from wires" },
  { title: "Homecoming day", category: "milestone", typicalAgeWeeks: 4, chapter: 1, description: "The day I finally came home" },
  // Chapter 2: Growth & Milestones (corrected age)
  { title: "First social smile", category: "social", typicalAgeWeeks: 6, chapter: 2, description: "My first real smile at someone" },
  { title: "Holding my head up", category: "motor", typicalAgeWeeks: 12, chapter: 2, description: "Getting stronger every day" },
  { title: "Rolling over", category: "motor", typicalAgeWeeks: 16, chapter: 2, description: "Look what I can do!" },
  { title: "First laugh", category: "social", typicalAgeWeeks: 16, chapter: 2, description: "The sweetest sound" },
  { title: "Sitting up", category: "motor", typicalAgeWeeks: 24, chapter: 2, description: "Sitting on my own" },
  { title: "First solid food", category: "feeding", typicalAgeWeeks: 26, chapter: 2, description: "Trying real food for the first time" },
  { title: "First word", category: "language", typicalAgeWeeks: 40, chapter: 2, description: "My first word!" },
  { title: "Crawling", category: "motor", typicalAgeWeeks: 36, chapter: 2, description: "On the move" },
  { title: "First steps", category: "motor", typicalAgeWeeks: 52, chapter: 2, description: "Walking on my own" },
  // Chapter 3: Looking Forward
  { title: "First birthday", category: "celebration", typicalAgeWeeks: 52, chapter: 3, description: "One whole year!" },
  { title: "First trip outside", category: "adventure", typicalAgeWeeks: 8, chapter: 3, description: "Exploring the world" },
  { title: "Meeting a sibling or pet", category: "family", typicalAgeWeeks: 4, chapter: 3, description: "Growing our family connections" },
];

function calculateCorrectedAgeWeeks(birthDate, dueDate, typicalAgeWeeks) {
  if (!dueDate) return typicalAgeWeeks;
  const diffMs = new Date(dueDate).getTime() - new Date(birthDate).getTime();
  const prematureWeeks = Math.max(0, Math.round(diffMs / (7 * 24 * 60 * 60 * 1000)));
  // For chapter 1 (NICU) milestones, don't adjust
  return typicalAgeWeeks + prematureWeeks;
}

router.get("/:childId/milestones", async (req, res) => {
  try {
    const child = await prisma.child.findFirst({
      where: { id: req.params.childId, userId: req.user.id },
    });
    if (!child) {
      return res.status(404).json({ error: "Child not found" });
    }

    const milestones = await prisma.milestone.findMany({
      where: { childId: req.params.childId },
      include: { photos: true },
      orderBy: [{ chapter: "asc" }, { expectedAgeWeeks: "asc" }],
    });
    return res.json(milestones);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post("/:childId/milestones", async (req, res) => {
  try {
    const child = await prisma.child.findFirst({
      where: { id: req.params.childId, userId: req.user.id },
    });
    if (!child) {
      return res.status(404).json({ error: "Child not found" });
    }

    const { title, description, category, expectedAgeWeeks, chapter, achievedDate } = req.body;

    if (!title || !category || expectedAgeWeeks === undefined || !chapter) {
      return res.status(400).json({ error: "Title, category, expectedAgeWeeks, and chapter are required" });
    }

    const correctedAgeWeeks = calculateCorrectedAgeWeeks(
      child.birthDate,
      child.dueDate,
      parseInt(expectedAgeWeeks, 10)
    );

    const milestone = await prisma.milestone.create({
      data: {
        childId: req.params.childId,
        title,
        description: description || null,
        category,
        expectedAgeWeeks: parseInt(expectedAgeWeeks, 10),
        correctedAgeWeeks: child.dueDate ? correctedAgeWeeks : null,
        chapter: parseInt(chapter, 10),
        achievedDate: achievedDate ? new Date(achievedDate) : null,
        status: achievedDate ? "achieved" : "upcoming",
      },
    });
    return res.status(201).json(milestone);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post("/:childId/milestones/generate", async (req, res) => {
  try {
    const child = await prisma.child.findFirst({
      where: { id: req.params.childId, userId: req.user.id },
    });
    if (!child) {
      return res.status(404).json({ error: "Child not found" });
    }

    const existingCount = await prisma.milestone.count({
      where: { childId: req.params.childId },
    });
    if (existingCount > 0) {
      return res.status(409).json({ error: "Milestones already generated for this child" });
    }

    const milestones = await prisma.milestone.createMany({
      data: DEFAULT_TEMPLATES.map((t) => {
        const correctedAgeWeeks = calculateCorrectedAgeWeeks(
          child.birthDate,
          child.dueDate,
          t.typicalAgeWeeks
        );
        return {
          childId: child.id,
          title: t.title,
          description: t.description,
          category: t.category,
          expectedAgeWeeks: t.typicalAgeWeeks,
          correctedAgeWeeks: child.dueDate ? correctedAgeWeeks : null,
          chapter: t.chapter,
          status: "upcoming",
        };
      }),
    });

    const created = await prisma.milestone.findMany({
      where: { childId: req.params.childId },
      orderBy: [{ chapter: "asc" }, { expectedAgeWeeks: "asc" }],
    });

    return res.status(201).json(created);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const milestone = await prisma.milestone.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { child: true },
    });
    if (!milestone || milestone.child.userId !== req.user.id) {
      return res.status(404).json({ error: "Milestone not found" });
    }

    const { title, description, achievedDate, status, category, chapter } = req.body;

    const updated = await prisma.milestone.update({
      where: { id: req.params.id },
      data: {
        title: title !== undefined ? title : milestone.title,
        description: description !== undefined ? description : milestone.description,
        achievedDate: achievedDate !== undefined ? (achievedDate ? new Date(achievedDate) : null) : milestone.achievedDate,
        status: status || milestone.status,
        category: category || milestone.category,
        chapter: chapter !== undefined ? parseInt(chapter, 10) : milestone.chapter,
      },
    });
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;