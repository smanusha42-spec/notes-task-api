import { matchedData } from 'express-validator';
import Note from '../models/Note.js';
import ApiError from '../utils/ApiError.js';
import { escapeRegex } from '../utils/escapeRegex.js';

// Express 5 forwards rejected promises from async handlers to the error middleware.

export const createNote = async (req, res) => {
  const data = matchedData(req, { locations: ['body'] });
  const note = await Note.create(data);
  res.status(201).json({ success: true, data: note });
};

export const getNotes = async (req, res) => {
  const { status, priority, search, sort } = req.query;
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;

  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: pattern }, { content: pattern }];
  }

  const sortBy = sort ? sort.split(',').map((f) => f.trim()).join(' ') : '-createdAt';

  const [notes, total] = await Promise.all([
    Note.find(filter).sort(sortBy).skip((page - 1) * limit).limit(limit),
    Note.countDocuments(filter)
  ]);

  res.status(200).json({
    success: true,
    count: notes.length,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data: notes
  });
};

export const getNoteById = async (req, res) => {
  const note = await Note.findById(req.params.id);
  if (!note) throw new ApiError(404, 'Note not found');
  res.status(200).json({ success: true, data: note });
};

export const updateNote = async (req, res) => {
  const updates = matchedData(req, { locations: ['body'] });
  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'Provide at least one field to update: title, content, status, priority');
  }
  const note = await Note.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!note) throw new ApiError(404, 'Note not found');
  res.status(200).json({ success: true, data: note });
};

export const deleteNote = async (req, res) => {
  const note = await Note.findByIdAndDelete(req.params.id);
  if (!note) throw new ApiError(404, 'Note not found');
  res.status(200).json({ success: true, message: 'Note deleted' });
};
