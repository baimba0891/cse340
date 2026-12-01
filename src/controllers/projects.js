// Import any needed model functions
import { getUpcomingProjects, getProjectDetails, updateProject } from '../models/projects.js';
import { getAllOrganizations } from '../models/organizations.js';
import { getCategoriesByProjectId } from '../models/categories.js';
import { isVolunteer } from '../models/volunteers.js';
const NUMBER_OF_UPCOMING_PROJECTS = 5;

// Define any controller functions
const showProjectsPage = async (req, res) => {
  const serviceProjects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
  const title = 'Upcoming Service Projects';
    res.render('projects', { title, serviceProjects });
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
  await updateProject(projectId, title, description, location, project_date, organization_id);
  res.redirect(`/project/${projectId}`);
};

// Export any controller functions
export { showProjectsPage, showProjectDetailsPage, showEditProjectForm, processEditProjectForm };

