import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

import db, { testConnection } from './src/models/db.js';
import fs from 'node:fs';
import router from './src/routes.js';
import session from 'express-session';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const NODE_ENV = process.env.NODE_ENV?.toLowerCase() || 'production';
const PORT = process.env.PORT || 3000;

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use((req, res, next) => {
    if (NODE_ENV === 'development') {
        console.log(`${req.method} ${req.url}`);
    }
    next();
});

app.use((req, res, next) => {
    res.locals.NODE_ENV = NODE_ENV;
    next();
});
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'servicehub-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 2 }
}));

app.use((req, res, next) => {
  res.locals.user = req.session ? req.session.user : null;
  next();
});
const organizations = [
  {
    name: 'Green Earth Initiative',
    description: 'Dedicated to environmental conservation and tree planting projects.',
    image: '/images/org1.jpg'
  },
  {
    name: 'Bright Futures Education',
    description: 'Providing tutoring and educational resources to underserved youth.',
    image: '/images/org2.jpg'
  },
  {
    name: 'Community Care Collective',
    description: 'Supporting local shelters and community wellness programs.',
    image: '/images/org3.jpg'
  }
];

const serviceProjects = [
  { title: 'Beach Cleanup Day', category: 'Environmental', date: '2026-03-15' },
  { title: 'After-School Tutoring', category: 'Educational', date: '2026-03-20' },
  { title: 'Food Bank Support', category: 'Community Service', date: '2026-03-22' }
];

// Use the imported router to handle routes
app.use(router);

app.use((req, res, next) => {
    const err = new Error('Page Not Found');
    err.status = 404;
    next(err);
});

app.use((err, req, res, next) => {
    console.error('Error occurred:', err.message);
    console.error('Stack trace:', err.stack);

    const status = err.status || 500;
    const template = status === 404 ? '404' : '500';

    const context = {
        title: status === 404 ? 'Page Not Found' : 'Server Error',
        error: err.message,
        stack: err.stack
    };
  
  res.status(status).render(`errors/${template}`, context);
  });
app.listen(PORT, async () => {
  try {
    await testConnection();
    await db.query(`
      CREATE TABLE IF NOT EXISTS organization (
        organization_id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        contact_email VARCHAR(255),
        logo_filename VARCHAR(255)
      );
    `);
    await db.query(`
      CREATE TABLE IF NOT EXISTS service_projects (
        project_id SERIAL PRIMARY KEY,
        organization_id INT NOT NULL REFERENCES organization(organization_id),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        location VARCHAR(255),
        project_date DATE NOT NULL
      );
    `);
    await db.query(`
      CREATE TABLE IF NOT EXISTS categories (
        category_id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE
      );
    `);
    await db.query(`
      CREATE TABLE IF NOT EXISTS project_categories (
        project_id INT NOT NULL REFERENCES service_projects(project_id) ON DELETE CASCADE,
        category_id INT NOT NULL REFERENCES categories(category_id) ON DELETE CASCADE,
        PRIMARY KEY (project_id, category_id)
      );
    `);
    await db.query(`
      INSERT INTO organization (organization_id, name, description, contact_email, logo_filename) VALUES
      (1, 'Green Earth Initiative', 'Promoting environmental sustainability through community action.', 'contact@greenearth.org', 'green-earth.jpg'),
      (2, 'Helping Hands', 'Supporting vulnerable communities with food, shelter, and education.', 'info@helpinghands.org', 'helping-hands.jpg'),
      (3, 'Youth Empowerment Network', 'Empowering young people through mentorship and skills training.', 'hello@yen.org', 'yen.jpg')
      ON CONFLICT (organization_id) DO NOTHING;
    `);
    await db.query(`
      INSERT INTO categories (category_id, name) VALUES
      (1, 'Environment'), (2, 'Education'), (3, 'Health'), (4, 'Community'), (5, 'Youth'),
      (6, 'Elderly'), (7, 'Technology'), (8, 'Arts'), (9, 'Food Security'), (10, 'Homelessness')
      ON CONFLICT (category_id) DO NOTHING;
    `);
    await db.query(`
      INSERT INTO service_projects (project_id, organization_id, title, description, location, project_date) VALUES
      (1, 1, 'Community Food Drive', 'Help sort and distribute food to families in need.', 'Downtown Community Center', '2027-11-15'),
      (2, 1, 'Beach Cleanup', 'Join us to clean up the local beach and protect marine life.', 'Sunny Beach', '2027-11-22'),
      (3, 2, 'Literacy Tutoring', 'Tutor children in reading and writing.', 'City Library', '2027-11-18'),
      (4, 2, 'Senior Companionship', 'Spend time with elderly residents at care homes.', 'Sunset Care Home', '2027-11-20'),
      (5, 3, 'Tech Workshop for Youth', 'Teach basic computer skills to teenagers.', 'Youth Center', '2027-12-01'),
      (6, 3, 'Tree Planting Day', 'Plant trees in the local park to combat deforestation.', 'Green Park', '2027-12-05'),
      (7, 1, 'Homeless Shelter Support', 'Serve meals and provide support at the shelter.', 'Hope Shelter', '2027-11-25'),
      (8, 2, 'Health Awareness Campaign', 'Educate the community about health and hygiene.', 'Community Hall', '2027-12-10'),
      (9, 3, 'Art for Kids', 'Lead art workshops for children.', 'Art Center', '2027-12-12'),
      (10, 1, 'Park Restoration', 'Restore benches and pathways in the park.', 'Central Park', '2027-12-15'),
      (11, 2, 'Blood Donation Drive', 'Organize a blood donation event.', 'City Hospital', '2027-12-18'),
      (12, 3, 'Career Mentorship', 'Mentor high school students on career choices.', 'High School Auditorium', '2027-12-20'),
      (13, 1, 'Recycling Drive', 'Collect and sort recyclable materials.', 'Recycling Center', '2027-01-10'),
      (14, 2, 'Community Garden', 'Help maintain the community garden.', 'Garden Plot 5', '2027-01-15'),
      (15, 3, 'Coding Bootcamp', 'Teach kids to code through fun projects.', 'Tech Hub', '2027-01-20')
      ON CONFLICT (project_id) DO UPDATE SET project_date = EXCLUDED.project_date;
    `);
    await db.query(`
      INSERT INTO project_categories (project_id, category_id) VALUES
      (1, 9), (2, 1), (3, 2), (4, 6), (5, 7), (6, 1), (7, 10), (8, 3), (9, 8), (10, 1), (11, 3), (12, 2), (13, 1), (14, 4), (15, 7)
      ON CONFLICT (project_id, category_id) DO NOTHING;
    `);
    await db.query(`
      CREATE TABLE IF NOT EXISTS project_volunteers (
        user_id INT NOT NULL,
        project_id INT NOT NULL,
        volunteered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, project_id)
      );
    `);
    console.log(`Server is running at http://127.0.0.1:${PORT}`);
    console.log(`Environment: ${NODE_ENV}`);
  } catch (error) {
    console.error('Error connecting to the database:', error);
  }
});