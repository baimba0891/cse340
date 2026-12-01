import express from 'express';
import { showHomePage } from './controllers/index.js';
import { showOrganizationsPage, showOrganizationDetailsPage } from './controllers/organizations.js';
import { showProjectsPage, showProjectDetailsPage, showEditProjectForm, processEditProjectForm } from './controllers/projects.js';
import { showCategoriesPage, showCategoryDetailsPage, showNewCategoryForm, processNewCategoryForm, showEditCategoryForm, processEditCategoryForm } from './controllers/categories.js';
import { showRegisterForm, processRegister, showLoginForm, processLogin, processLogout, showDashboard } from './controllers/auth.js';
import { showUsersPage } from './controllers/users.js';
import { processVolunteerForProject, processRemoveVolunteering } from './controllers/volunteers.js';
import { requireLogin, requireRole } from './middleware/auth.js';
import { testErrorPage } from './controllers/errors.js';

const router = express.Router();

// Public pages
router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/projects', showProjectsPage);
router.get('/categories', showCategoriesPage);
router.get('/organization/:id', showOrganizationDetailsPage);
router.get('/project/:id', showProjectDetailsPage);
router.get('/category/:id', showCategoryDetailsPage);

// Auth pages
router.get('/register', showRegisterForm);
router.post('/register', processRegister);
router.get('/login', showLoginForm);
router.post('/login', processLogin);
router.get('/logout', processLogout);
router.post('/logout', processLogout);

// Dashboard - requires login
router.get('/dashboard', requireLogin, showDashboard);
// Volunteering - requires login
router.get('/project/:id/volunteer', requireLogin, processVolunteerForProject);
router.get('/project/:id/unvolunteer', requireLogin, processRemoveVolunteering);

// Users list - requires admin role
router.get('/users', requireRole('admin'), showUsersPage);

// Admin only - create and edit
router.get('/edit-project/:id', requireRole('admin'), showEditProjectForm);
router.post('/edit-project/:id', requireRole('admin'), processEditProjectForm);
router.get('/new-category', requireRole('admin'), showNewCategoryForm);
router.post('/new-category', requireRole('admin'), processNewCategoryForm);
router.get('/edit-category/:id', requireRole('admin'), showEditCategoryForm);
router.post('/edit-category/:id', requireRole('admin'), processEditCategoryForm);

router.get('/test-error', testErrorPage);

export default router;