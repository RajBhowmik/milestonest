import { Router } from "express";
import { v4 as uuidv4 } from "uuid";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

// Create share link (auth required)
router.post("/:bookId/share", authenticateToken, async (req, res) => {
  try {
    const book = await prisma.book.findFirst({
      where: { id: req.params.bookId, userId: req.user.id },
    });
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    const { label, role, expiresAt } = req.body;

    const shareLink = await prisma.shareLink.create({
      data: {
        bookId: req.params.bookId,
        token: uuidv4(),
        label: label || null,
        role: role || "viewer",
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });
    return res.status(201).json(shareLink);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// List share links for a book
router.get("/:bookId/shares", authenticateToken, async (req, res) => {
  try {
    const book = await prisma.book.findFirst({
      where: { id: req.params.bookId, userId: req.user.id },
    });
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    const links = await prisma.shareLink.findMany({
      where: { bookId: req.params.bookId },
      orderBy: { createdAt: "desc" },
    });
    return res.json(links);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Revoke share link
router.delete("/shares/:id", authenticateToken, async (req, res) => {
  try {
    const link = await prisma.shareLink.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { book: true },
    });
    if (!link || link.book.userId !== req.user.id) {
      return res.status(404).json({ error: "Share link not found" });
    }

    await prisma.shareLink.update({
      where: { id: req.params.id, userId: req.user.id },
      data: { active: false },
    });
    return res.json({ message: "Share link revoked" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Access shared book (no auth)
router.get("/shared/:token", async (req, res) => {
  try {
    const link = await prisma.shareLink.findUnique({
      where: { token: req.params.token },
    });

    if (!link || !link.active) {
      return res.status(404).json({ error: "Share link not found or expired" });
    }

    if (link.expiresAt && new Date() > link.expiresAt) {
      return res.status(410).json({ error: "Share link has expired" });
    }

    const book = await prisma.book.findFirst({
      where: { id: link.bookId, userId: req.user.id },
      include: {
        pages: { orderBy: { pageNumber: "asc" } },
        child: { select: { name: true } },
      },
    });

    return res.json({ book, role: link.role });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;