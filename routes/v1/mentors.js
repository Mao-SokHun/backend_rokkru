import { Router } from 'express';
import * as mentorController from '../../controllers/mentor_system/mentorController.js';

const router = Router();

router.get('/mentors', mentorController.listMentors);
router.get('/mentors/search', mentorController.searchMentors);
router.get('/mentors/:userId', mentorController.getMentorById);
router.get('/mentors/me', mentorController.getMyMentor);
router.post('/mentors', mentorController.createMentor);
router.put('/mentors/:userId', mentorController.updateMentor);
router.delete('/mentors/:userId', mentorController.deleteMentor);

export default router;