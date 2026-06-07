import { Router } from "express";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

router.use(authenticateToken);

router.get("/", async (req, res) => {
  try {
    const books = await prisma.book.findMany({
      where: { userId: req.user.id },
      include: {
        child: { select: { name: true } },
        _count: { select: { pages: true, shareLinks: true } },
      },
      orderBy: { updatedAt: "desc" },
    });
    return res.json(books);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const { childId, title, year, coverPhotoUrl } = req.body;

    if (!childId || !title) {
      return res.status(400).json({ error: "Child ID and title are required" });
    }

    const child = await prisma.child.findFirst({
      where: { id: childId, userId: req.user.id },
    });
    if (!child) {
      return res.status(404).json({ error: "Child not found" });
    }

    const book = await prisma.book.create({
      data: {
        userId: req.user.id,
        childId,
        title,
        year: year || new Date().getFullYear(),
        coverPhotoUrl: coverPhotoUrl || null,
      },
    });

    // Auto-create three chapter pages
    await prisma.bookPage.createMany({
      data: [
        { bookId: book.id, chapter: 1, pageNumber: 1, layout: "chapter-cover", title: "Our NICU Journey", photoIds: [] },
        { bookId: book.id, chapter: 2, pageNumber: 2, layout: "chapter-cover", title: "Growth & Milestones", photoIds: [] },
        { bookId: book.id, chapter: 3, pageNumber: 3, layout: "chapter-cover", title: "Looking Forward", photoIds: [] },
      ],
    });

    const fullBook = await prisma.book.findFirst({
      where: { id: book.id, userId: req.user.id },
      include: { pages: { orderBy: { pageNumber: "asc" } }, child: true },
    });

    return res.status(201).json(fullBook);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const book = await prisma.book.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        pages: { orderBy: { pageNumber: "asc" } },
        child: true,
        shareLinks: { where: { active: true } },
      },
    });
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }
    return res.json(book);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const existing = await prisma.book.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Book not found" });
    }

    const { title, status, coverPhotoUrl, year } = req.body;

    const book = await prisma.book.update({
      where: { id: req.params.id },
      data: {
        title: title !== undefined ? title : existing.title,
        status: status || existing.status,
        coverPhotoUrl: coverPhotoUrl !== undefined ? coverPhotoUrl : existing.coverPhotoUrl,
        year: year !== undefined ? parseInt(year, 10) : existing.year,
      },
    });
    return res.json(book);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const existing = await prisma.book.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Book not found" });
    }

    await prisma.book.delete({ where: { id: req.params.id, userId: req.user.id } });
    return res.json({ message: "Book deleted" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// One-click annual update and reorder
router.post("/:id/reorder", async (req, res) => {
  try {
    const existing = await prisma.book.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { pages: true, child: true },
    });
    if (!existing) {
      return res.status(404).json({ error: "Book not found" });
    }

    // Create a new version of the book
    const newBook = await prisma.book.create({
      data: {
        userId: req.user.id,
        childId: existing.childId,
        title: `${existing.child.name}'s Year ${new Date().getFullYear()}`,
        year: new Date().getFullYear(),
        version: existing.version + 1,
        status: "draft",
      },
    });

    // Copy pages to new book
    if (existing.pages.length > 0) {
      await prisma.bookPage.createMany({
        data: existing.pages.map((page, idx) => ({
          bookId: newBook.id,
          chapter: page.chapter,
          pageNumber: idx + 1,
          layout: page.layout,
          title: page.title,
          content: page.content,
          photoIds: page.photoIds,
        })),
      });
    }

    const fullBook = await prisma.book.findFirst({
      where: { id: newBook.id, userId: req.user.id },
      include: { pages: { orderBy: { pageNumber: "asc" } }, child: true },
    });

    return res.status(201).json(fullBook);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;