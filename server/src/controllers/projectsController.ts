import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/schema';
import { AuthRequest } from '../middleware/authMiddleware';

export const createProject = (req: AuthRequest, res: Response) => {
  const { name, description, deadline } = req.body;
  const userId = req.user?.userId;

  if (!name || !userId) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const id = uuidv4();
    db.prepare('INSERT INTO projects (id, name, description, owner_id, deadline) VALUES (?, ?, ?, ?, ?)')
      .run(id, name, description, userId, deadline);

    // Automatically add owner as an admin member
    db.prepare('INSERT INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)')
      .run(id, userId, 'admin');

    res.status(201).json({ id, name, description, owner_id: userId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getProjects = (req: AuthRequest, res: Response) => {
  const userId = req.user?.userId;

  try {
    const projects = db.prepare(`
      SELECT p.* FROM projects p
      JOIN project_members pm ON p.id = pm.project_id
      WHERE pm.user_id = ?
    `).all(userId);

    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getProjectDetails = (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const userId = req.user?.userId;

  try {
    const project = db.prepare(`
      SELECT p.* FROM projects p
      JOIN project_members pm ON p.id = pm.project_id
      WHERE p.id = ? AND pm.user_id = ?
    `).get(id, userId);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const members = db.prepare(`
      SELECT u.id, u.name, u.email, u.role as system_role, pm.role as project_role
      FROM users u
      JOIN project_members pm ON u.id = pm.user_id
      WHERE pm.project_id = ?
    `).all(id);

    res.json({ ...project, members });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const addProjectMember = (req: AuthRequest, res: Response) => {
  const { id } = req.params; // project_id
  const { email, role } = req.body;
  const userId = req.user?.userId;

  try {
    // Check if requester is admin of the project
    const requester: any = db.prepare('SELECT role FROM project_members WHERE project_id = ? AND user_id = ?')
      .get(id, userId);

    if (!requester || requester.role !== 'admin') {
      return res.status(403).json({ message: 'Only project admins can add members' });
    }

    const targetUser: any = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    db.prepare('INSERT INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)')
      .run(id, targetUser.id, role || 'member');

    res.json({ message: 'Member added successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getProjectDocuments = (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  try {
    const documents = db.prepare('SELECT * FROM project_documents WHERE project_id = ?').all(id);
    res.json(documents);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const addProjectDocument = (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { name, url } = req.body;
  if (!name || !url) return res.status(400).json({ message: 'Missing fields' });

  try {
    const docId = uuidv4();
    db.prepare('INSERT INTO project_documents (id, project_id, name, url) VALUES (?, ?, ?, ?)')
      .run(docId, id, name, url);
    res.status(201).json({ id: docId, name, url });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
