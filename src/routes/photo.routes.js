// src/routes/photo.routes.js
import { Router } from 'express';
import * as photoController from '../controllers/photo.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import upload from '../middlewares/multer.middleware.js';

const router = Router();

// A user must be logged in for all photo routes
router.use(authMiddleware);

/**
 * @openapi
 * /photos:
 *   get:
 *     summary: List the authenticated user's photos
 *     tags: [Photos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of photos
 */
router.get('/', photoController.getUserPhotos);

/**
 * @openapi
 * /photos/{id}:
 *   delete:
 *     summary: Delete a user photo
 *     tags: [Photos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Photo deleted
 *       404:
 *         description: Photo not found
 */
router.delete('/:id', photoController.deleteUserPhoto);

/**
 * @openapi
 * /photos/upload:
 *   post:
 *     summary: Upload a new photo
 *     tags: [Photos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - photo
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Photo uploaded
 *       400:
 *         description: Validation or upload error
 */
// The 'upload' middleware processes the file upload with the field name 'photo'
router.post('/upload', upload.single('photo'), photoController.uploadPhoto);

export default router;