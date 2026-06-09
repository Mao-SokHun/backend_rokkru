// ============= Start mentor routes =============
import { Router } from 'express';
import { protect } from '../../../middleware/auth/auth.js';
import { authorize } from '../../../middleware/auth/rbacAuthorize.js';
import * as mentorController from '../../../controllers/mentor_system/mentorController.js';
import * as skillsController from '../../../controllers/mentor_system/mentorSkillsController.js';
import * as portfolioController from '../../../controllers/mentor_system/mentorPortfolioController.js';
import { portfolioUpload } from '../../../middleware/mentor_system/portfolioUpload.js';
import { profilePictureUpload } from '../../../middleware/mentor_system/profilePictureUpload.js';
import * as experienceController from '../../../controllers/mentor_system/mentorExperienceController.js';
import * as postsController from '../../../controllers/mentor_system/mentorPostsController.js';
import * as analyticsController from '../../../controllers/mentor_system/mentorAnalyticsController.js';
import * as profileViewController from '../../../controllers/mentor_system/mentorProfileViewController.js';
import * as provinceController from '../../../controllers/mentor_system/provinceController.js';

const router = Router();

// Start mentor auth middleware
const mentorAuth = [protect, authorize('mentor', 'teacher')];
// End mentor auth middleware

// ============= Start static routes (before :userId) =============

/**
 * @swagger
 * /api/v1/portfolio-files/{mentorId}/{filename}:
 *   get:
 *     summary: Download a portfolio file
 *     description: Public file download for portfolio attachments stored on disk.
 *     tags: [Mentor Portfolio]
 *     parameters:
 *       - in: path
 *         name: mentorId
 *         required: true
 *         schema: { type: integer, example: 136 }
 *       - in: path
 *         name: filename
 *         required: true
 *         schema: { type: string, example: "1710000000-abc123.pdf" }
 *     responses:
 *       200:
 *         description: File stream (PDF, JPEG, PNG, or WebP)
 *         content:
 *           application/pdf:
 *             schema: { type: string, format: binary }
 *           image/jpeg:
 *             schema: { type: string, format: binary }
 *           image/png:
 *             schema: { type: string, format: binary }
 *           image/webp:
 *             schema: { type: string, format: binary }
 *       400:
 *         description: Invalid mentor id or filename
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/MentorApiError' }
 *       404:
 *         description: File not found
 */
router.get('/portfolio-files/:mentorId/:filename', portfolioController.servePortfolioFile);
router.get('/profile-pictures/:userId/:filename', mentorController.serveProfilePicture);
router.get('/mentors', mentorController.listMentors);
router.get('/mentors/search', mentorController.searchMentors);
router.get('/mentors/skill/listAllSkill', skillsController.listSkill);
router.get('/mentors/provinces/listAll', provinceController.listAllProvinces);
router.get('/mentors/posts', postsController.listPublishedPosts);
router.get('/mentors/posts/:postId', postsController.getPostById);
router.get('/mentors/posts/:postId/legacy', postsController.getPostByIdLegacy);
router.post('/mentors/:userId/profile-views', profileViewController.recordProfileView);
// ============= End static routes (before :userId) =============

// ============= Start /mentors/me routes =============
router.get('/mentors/me', ...mentorAuth, mentorController.getMyMentor);
router.get('/mentors/me/analytics', ...mentorAuth, analyticsController.getMyAnalytics);
router.get('/mentors/me/posts', ...mentorAuth, postsController.listMyPosts);
router.post('/mentors', ...mentorAuth, mentorController.createMentor);
router.patch('/mentors/posts/:postId', ...mentorAuth, postsController.updatePost);
router.delete('/mentors/posts/:postId', ...mentorAuth, postsController.deletePost);
// ============= End /mentors/me routes =============

// ============= Start :userId routes =============
router.get('/mentors/:userId', mentorController.getMentorById);
router.put('/mentors/:userId', ...mentorAuth, mentorController.updateMentor);
router.post(
  '/mentors/:userId/profile-picture',
  ...mentorAuth,
  profilePictureUpload.single('file'),
  mentorController.uploadProfilePicture
);
router.delete('/mentors/:userId', ...mentorAuth, mentorController.deleteMentor);
router.get('/mentors/:userId/skills', skillsController.listMentorSkills);
router.post('/mentors/:userId/skills', ...mentorAuth, skillsController.addMentorSkill);
router.delete('/mentors/:userId/skills/:subSkillId', ...mentorAuth, skillsController.deleteMentorSkill);

// ============= Start portfolio routes (Swagger: Mentor Portfolio) =============

