import mongoose from 'mongoose';
//this file defines the Note model using Mongoose, which is used to interact with a MongoDB database. It includes a schema for notes with fields for title, content, status, and priority. The schema also includes validation rules for each field. The model is then exported for use in other parts of the application.
export const STATUSES = ['pending', 'in-progress', 'completed'];
export const PRIORITIES = ['low', 'medium', 'high'];
//
const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    content: { type: String, default: '', trim: true, maxlength: [2000, 'Content cannot exceed 2000 characters'] },
    status: { type: String, enum: STATUSES, default: 'pending' },
    priority: { type: String, enum: PRIORITIES, default: 'medium' }
  },
  { timestamps: true }
);

export default mongoose.model('Note', noteSchema);
