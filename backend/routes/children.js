import { Router } from "express";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

router.use(authenticateToken);

router.get("/", async (req, res) => {
  try {
    const children = await prisma.child.findMany({
      where: { userId: req.user.id },
      include: { _count: { select: { milestones: true, photos: true, books: true } } },
      orderBy: { createdAt: "desc" },
    });
    return res.json(children);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, birthDate, dueDate, conditions, nicuDays, avatarUrl } = req.body;

    if (!name || !birthDate) {
      return res.status(400).json({ error: "Name and birth date are required" });
    }

    const child = await prisma.child.create({
      data: {
        userId: req.user.id,
        name,
        birthDate: new Date(birthDate),
        dueDate: dueDate ? new Date(dueDate) : null,
        conditions: conditions || [],
        nicuDays: nicuDays ? parseInt(nicuDays, 10) : null,
        avatarUrl: avatarUrl || null,
      },
    });
    return res.status(201).json(child);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const child = await prisma.child.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        milestones: { orderBy: { expectedAgeWeeks: "asc" } },
        _count: { select: { photos: true, books: true } },
      },
    });
    if (!child) {
      return res.status(404).json({ error: "Child not found" });
    }
    return res.json(child);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { name, birthDate, dueDate, conditions, nicuDays, avatarUrl } = req.body;

    const existing = await prisma.child.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Child not found" });
    }

    const child = await prisma.child.update({
      where: { id: req.params.id },
      data: {
        name: name || existing.name,
        birthDate: birthDate ? new Date(birthDate) : existing.birthDate,
        dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : existing.dueDate,
        conditions: conditions !== undefined ? conditions : existing.conditions,
        nicuDays: nicuDays !== undefined ? (nicuDays ? parseInt(nicuDays, 10) : null) : existing.nicuDays,
        avatarUrl: avatarUrl !== undefined ? avatarUrl : existing.avatarUrl,
      },
    });
    return res.json(child);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.child.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Child not found" });
    }

    await prisma.child.delete({ where: { id: req.params.id, userId: req.user.id } });
    return res.json({ message: "Child deleted" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;