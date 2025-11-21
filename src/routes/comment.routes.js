import { Router } from 'express';
import * as commentController from '../controllers/comment.controller.js';
import { validateComment } from '../middlewares/validator.middleware.js';

const router = Router();

/**
 * @openapi
 * /comments:
 *   get:
 *     summary: List all comments
 *     tags: [Comments]
 *     responses:
 *       200:
 *         description: Array of comments
 */
router.get('/', commentController.getAllComments);

/**
 * @openapi
 * /comments/{postId}/comments:
 *   get:
 *     summary: List comments for a specific post
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Array of comments
 *       404:
 *         description: Post not found
 */
router.get('/:postId/comments', commentController.getCommentsByPostId);

/**
 * @openapi
 * /comments/{postId}/comments:
 *   post:
 *     summary: Create a comment for a post
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *     responses:
 *       201:
 *         description: Comment created
 *       400:
 *         description: Validation error
 *       404:
 *         description: Post not found
 */
router.post('/:postId/comments', validateComment, commentController.createCommentForPost);

export default router;