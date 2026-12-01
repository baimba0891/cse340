// Import needed model functions and bcrypt for password hashing
import bcrypt from 'bcryptjs';
import { getUserByEmail, createUser } from '../models/users.js';
import { getVolunteeredProjectsByUser } from '../models/volunteers.js';

// Helper to get a one-time message from the session
const getMessage = (req) => {
  const message = req.session ? req.session.message : null;
  if (req.session) delete req.session.message;
  return message;
};

const showRegisterForm = async (req, res) => {
  const title = 'Register';
  res.render('register', { title, errors: [], user: { name: '', email: '' }, message: getMessage(req) });
};

const processRegister = async (req, res) => {
  const { name, email, password } = req.body;
  const errors = [];
  if (!name || !name.trim()) errors.push('Name is required.');
  if (!email || !email.trim()) {
    errors.push('Email is required.');
  } else if (!email.includes('@')) {
    errors.push('Please enter a valid email address.');
  }
  if (!password || password.length < 8) {
    errors.push('Password must be at least 8 characters.');
  }
  if (errors.length > 0) {
    return res.render('register', { title: 'Register', errors, user: { name, email }, message: null });
  }
  try {
    const existingUser = await getUserByEmail(email.trim());
    if (existingUser) {
      return res.render('register', { title: 'Register', errors: ['That email is already registered. Please log in.'], user: { name, email }, message: null });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    await createUser(name.trim(), email.trim(), passwordHash);
    req.session.message = 'Account created. Please log in.';
    res.redirect('/login');
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).send('Error creating account');
  }
};

const showLoginForm = async (req, res) => {
  const title = 'Log In';
  res.render('login', { title, errors: [], user: { email: '' }, message: getMessage(req) });
};

const processLogin = async (req, res) => {
  const { email, password } = req.body;
  const errors = [];
  if (!email || !email.trim()) errors.push('Email is required.');
  if (!password) errors.push('Password is required.');
  if (errors.length > 0) {
    return res.render('login', { title: 'Log In', errors, user: { email }, message: null });
  }
  try {
    const user = await getUserByEmail(email.trim());
    if (!user) {
      return res.render('login', { title: 'Log In', errors: ['Invalid email or password.'], user: { email }, message: null });
    }
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.render('login', { title: 'Log In', errors: ['Invalid email or password.'], user: { email }, message: null });
    }
    req.session.user = { user_id: user.user_id, name: user.name, email: user.email, role: user.role };
    res.redirect('/dashboard');
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).send('Error logging in');
  }
};

const processLogout = async (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
};

const showDashboard = async (req, res) => {
  const title = 'Dashboard';
  const user = req.session.user;
  let volunteeredProjects = [];
  try {
    volunteeredProjects = await getVolunteeredProjectsByUser(user.user_id);
  } catch (error) {
    console.error('Error loading volunteered projects:', error);
  }
  res.render('dashboard', { title, user, volunteeredProjects, message: getMessage(req) });
};
};

export { showRegisterForm, processRegister, showLoginForm, processLogin, processLogout, showDashboard };