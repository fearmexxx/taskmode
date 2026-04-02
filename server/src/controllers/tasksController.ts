import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/schema';
import { AuthRequest } from '../middleware/authMiddleware';

export const createTask = (req: AuthRequest, res: Response) => {
  const { project_id, title, description, assignee_id, priority, due_date } = req.body;
  const userId = req.user?.userId;

  if (!project_id || !title || !userId) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    // Check if user is a member of the project
    const member = db.prepare('SELECT role FROM project_members WHERE project_id = ? AND user_id = ?')
      .get(project_id, userId);

    if (!member) {
      return res.status(403).json({ message: 'Only project members can create tasks' });
    }

    const id = uuidv4();
    db.prepare(`
      INSERT INTO tasks (id, project_id, creator_id, assignee_id, title, description, priority, due_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, project_id, userId, assignee_id, title, description, priority || 'medium', due_date);

    res.status(201).json({ id, project_id, title, description, assignee_id, priority, due_date });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getProjectTasks = (req: AuthRequest, res: Response) => {
  const { project_id } = req.params;
  const userId = req.user?.userId;

  try {
    const member = db.prepare('SELECT role FROM project_members WHERE project_id = ? AND user_id = ?')
      .get(project_id, userId);

    if (!member) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const tasks = db.prepare(`
      SELECT t.*, u.name as assignee_name
      FROM tasks t
      LEFT JOIN users u ON t.assignee_id = u.id
      WHERE t.project_id = ?
      ORDER BY t.created_at DESC
    `).all(project_id);

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateTask = (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { title, description, status, priority, assignee_id, due_date } = req.body;
  const userId = req.user?.userId;

  try {
    const task: any = db.prepare('SELECT project_id FROM tasks WHERE id = ?').get(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const member = db.prepare('SELECT role FROM project_members WHERE project_id = ? AND user_id = ?')
      .get(task.project_id, userId);

    if (!member) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    db.prepare(`
      UPDATE tasks
      SET title = COALESCE(?, title),
          description = COALESCE(?, description),
          status = COALESCE(?, status),
          priority = COALESCE(?, priority),
          assignee_id = COALESCE(?, assignee_id),
          due_date = COALESCE(?, due_date)
      WHERE id = ?
    `).run(title, description, status, priority, assignee_id, due_date, id);

    res.json({ message: 'Task updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getMyTasks = (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  try {
    const tasks = db.prepare(`
      SELECT t.*, p.name as project_name
      FROM tasks t
      JOIN projects p ON t.project_id = p.id
      WHERE t.assignee_id = ? OR t.creator_id = ?
      ORDER BY t.due_date ASC, t.created_at DESC
    `).all(userId, userId);

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getTaskDetails = (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  try {
    const task: any = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const items = db.prepare('SELECT * FROM task_items WHERE task_id = ?').all(id);
    const members = db.prepare(`
      SELECT u.id, u.name, u.email 
      FROM users u
      JOIN task_members tm ON u.id = tm.user_id
      WHERE tm.task_id = ?
    `).all(id);

    res.json({ ...task, items, members });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const addTaskItem = (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { title } = req.body;
  try {
    const itemId = uuidv4();
    db.prepare('INSERT INTO task_items (id, task_id, title) VALUES (?, ?, ?)')
      .run(itemId, id, title);
    res.status(201).json({ id: itemId, title, is_done: 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateTaskItem = (req: AuthRequest, res: Response) => {
  const { itemId } = req.params;
  const { is_done, title } = req.body;
  try {
    db.prepare('UPDATE task_items SET is_done = COALESCE(?, is_done), title = COALESCE(?, title) WHERE id = ?')
      .run(is_done, title, itemId);
    res.json({ message: 'Item updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const addTaskMember = (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { user_id } = req.body;
  try {
    db.prepare('INSERT OR IGNORE INTO task_members (task_id, user_id) VALUES (?, ?)')
      .run(id, user_id);
    res.json({ message: 'Member added to task' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
