import db from './db.js'

const getAllProjects = async () => {
  const query = `
    SELECT
      p.project_id,
      p.organization_id,
      p.title,
      p.description,
      p.location,
      p.project_date,
      o.name AS organization_name
    FROM public.service_projects p
    JOIN public.organization o ON p.organization_id = o.organization_id
    ORDER BY p.project_date;
  `;
  const result = await db.query(query);
  return result.rows;
}

const getProjectsByOrganizationId = async (organizationId) => {
      const query = `
        SELECT
          p.project_id,
          p.organization_id,
          p.title,
          p.description,
          p.location,
          p.project_date
        FROM public.service_projects p
        WHERE p.organization_id = $1
        ORDER BY p.project_date;
      `;
      
      const queryParams = [organizationId];
      const result = await db.query(query, queryParams);

      return result.rows;
};


const getUpcomingProjects = async (number_of_projects) => {
      const query = `
        SELECT
          p.project_id,
          p.title,
          p.description,
          p.project_date AS date,
          p.location,
          p.organization_id,
          o.name AS organization_name
        FROM public.service_projects p
        JOIN public.organization o ON p.organization_id = o.organization_id
        WHERE p.project_date >= CURRENT_DATE
        ORDER BY p.project_date ASC
        LIMIT $1;
      `;

      const queryParams = [number_of_projects];
      const result = await db.query(query, queryParams);

      return result.rows;
};

const getProjectDetails = async (id) => {
      const query = `
        SELECT
          p.project_id,
          p.title,
          p.description,
          p.project_date AS date,
          p.location,
          p.organization_id,
          o.name AS organization_name
        FROM public.service_projects p
        JOIN public.organization o ON p.organization_id = o.organization_id
        WHERE p.project_id = $1;
      `;

      const queryParams = [id];
      const result = await db.query(query, queryParams);

      return result.rows.length > 0 ? result.rows[0] : null;
};

const getProjectsByCategoryId = async (categoryId) => {
      const query = `
        SELECT
          p.project_id,
          p.title,
          p.description,
          p.project_date AS date,
          p.location,
          p.organization_id,
          o.name AS organization_name
        FROM public.service_projects p
        JOIN public.organization o ON p.organization_id = o.organization_id
        JOIN public.project_categories pc ON p.project_id = pc.project_id
        WHERE pc.category_id = $1
        ORDER BY p.project_date ASC;
      `;

      const queryParams = [categoryId];
      const result = await db.query(query, queryParams);

      return result.rows;
};

const updateProject = async (projectId, title, description, location, project_date, organization_id) => {
  const query = `
    UPDATE public.service_projects
    SET title = $1,
        description = $2,
        location = $3,
        project_date = $4,
        organization_id = $5
    WHERE project_id = $6
    RETURNING *;
  `;

  const queryParams = [title, description, location, project_date, organization_id, projectId];
  const result = await db.query(query, queryParams);

  if (result.rows.length === 0) {
    throw new Error("Project update failed. No project found with that ID.");
  }

  return result.rows[0];
};
const createProject = async (title, description, location, project_date, organization_id) => {
  const query = `
    INSERT INTO public.service_projects (title, description, location, project_date, organization_id)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *;
  `;
  const queryParams = [title, description, location, project_date, organization_id];
  const result = await db.query(query, queryParams);
  return result.rows[0];
};

const updateProjectCategories = async (projectId, categoryIds = []) => {
  const ids = Array.isArray(categoryIds)
    ? categoryIds.map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0)
    : categoryIds
      ? [Number(categoryIds)].filter((id) => Number.isInteger(id) && id > 0)
      : [];

  await db.query('DELETE FROM public.project_categories WHERE project_id = $1', [projectId]);

  for (const categoryId of ids) {
    await db.query(
      'INSERT INTO public.project_categories (project_id, category_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [projectId, categoryId]
    );
  }
};
export {
  getAllProjects,
  getProjectsByOrganizationId,
  getUpcomingProjects,
  getProjectDetails,
  getProjectsByCategoryId,
  createProject,
  updateProject,
  updateProjectCategories
};