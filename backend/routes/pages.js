import { Router } from "express";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

router.use(authenticateToken);

router.get("/:bookId/pages", async (req, res) => {
  try {
    const book = await prisma.book.findFirst({
      where: { id: req.params.bookId, userId: req.user.id },
    });
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    const pages = await prisma.bookPage.findMany({
      where: { bookId: req.params.bookId },
      orderBy: { pageNumber: "asc" },
    });
    return res.json(pages);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post("/:bookId/pages", async (req, res) => {
  try {
    const book = await prisma.book.findFirst({
      where: { id: req.params.bookId, userId: req.user.id },
    });
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    const { chapter, layout, title, content, photoIds } = req.body;

    const lastPage = await prisma.bookPage.findFirst({
      where: { bookId: req.params.bookId },
      orderBy: { pageNumber: "desc" },
    });

    const page = await prisma.bookPage.create({
      data: {
        bookId: req.params.bookId,
        chapter: chapter || 1,
        pageNumber: (lastPage?.pageNumber || 0) + 1,
        layout: layout || "single-photo",
        title: title || null,
        content: content || null,
        photoIds: photoIds || [],
      },
    });
    return res.status(201).json(page);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const page = await prisma.bookPage.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { book: true },
    });
    if (!page || page.book.userId !== req.user.id) {
      return res.status(404).json({ error: "Page not found" });
    }

    const { chapter, pageNumber, layout, title, content, photoIds } = req.body;

    const updated = await prisma.bookPage.update({
      where: { id: req.params.id, userId: req.user.id },
      data: {
        chapter: chapter !== undefined ? chapter : page.chapter,
        pageNumber: pageNumber !== undefined ? pageNumber : page.pageNumber,
        layout: layout || page.layout,
        title: title !== undefined ? title : page.title,
        content: content !== undefined ? content : page.content,
        photoIds: photoIds !== undefined ? photoIds : page.photoIds,
      },
    });
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const page = await prisma.bookPage.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { book: true },
    });
    if (!page || page.book.userId !== req.user.id) {
      return res.status(404).json({ error: "Page not found" });
    }

    await prisma.bookPage.delete({ where: { id: req.params.id, userId: req.user.id } });
    return res.json({ message: "Page deleted" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;