import express from 'express';
import { showHomePage } from './controllers/index.js';
import {
  showOrganizationsPage,
  showOrganizationDetailsPage,
  showNewOrganizationForm,
  validateOrganization,
  processNewOrganizationForm,
  showEditOrganizationForm,
  processEditOrganizationForm
} from './controllers/organizations.js';
import {
  showProjectsPage,
  showProjectDetailsPage,
  showNewProjectForm,
  validateProject,
  processNewProjectForm,
  showEditProjectForm,
  processEditProjectForm,
  showProjectCategoriesForm,
  processProjectCategoriesForm
} from './controllers/projects.js';
import {
  showCategoriesPage,
  showCategoryDetailsPage,
  showNewCategoryForm,
  processNewCategoryForm,
  showEditCategoryForm,
  processEditCategoryForm,
  categoryValidation
} from './controllers/categories.js';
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
router.get('/new-project', requireRole('admin'), showNewProjectForm);
router.post('/new-project', requireRole('admin'), validateProject, processNewProjectForm);
router.get('/edit-project/:id', requireRole('admin'), showEditProjectForm);
router.post('/edit-project/:id', requireRole('admin'), validateProject, processEditProjectForm);
router.get('/project/:id/categories', requireRole('admin'), showProjectCategoriesForm);
router.post('/project/:id/categories', requireRole('admin'), processProjectCategoriesForm);

router.get('/new-category', requireRole('admin'), showNewCategoryForm);
router.post('/new-category', requireRole('admin'), categoryValidation, processNewCategoryForm);
router.get('/edit-category/:id', requireRole('admin'), showEditCategoryForm);
router.post('/edit-category/:id', requireRole('admin'), categoryValidation, processEditCategoryForm);

router.get('/new-organization', requireRole('admin'), showNewOrganizationForm);
router.post('/new-organization', requireRole('admin'), validateOrganization, processNewOrganizationForm);
router.get('/edit-organization/:id', requireRole('admin'), showEditOrganizationForm);
router.post('/edit-organization/:id', requireRole('admin'), validateOrganization, processEditOrganizationForm);

router.get('/test-error', testErrorPage);

export default router;