/**
 * @swagger
 * /api/v1/mentors/{userId}/portfolio:
 *   get:
 *     summary: List mentor portfolio items
 *     description: Returns all portfolio links/projects/certificates for a mentor, ordered by sort_order.
 *     tags: [Mentor Portfolio]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: integer, example: 136 }
 *     responses:
 *       200:
 *         description: Portfolio list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/PortfolioItem' }
 *       400:
 *         description: Invalid user id
 *   post:
 *     summary: Create portfolio item (JSON)
 *     description: |
 *       Create a portfolio entry with an external http(s) link.
 *       Owner only — authenticated mentor/teacher must match `userId`.
 *     tags: [Mentor Portfolio]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: integer, example: 136 }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PortfolioCreateRequest' }
 *           examples:
 *             projectLink:
 *               summary: Project link
 *               value:
 *                 link: "https://github.com/mentor/my-project"
 *                 link_tag: "React Dashboard"
 *                 description: "Student analytics dashboard built with React."
 *                 portfolio_date: "2025-06-15"
 *                 technologies: ["React", "Node.js"]
 *                 item_type: "project"
 *                 sort_order: 0
 *     responses:
 *       201:
 *         description: Portfolio item created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data: { $ref: '#/components/schemas/PortfolioItem' }
 *       400:
 *         description: Validation error
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not the portfolio owner
 *       409:
 *         description: Portfolio link already exists
 */
router.get('/mentors/:userId/portfolio', portfolioController.listPortfolio);
router.post('/mentors/:userId/portfolio', ...mentorAuth, portfolioController.creatPortfolio);

/**
 * @swagger
 * /api/v1/mentors/{userId}/portfolio/with-file:
 *   post:
 *     summary: Create portfolio item with file upload
 *     description: |
 *       Multipart upload — creates a portfolio item and attaches one file.
 *       Allowed types: PDF, JPEG, PNG, WebP. Max size: 5 MB.
 *       If `link` is omitted, the API auto-generates a file URL.
 *     tags: [Mentor Portfolio]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: integer, example: 136 }
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Portfolio file (PDF, JPEG, PNG, WebP — max 5 MB)
 *               link:
 *                 type: string
 *                 example: "https://example.com/my-certificate"
 *                 description: Optional http(s) link; auto-generated from file if omitted
 *               link_tag:
 *                 type: string
 *                 example: "AWS Certificate"
 *               title:
 *                 type: string
 *                 example: "AWS Certificate"
 *               description:
 *                 type: string
 *                 example: "Cloud practitioner certification"
 *               portfolio_date:
 *                 type: string
 *                 format: date
 *                 example: "2025-03-10"
 *               technologies:
 *                 type: string
 *                 example: "AWS, Cloud"
 *               item_type:
 *                 type: string
 *                 enum: [link, project, certificate, achievement]
 *                 example: certificate
 *               sort_order:
 *                 type: integer
 *                 example: 0
 *           encoding:
 *             file:
 *               contentType: application/pdf, image/jpeg, image/png, image/webp
 *     responses:
 *       201:
 *         description: Portfolio item created with file
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data: { $ref: '#/components/schemas/PortfolioItem' }
 *       400:
 *         description: Missing file or invalid metadata
 *       409:
 *         description: Portfolio link already exists
 */
router.post(
  '/mentors/:userId/portfolio/with-file',
  ...mentorAuth,
  portfolioUpload.single('file'),
  portfolioController.createPortfolioWithFile
);

/**
 * @swagger
 * /api/v1/mentors/{userId}/portfolio/{link}:
 *   patch:
 *     summary: Update portfolio item metadata
 *     description: |
 *       Update title, description, date, technologies, or sort order.
 *       The portfolio `link` URL cannot be changed — delete and recreate instead.
 *       Path `link` must be URL-encoded (e.g. `https%3A%2F%2Fgithub.com%2Fmy-project`).
 *     tags: [Mentor Portfolio]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: integer, example: 136 }
 *       - in: path
 *         name: link
 *         required: true
 *         schema:
 *           type: string
 *           example: "https%3A%2F%2Fgithub.com%2Fmentor%2Fmy-project"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PortfolioUpdateRequest' }
 *           example:
 *             link_tag: "Updated Project Title"
 *             description: "Refactored with TypeScript."
 *             technologies: ["React", "TypeScript"]
 *             sort_order: 1
 *     responses:
 *       200:
 *         description: Updated portfolio item
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data: { $ref: '#/components/schemas/PortfolioItem' }
 *       400:
 *         description: No fields to update or link change attempted
 *       404:
 *         description: Portfolio item not found
 *   delete:
 *     summary: Delete portfolio item
 *     description: Deletes the portfolio row and all stored attachment files for that link.
 *     tags: [Mentor Portfolio]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: integer, example: 136 }
 *       - in: path
 *         name: link
 *         required: true
 *         schema:
 *           type: string
 *           example: "https%3A%2F%2Fgithub.com%2Fmentor%2Fmy-project"
 *     responses:
 *       200:
 *         description: Deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     deleted: { type: boolean, example: true }
 *       404:
 *         description: Portfolio item not found
 */
