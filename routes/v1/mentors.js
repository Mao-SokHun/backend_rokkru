import { Router } from 'express';
import * as mentorController from '../../controllers/mentor_system/mentorController.js';
import * as skillsController from '../../controllers/mentor_system/mentorSkillsController.js';
import * as portfolioController from '../../controllers/mentor_system/mentorPortfolioController.js';
import * as postsController from '../../controllers/mentor_system/mentorPostsController.js';
import * as analyticsController from '../../controllers/mentor_system/mentorAnalyticsController.js';

const router = Router();

// Static paths first (before :userId)
router.get('/mentors', mentorController.listMentors);
router.get('/mentors/search', mentorController.searchMentors);
router.get('/mentors/skill/listAllSkill', skillsController.listSkill);
router.get('/mentors/posts/:postId', postsController.getPostById);
router.get('/mentors/posts/:postId/legacy', postsController.getPostByIdLegacy);

router.get('/mentors/me', mentorController.getMyMentor);
router.get('/mentors/me/analytics', analyticsController.getMyAnalytics);
router.post('/mentors', mentorController.createMentor);

router.patch('/mentors/posts/:postId', postsController.updatePost);
router.delete('/mentors/posts/:postId', postsController.deletePost);

// :userId paths last
router.get('/mentors/:userId', mentorController.getMentorById);
router.put('/mentors/:userId', mentorController.updateMentor);
router.delete('/mentors/:userId', mentorController.deleteMentor);

router.get('/mentors/:userId/skills', skillsController.listMentorSkills);
router.post('/mentors/:userId/skills', skillsController.addMentorSkill);
router.delete('/mentors/:userId/skills/:subSkillId', skillsController.deleteMentorSkill);

router.get('/mentors/:userId/portfolio', portfolioController.listPortfolio);
router.post('/mentors/:userId/portfolio', portfolioController.creatPortfolio);
router.patch('/mentors/:userId/portfolio/:link', portfolioController.updatePortfolio);
router.delete('/mentors/:userId/portfolio/:link', portfolioController.deletePortfolio);

router.get('/mentors/:userId/posts', postsController.listPost);
router.post('/mentors/:userId/posts', postsController.createPost);

export default router;
