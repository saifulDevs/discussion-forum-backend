import express from 'express';
import RootPost from '../models/RootPost';
import Operation from '../models/Operation';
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
        const { startNumber } = req.body;
        const post = new RootPost({
            startNumber,
            userId: req.user.id,
        });
        await post.save();
        res.status(201).json(post);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get a single post with its full operation tree
router.get('/:id', async (req, res) => {
    try {
        const post = await RootPost.findById(req.params.id).populate('userId', 'username');
        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        const operations = await Operation.find({ rootPostId: post._id }).populate('userId', 'username');
        res.json({ post, operations });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Add an operation to a post
router.post('/:id/operations', protect, async (req: AuthRequest, res) => {
    try {
        const { parentOpId, opType, rightNumber } = req.body;
        const rootPostId = req.params.id;

        const rootPost = await RootPost.findById(rootPostId);
        if (!rootPost) {
            return res.status(404).json({ message: 'Root post not found' });
        }

        let leftNumber: number;

        if (parentOpId) {
            const parentOp = await Operation.findById(parentOpId);
            if (!parentOp) {
                return res.status(404).json({ message: 'Parent operation not found' });
            }
            if (parentOp.rootPostId.toString() !== rootPostId) {
                return res.status(400).json({ message: 'Parent operation does not belong to this root post' });
            }
            leftNumber = parentOp.resultNumber;
        } else {
            leftNumber = rootPost.startNumber;
        }

        let resultNumber: number;
        switch (opType) {
            case 'add':
                resultNumber = leftNumber + rightNumber;
                break;
            case 'sub':
                resultNumber = leftNumber - rightNumber;
                break;
            case 'mul':
                resultNumber = leftNumber * rightNumber;
                break;
            case 'div':
                if (rightNumber === 0) {
                    return res.status(400).json({ message: 'Cannot divide by zero' });
                }
                resultNumber = leftNumber / rightNumber;
                break;
            default:
                return res.status(400).json({ message: 'Invalid operation type' });
        }

        const operation = new Operation({
            rootPostId,
            parentOpId: parentOpId || null,
            userId: req.user.id,
            opType,
            leftNumber,
            rightNumber,
            resultNumber,
        });

        await operation.save();
        res.status(201).json(operation);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;
