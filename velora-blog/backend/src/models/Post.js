import mongoose from 'mongoose';
const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  subtitle: { type: String, default: '', maxlength: 220 },
  content: { type: String, required: true },
  excerpt: { type: String, default: '', maxlength: 260 },
  coverImage: { type: String, default: '' },
  category: { type: String, default: 'Culture' },
  tags: [{ type: String }],
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  readMinutes: { type: Number, default: 3 }
}, { timestamps: true });
postSchema.index({ title: 'text', subtitle: 'text', content: 'text', tags: 'text' });
export default mongoose.model('Post', postSchema);
