import express from 'express';
import Note from '../models/Note.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth protection to all note routes
router.use(protect);

// READ: Users see their own notes. Lead and Admin see all notes.
router.get('/', async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'User') {
      query = { user: req.user._id };
    }
    // Leads and Admins query all notes (query = {})

    const notes = await Note.find(query).sort({ isPinned: -1, updatedAt: -1 });
    res.status(200).json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE: Saves note with author's user ID and role metadata
router.post('/', async (req, res) => {
  try {
    const { title, content, category, isPinned } = req.body;
    const newNote = await Note.create({
      user: req.user._id,
      creatorName: req.user.name,
      title,
      content,
      category,
      isPinned: isPinned || false,
    });
    res.status(201).json(newNote);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// UPDATE: Admin can update any note. User & Lead can only update their own notes.
router.put('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    // Authorization check
    if (req.user.role !== 'Admin' && note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You are only authorized to edit your own notes' });
    }

    const updatedNote = await Note.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.status(200).json(updatedNote);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE: Admin can delete any note. User & Lead can only delete their own notes.
router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ error: 'Note not found' });

    // Authorization check
    if (req.user.role !== 'Admin' && note.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You are only authorized to delete your own notes' });
    }

    await Note.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Note deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;