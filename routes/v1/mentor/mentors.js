// ============= Start mentor routes =============
import { Router } from 'express';
import { protect } from '../../middleware/auth/auth.js';
import { authorize } from '../../middleware/auth/rbacAuthorize.js';
import * as mentorController from '../../controllers/mentor_system/mentorController.js';
import * as skillsController from '../../controllers/mentor_system/mentorSkillsController.js';
import * as portfolioController from '../../controllers/mentor_system/mentorPortfolioController.js';
import { portfolioUpload } from '../../middleware/mentor_system/portfolioUpload.js';
import { profilePictureUpload } from '../../middleware/mentor_system/profilePictureUpload.js';
import * as experienceController from '../../controllers/mentor_system/mentorExperienceController.js';
import * as postsController from '../../controllers/mentor_system/mentorPostsController.js';
import * as analyticsController from '../../controllers/mentor_system/mentorAnalyticsController.js';
import * as profileViewController from '../../controllers/mentor_system/mentorProfileViewController.js';
import * as provinceController from '../../controllers/mentor_system/provinceController.js';

const router = Router();

// Start mentor auth middleware
const mentorAuth = [protect, authorize('mentor', 'teacher')];
// End mentor auth middleware

// ============= Start static routes (before :userId) =============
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
router.get('/mentors/:userId/portfolio', portfolioController.listPortfolio);
router.post('/mentors/:userId/portfolio', ...mentorAuth, portfolioController.creatPortfolio);
router.post(
  '/mentors/:userId/portfolio/with-file',
  ...mentorAuth,
  portfolioUpload.single('file'),
  portfolioController.createPortfolioWithFile
);
router.patch('/mentors/:userId/portfolio/:link', ...mentorAuth, portfolioController.updatePortfolio);
router.delete('/mentors/:userId/portfolio/:link', ...mentorAuth, portfolioController.deletePortfolio);
router.get('/mentors/:userId/portfolio/:link/files', portfolioController.listPortfolioFiles);
router.post(
  '/mentors/:userId/portfolio/:link/files',
  ...mentorAuth,
  portfolioUpload.single('file'),
  portfolioController.uploadPortfolioFile
);
router.delete(
  '/mentors/:userId/portfolio/:link/files/:fileId',
  ...mentorAuth,
  portfolioController.deletePortfolioFile
);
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
