import { body, validationResult } from 'express-validator';
import {
  getUpcomingProjects,
  getProjectDetails,
  createProject,
  updateProject,
  updateProjectCategories
} from '../models/projects.js';
import { getAllOrganizations } from '../models/organizations.js';
import { getAllCategories, getCategoriesByProjectId } from '../models/categories.js';
import { isVolunteer } from '../models/volunteers.js';

const NUMBER_OF_UPCOMING_PROJECTS = 5;
const validateProject = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Project title is required.')
    .isLength({ min: 3, max: 100 })
    .withMessage('Project title must be between 3 and 100 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required.')
    .isLength({ max: 1000 })
    .withMessage('Description must be no more than 1000 characters.'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required.')
    .isLength({ max: 200 })
    .withMessage('Location must be no more than 200 characters.'),
  body('project_date')
    .trim()
    .notEmpty()
    .withMessage('Project date is required.'),
  body('organization_id')
    .trim()
    .notEmpty()
    .withMessage('Organization is required.')
];

// Define any controller functions
const showProjectsPage = async (req, res) => {
  const serviceProjects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
  const title = 'Upcoming Service Projects';
  const user = req.session ? req.session.user : null;
  res.render('projects', { title, serviceProjects, user });
};
const showProjectDetailsPage = async (req, res) => {
  const projectId = req.params.id;
  const project = await getProjectDetails(projectId);
  const categories = await getCategoriesByProjectId(projectId);
  const title = 'Project Details';
  const user = req.session ? req.session.user : null;
  const message = req.session ? req.session.message : null;
  if (req.session) delete req.session.message;
  let userIsVolunteer = false;
  if (user) {
    userIsVolunteer = await isVolunteer(user.user_id, projectId);
  }
  res.render('project', { title, project, categories, user, isVolunteer: userIsVolunteer, message });
};
  
  const showEditProjectForm = async (req, res) => {
  const projectId = req.params.id;
  const project = await getProjectDetails(projectId);
  const organizations = await getAllOrganizations();
  const title = 'Edit Project';
  res.render('edit-project', { title, project, organizations });
};

const processEditProjectForm = async (req, res) => {
  const projectId = req.params.id;
  const { title, description, location, project_date, organization_id } = req.body;
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const organizations = await getAllOrganizations();
    return res.render('edit-project', {
      title: 'Edit Project',
      errors: errors.array(),
      project: { project_id: projectId, title, description, location, project_date, organization_id },
      organizations
    });
  }

  await updateProject(projectId, title.trim(), description.trim(), location.trim(), project_date, organization_id);
  if (req.flash) req.flash('success', 'Project updated successfully.');
  res.redirect(`/project/${projectId}`);
};
const showNewProjectForm = async (req, res) => {
  const organizations = await getAllOrganizations();
  res.render('new-project', {
    title: 'Create New Service Project',
    errors: [],
    project: { title: '', description: '', location: '', project_date: '', organization_id: '' },
    organizations
  });
};

const processNewProjectForm = async (req, res) => {
  const { title, description, location, project_date, organization_id } = req.body;
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const organizations = await getAllOrganizations();
    return res.render('new-project', {
      title: 'Create New Service Project',
      errors: errors.array(),
      project: { title, description, location, project_date, organization_id },
      organizations
    });
  }

  const newProject = await createProject(
    title.trim(),
    description.trim(),
    location.trim(),
    project_date,
    organization_id
  );
  if (req.flash) req.flash('success', 'Service project created successfully.');
  res.redirect(`/project/${newProject.project_id}`);
};

const showProjectCategoriesForm = async (req, res) => {
  const projectId = req.params.id;
  const project = await getProjectDetails(projectId);
  if (!project) {
    return res.status(404).send('Project not found');
  }
  const allCategories = await getAllCategories();
  const assignedCategories = await getCategoriesByProjectId(projectId);
  const assignedIds = assignedCategories.map((c) => Number(c.category_id));

  res.render('project-categories', {
    title: `Assign Categories - ${project.title}`,
    project,
    categories: allCategories,
    assignedIds
  });
};

const processProjectCategoriesForm = async (req, res) => {
  const projectId = req.params.id;
  const selectedIds = req.body.categoryIds || [];
  await updateProjectCategories(projectId, selectedIds);
  if (req.flash) req.flash('success', 'Project categories updated.');
  res.redirect(`/project/${projectId}`);
};

// Export any controller functions
export {
  showProjectsPage,
  showProjectDetailsPage,
  showNewProjectForm,
  validateProject,
  processNewProjectForm,
  showEditProjectForm,
  processEditProjectForm,
  showProjectCategoriesForm,
  processProjectCategoriesForm
};

