import express from 'express';
import RootPost from '../models/RootPost';
import Comment from '../models/Comment';
import { protect, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get all root posts
router.get('/', async (req, res) => {
    try {
        const posts = await RootPost.find().populate('userId', 'username').sort({ createdAt: -1 });
        res.json(posts);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create a root post
router.post('/', protect, async (req: AuthRequest, res) => {
    try {
        const { title, content } = req.body;
        const post = new RootPost({
            title,
            content,
            userId: req.user.id,
        });
        await post.save();
        res.status(201).json(post);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get a single post with its full comment tree
router.get('/:id', async (req, res) => {
    try {
        const post = await RootPost.findById(req.params.id).populate('userId', 'username');
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const comments = await Comment.find({ rootPostId: post._id }).populate('userId', 'username');
        res.json({ post, comments });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Add a comment to a post
router.post('/:id/comments', protect, async (req: AuthRequest, res) => {
    try {
        const { parentId, content } = req.body;
        const rootPostId = req.params.id;

        const rootPost = await RootPost.findById(rootPostId);
        if (!rootPost) {
            return res.status(404).json({ message: 'Root post not found' });
        }

        if (parentId) {
            const parentComment = await Comment.findById(parentId);
            if (!parentComment) {
                return res.status(404).json({ message: 'Parent comment not found' });
            }
            if (parentComment.rootPostId.toString() !== rootPostId) {
                return res.status(400).json({ message: 'Parent comment does not belong to this root post' });
            }
        }

        const comment = new Comment({
            rootPostId,
            parentId: parentId || null,
            userId: req.user.id,
            content,
        });

        await comment.save();
        res.status(201).json(comment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;
