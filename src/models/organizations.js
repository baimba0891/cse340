import db from './db.js'

const getAllOrganizations = async () => {
  const query = `
    SELECT
      organization_id,
      name,
      description,
      contact_email,
      logo_filename
    FROM organization
    ORDER BY name;
  `;
  const result = await db.query(query);
  return result.rows;
};

const getOrganizationDetails = async (organizationId) => {
  const query = `
    SELECT
      organization_id,
      name,
      description,
      contact_email,
      logo_filename
    FROM organization
    WHERE organization_id = $1;
  `;
  const queryParams = [organizationId];
  const result = await db.query(query, queryParams);
  return result.rows.length > 0 ? result.rows[0] : null;
};

const createOrganization = async (organization) => {
  await db.query(`
    SELECT setval(
      pg_get_serial_sequence('organization', 'organization_id'),
      COALESCE((SELECT MAX(organization_id) FROM organization), 1),
      true
    );
  `);
  const query = `
    INSERT INTO organization (name, description, contact_email, logo_filename)
    VALUES ($1, $2, $3, $4)
    RETURNING organization_id, name, description, contact_email, logo_filename;
  `;
  const queryParams = [
    organization.name,
    organization.description,
    organization.contact_email,
    organization.logo_filename || null
  ];
  const result = await db.query(query, queryParams);
  return result.rows[0];
};
const updateOrganization = async (organizationId, organization) => {
  const query = `
    UPDATE organization
    SET name = $1, description = $2, contact_email = $3, logo_filename = $4
    WHERE organization_id = $5
    RETURNING organization_id, name, description, contact_email, logo_filename;
  `;
  const queryParams = [
    organization.name,
    organization.description,
    organization.contact_email,
    organization.logo_filename || null,
    organizationId
  ];
  const result = await db.query(query, queryParams);
  return result.rows[0];
};

export { getAllOrganizations, getOrganizationDetails, createOrganization, updateOrganization };