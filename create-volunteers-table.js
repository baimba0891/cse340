import 'dotenv/config'
import db from './src/models/db.js'

const sql = `
CREATE TABLE IF NOT EXISTS project_volunteers (
  user_id INT NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
  project_id INT NOT NULL REFERENCES service_projects(project_id) ON DELETE CASCADE,
  volunteered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, project_id)
);
`

try {
  await db.query(sql)
  console.log('project_volunteers table created')
} catch (error) {
  console.error('Error creating table:', error)
  process.exit(1)
}
process.exit(0)