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
app.listen(PORT, async () => {
  try {
    await testConnection();
    const check = await db.query(`SELECT to_regclass('public.service_projects') AS exists;`);
    if (!check.rows[0].exists) {
      const setupSql = fs.readFileSync('./src/setup.sql', 'utf8');
      await db.query(setupSql);
      console.log('Setup tables created from setup.sql');
    }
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
});