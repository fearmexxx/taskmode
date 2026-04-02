import { Router } from 'express';
import { createTask, getProjectTasks, updateTask, getMyTasks, getTaskDetails, addTaskItem, updateTaskItem, addTaskMember } from '../controllers/tasksController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/my', getMyTasks);
router.post('/', createTask);
router.get('/project/:project_id', getProjectTasks);
router.get('/:id', getTaskDetails);
router.put('/:id', updateTask);
router.post('/:id/items', addTaskItem);
router.put('/items/:itemId', updateTaskItem);
router.post('/:id/members', addTaskMember);

export default router;
