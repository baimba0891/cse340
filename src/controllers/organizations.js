import { getAllOrganizations, getOrganizationDetails, createOrganization, updateOrganization } from '../models/organizations.js';
import { getProjectsByOrganizationId } from '../models/projects.js';
import { body, validationResult } from 'express-validator';

const showOrganizationsPage = async (req, res) => {
  const organizations = await getAllOrganizations();
  const title = 'Organizations';
  res.render('organizations', { title, organizations, messages: req.flash ? req.flash('success') : [] });
};

const showOrganizationDetailsPage = async (req, res) => {
  const organizationId = req.params.id;
  const organizationDetails = await getOrganizationDetails(organizationId);
  if (!organizationDetails) {
    return res.status(404).send('Organization not found');
  }
  const projects = await getProjectsByOrganizationId(organizationId);
  const title = 'Organization Details';
  res.render('organization', {
    title,
    organizationDetails,
    organization: organizationDetails,
    projects,
    messages: req.flash ? req.flash('success') : []
  });
};

const showNewOrganizationForm = async (req, res) => {
  const title = 'Create New Organization';
  res.render('new-organization', { title, errors: [], organization: { name: '', description: '', contact_email: '', phone: '', website: '', address: '' } });
};

const validateOrganization = [
  body('name').trim().notEmpty().withMessage('Organization name is required.').isLength({ min: 3, max: 100 }).withMessage('Organization name must be between 3 and 100 characters.'),
  body('description').trim().notEmpty().withMessage('Description is required.').isLength({ max: 500 }).withMessage('Description must be no more than 500 characters.'),
  body('contact_email').trim().notEmpty().withMessage('Contact email is required.').isEmail().withMessage('Please enter a valid email address.'),
  body('phone').trim().optional({ checkFalsy: true }).isLength({ max: 50 }).withMessage('Phone must be no more than 50 characters.'),
  body('website').trim().optional({ checkFalsy: true }).isLength({ max: 200 }).withMessage('Website must be no more than 200 characters.'),
  body('address').trim().optional({ checkFalsy: true }).isLength({ max: 200 }).withMessage('Address must be no more than 200 characters.')
];

const processNewOrganizationForm = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('new-organization', { title: 'Create New Organization', errors: errors.array(), organization: req.body });
  }
  try {
    const newOrg = await createOrganization({
      name: req.body.name.trim(),
      description: req.body.description.trim(),
      contact_email: req.body.contact_email.trim(),
      phone: req.body.phone ? req.body.phone.trim() : '',
      website: req.body.website ? req.body.website.trim() : '',
      address: req.body.address ? req.body.address.trim() : ''
    });
    if (req.flash) req.flash('success', 'Organization created successfully.');
    res.redirect('/organizations');
  } catch (error) {
    console.error('Error creating organization:', error);
    res.status(500).send('Error creating organization');
  }
};

const showEditOrganizationForm = async (req, res) => {
  const organizationId = req.params.id;
  const organization = await getOrganizationDetails(organizationId);
  if (!organization) {
    return res.status(404).send('Organization not found');
  }
  const title = 'Edit Organization';
  res.render('edit-organization', { title, errors: [], organization });
};

const processEditOrganizationForm = async (req, res) => {
  const organizationId = req.params.id;
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('edit-organization', { title: 'Edit Organization', errors: errors.array(), organization: { organization_id: organizationId, ...req.body } });
  }
  try {
    await updateOrganization(organizationId, {
      name: req.body.name.trim(),
      description: req.body.description.trim(),
      contact_email: req.body.contact_email.trim(),
      phone: req.body.phone ? req.body.phone.trim() : '',
      website: req.body.website ? req.body.website.trim() : '',
      address: req.body.address ? req.body.address.trim() : ''
    });
    if (req.flash) req.flash('success', 'Organization updated successfully.');
    res.redirect(`/organization/${organizationId}`);
  } catch (error) {
    console.error('Error updating organization:', error);
    res.status(500).send('Error updating organization');
  }
};

export { showOrganizationsPage, showOrganizationDetailsPage, showNewOrganizationForm, validateOrganization, processNewOrganizationForm, showEditOrganizationForm, processEditOrganizationForm };