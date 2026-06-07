import { Router } from "express";
import Anthropic from "@anthropic-ai/sdk";
import prisma from "../config/db.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

router.use(authenticateToken);

const getClient = () => {
  if (!process.env.ANTHROPIC_API_KEY) {
    return null;
  }
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
};

// AI Photo Curation Pipeline
router.post("/curate", async (req, res) => {
  try {
    const { childId, milestoneId } = req.body;

    if (!childId) {
      return res.status(400).json({ error: "Child ID is required" });
    }

    const child = await prisma.child.findFirst({
      where: { id: childId, userId: req.user.id },
    });
    if (!child) {
      return res.status(404).json({ error: "Child not found" });
    }

    const photos = await prisma.photo.findMany({
      where: { userId: req.user.id, childId },
      orderBy: { createdAt: "desc" },
    });

    if (photos.length === 0) {
      return res.json({ curated: [], message: "No photos found for this child" });
    }

    const milestones = await prisma.milestone.findMany({
      where: { childId },
      orderBy: [{ chapter: "asc" }, { expectedAgeWeeks: "asc" }],
    });

    const client = getClient();
    if (!client) {
      // Fallback: simple scoring without AI
      const scored = photos.map((photo, idx) => ({
        ...photo,
        aiScore: photo.caption ? 0.8 : 0.5,
        suggested: idx < 20,
      }));
      return res.json({
        curated: scored.filter((p) => p.suggested),
        message: "AI not configured — using basic curation",
      });
    }

    const photoDescriptions = photos.slice(0, 50).map((p, i) => (
      `Photo ${i + 1} (id: ${p.id}): caption="${p.caption || "none"}", taken=${p.takenAt || "unknown"}, tags=[${p.aiTags.join(",")}]`
    )).join("\n");

    const milestoneList = milestones.map((m) => (
      `${m.title} (chapter ${m.chapter}, status: ${m.status}, age: ${m.expectedAgeWeeks}w)`
    )).join("\n");

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `You are a photo book curator for a NICU/medically complex child named ${child.name}.

Child info:
- Born: ${child.birthDate}
- Due date: ${child.dueDate || "N/A (full term)"}
- NICU days: ${child.nicuDays || "N/A"}
- Conditions: ${child.conditions.join(", ") || "None specified"}

Milestones:
${milestoneList}

Available photos:
${photoDescriptions}

Select the best photos for a photo book. Return a JSON array of photo IDs that should be included, scored 0-1 for quality/relevance. Format:
[{"id": "photo-id", "score": 0.9, "suggestedMilestone": "milestone title or null", "reason": "why this photo"}]

Pick up to 20 photos that best tell this child's story across all three chapters.`,
        },
      ],
    });

    let curated = [];
    try {
      const text = response.content[0].text;
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        curated = JSON.parse(jsonMatch[0]);
      }
    } catch {
      curated = photos.slice(0, 20).map((p) => ({ id: p.id, score: 0.7 }));
    }

    // Update photo scores in DB
    for (const item of curated) {
      await prisma.photo.update({
        where: { id: item.id, userId: req.user.id },
        data: {
          aiScore: item.score || 0.7,
          selected: true,
        },
      }).catch(() => {});
    }

    return res.json({ curated, message: "AI curation complete" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// AI Layout Suggestion
router.post("/suggest-layout", async (req, res) => {
  try {
    const { bookId } = req.body;

    if (!bookId) {
      return res.status(400).json({ error: "Book ID is required" });
    }

    const book = await prisma.book.findFirst({
      where: { id: bookId, userId: req.user.id },
      include: {
        pages: true,
        child: { include: { milestones: true } },
      },
    });
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    const selectedPhotos = await prisma.photo.findMany({
      where: { userId: req.user.id, childId: book.childId, selected: true },
      orderBy: { aiScore: "desc" },
    });

    const client = getClient();
    if (!client) {
      // Fallback layout
      const layouts = ["single-photo", "two-photo-grid", "photo-with-text", "three-photo-collage"];
      const suggestions = selectedPhotos.slice(0, 15).map((photo, idx) => ({
        pageNumber: idx + 1,
        layout: layouts[idx % layouts.length],
        photoIds: [photo.id],
        chapter: idx < 5 ? 1 : idx < 10 ? 2 : 3,
      }));
      return res.json({ suggestions, message: "AI not configured — using default layout" });
    }

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: `You are designing a photo book layout for ${book.child.name}'s medical journey book.

Book has 3 chapters:
1. "Our NICU Journey" - hospital, early days
2. "Growth & Milestones" - development achievements
3. "Looking Forward" - celebrations, family

Available photos: ${selectedPhotos.length} selected photos.
Available layouts: single-photo, two-photo-grid, photo-with-text, three-photo-collage, chapter-cover, full-bleed.

Suggest a page layout plan. Return JSON array:
[{"pageNumber": 1, "chapter": 1, "layout": "layout-type", "title": "optional page title"}]

Create a warm, professional layout with 10-15 pages total.`,
        },
      ],
    });

    let suggestions = [];
    try {
      const text = response.content[0].text;
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        suggestions = JSON.parse(jsonMatch[0]);
      }
    } catch {
      suggestions = [];
    }

    return res.json({ suggestions, message: "Layout suggestions ready" });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;