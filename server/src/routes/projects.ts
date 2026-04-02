import { Router } from 'express';
import { createProject, getProjects, getProjectDetails, addProjectMember, getProjectDocuments, addProjectDocument } from '../controllers/projectsController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProjectDetails);
router.post('/:id/members', addProjectMember);
router.get('/:id/documents', getProjectDocuments);
router.post('/:id/documents', addProjectDocument);

export default router;
