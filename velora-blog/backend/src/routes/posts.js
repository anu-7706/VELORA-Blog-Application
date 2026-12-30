import { Router } from 'express';
import sanitizeHtml from 'sanitize-html';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
const router = Router();
const clean = html => sanitizeHtml(html, { allowedTags: ['p','br','b','strong','i','em','u','h2','h3','blockquote','ul','ol','li','a'], allowedAttributes: { a: ['href','target','rel'] }, allowedSchemes: ['http','https','mailto'] });
const populate = q => q.populate('author', 'name bio avatar');
router.get('/', async (req, res) => {
  try {
    const { q, category, sort = 'latest', mine } = req.query;
    const filter = {};
    if (category && category !== 'All stories') filter.category = category;
    if (q) filter.$text = { $search: q };
    if (mine === 'true') { if (!req.headers.authorization) return res.status(401).json({ message: 'Sign in required.' }); }
    let query = Post.find(filter);
    if (sort === 'popular') query = query.sort({ likes: -1, createdAt: -1 }); else query = query.sort({ createdAt: -1 });
    if (mine === 'true') { const token = req.headers.authorization?.split(' ')[1]; const jwt = await import('jsonwebtoken'); const decoded = jwt.default.verify(token, process.env.JWT_SECRET); filter.author = decoded.id; query = Post.find(filter).sort({ createdAt: -1 }); }
    const posts = await populate(query).limit(60);
    res.json({ posts });
  } catch { res.status(500).json({ message: 'Could not load stories.' }); }
});
router.get('/:id', async (req, res) => {
  try { const post = await populate(Post.findById(req.params.id)); if (!post) return res.status(404).json({ message: 'Story not found.' }); res.json({ post }); }
  catch { res.status(404).json({ message: 'Story not found.' }); }
});
router.post('/', protect, async (req, res) => {
  try {
    const { title, subtitle, content, excerpt, coverImage, category, tags } = req.body;
    if (!title?.trim() || !content?.trim()) return res.status(400).json({ message: 'A title and story content are required.' });
    const safeContent = clean(content);
    const post = await Post.create({ title, subtitle, content: safeContent, excerpt: excerpt || title, coverImage, category, tags: Array.isArray(tags) ? tags : [], author: req.user._id, readMinutes: Math.max(1, Math.ceil(safeContent.replace(/<[^>]*>/g, '').split(/\s+/).length / 200)) });
    res.status(201).json({ post: await populate(Post.findById(post._id)) });
  } catch { res.status(500).json({ message: 'Could not publish this story.' }); }
});
router.put('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Story not found.' });
    if (!post.author.equals(req.user._id)) return res.status(403).json({ message: 'You can only edit your own stories.' });
    const fields = ['title','subtitle','excerpt','coverImage','category','tags'];
    fields.forEach(k => { if (req.body[k] !== undefined) post[k] = req.body[k]; });
    if (req.body.content !== undefined) post.content = clean(req.body.content);
    await post.save(); res.json({ post: await populate(Post.findById(post._id)) });
  } catch { res.status(500).json({ message: 'Could not update story.' }); }
});
router.delete('/:id', protect, async (req, res) => {
  try { const post = await Post.findById(req.params.id); if (!post) return res.status(404).json({ message: 'Story not found.' }); if (!post.author.equals(req.user._id)) return res.status(403).json({ message: 'Not your story.' }); await post.deleteOne(); res.json({ message: 'Story deleted.' }); }
  catch { res.status(500).json({ message: 'Could not delete story.' }); }
});
router.post('/:id/like', protect, async (req, res) => {
  try { const post = await Post.findById(req.params.id); if (!post) return res.status(404).json({ message: 'Story not found.' }); const liked = post.likes.some(id => id.equals(req.user._id)); post.likes = liked ? post.likes.filter(id => !id.equals(req.user._id)) : [...post.likes, req.user._id]; await post.save(); res.json({ likes: post.likes.length, liked: !liked }); }
  catch { res.status(500).json({ message: 'Could not update like.' }); }
});
router.post('/:id/bookmark', protect, async (req, res) => {
  try { const user = await User.findById(req.user._id); const id = req.params.id; const saved = user.bookmarks.some(x => x.toString() === id); user.bookmarks = saved ? user.bookmarks.filter(x => x.toString() !== id) : [...user.bookmarks, id]; await user.save(); res.json({ bookmarked: !saved }); }
  catch { res.status(500).json({ message: 'Could not update bookmark.' }); }
});
router.get('/saved/mine', protect, async (req, res) => { const user = await User.findById(req.user._id); const posts = await populate(Post.find({ _id: { $in: user.bookmarks } }).sort({ createdAt: -1 })); res.json({ posts }); });
export default router;