router.patch('/mentors/:userId/portfolio/:link', ...mentorAuth, portfolioController.updatePortfolio);
router.delete('/mentors/:userId/portfolio/:link', ...mentorAuth, portfolioController.deletePortfolio);

/**
 * @swagger
 * /api/v1/mentors/{userId}/portfolio/{link}/files:
 *   get:
 *     summary: List files for a portfolio item
 *     tags: [Mentor Portfolio]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: integer, example: 136 }
 *       - in: path
 *         name: link
 *         required: true
 *         schema:
 *           type: string
 *           example: "https%3A%2F%2Fgithub.com%2Fmentor%2Fmy-project"
 *     responses:
 *       200:
 *         description: File list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/PortfolioFile' }
 *       404:
 *         description: Portfolio item not found
 *   post:
 *     summary: Upload file to existing portfolio item
 *     description: |
 *       Attach an additional file to an existing portfolio link.
 *       Max 5 files per item. Allowed: PDF, JPEG, PNG, WebP. Max 5 MB per file.
 *     tags: [Mentor Portfolio]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: integer, example: 136 }
 *       - in: path
 *         name: link
 *         required: true
 *         schema:
 *           type: string
 *           example: "https%3A%2F%2Fgithub.com%2Fmentor%2Fmy-project"
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file]
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: PDF, JPEG, PNG, or WebP (max 5 MB)
 *           encoding:
 *             file:
 *               contentType: application/pdf, image/jpeg, image/png, image/webp
 *     responses:
 *       201:
 *         description: File uploaded
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data: { $ref: '#/components/schemas/PortfolioFile' }
 *       400:
 *         description: Missing file or max files reached (5)
 *       404:
 *         description: Portfolio item not found
 */
router.get('/mentors/:userId/portfolio/:link/files', portfolioController.listPortfolioFiles);
router.post(
  '/mentors/:userId/portfolio/:link/files',
  ...mentorAuth,
  portfolioUpload.single('file'),
  portfolioController.uploadPortfolioFile
);

/**
 * @swagger
 * /api/v1/mentors/{userId}/portfolio/{link}/files/{fileId}:
 *   delete:
 *     summary: Delete a portfolio file
 *     description: Removes one attachment from the portfolio item and deletes the file from disk.
 *     tags: [Mentor Portfolio]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema: { type: integer, example: 136 }
 *       - in: path
 *         name: link
 *         required: true
 *         schema:
 *           type: string
 *           example: "https%3A%2F%2Fgithub.com%2Fmentor%2Fmy-project"
 *       - in: path
 *         name: fileId
 *         required: true
 *         schema: { type: integer, example: 1 }
 *     responses:
 *       200:
 *         description: File deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     deleted: { type: boolean, example: true }
 *                     file_id: { type: integer, example: 1 }
 *       404:
 *         description: Portfolio item or file not found
 */
router.delete(
  '/mentors/:userId/portfolio/:link/files/:fileId',
  ...mentorAuth,
  portfolioController.deletePortfolioFile
);

// ============= End portfolio routes (Swagger: Mentor Portfolio) =============
router.get('/mentors/:userId/experience', experienceController.listExperience);
router.post('/mentors/:userId/experience', ...mentorAuth, experienceController.createExperience);
router.patch('/mentors/:userId/experience/:experienceId', ...mentorAuth, experienceController.updateExperience);
router.delete('/mentors/:userId/experience/:experienceId', ...mentorAuth, experienceController.deleteExperience);
router.get('/mentors/:userId/posts', postsController.listPost);
router.post('/mentors/:userId/posts', ...mentorAuth, postsController.createPost);
// ============= End :userId routes =============

// Start upload error handler
router.use((err, req, res, next) => {
  if (err?.name === 'MulterError' || /file|upload/i.test(String(err?.message ?? ''))) {
    return res.status(400).json({
      success: false,
      message: err.message || 'File upload failed',
    });
  }
  return next(err);
});
// End upload error handler

export default router;
// ============= End mentor routes =============
