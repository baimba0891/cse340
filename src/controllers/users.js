// Import needed model functions
import { getAllUsers } from '../models/users.js';

const showUsersPage = async (req, res) => {
  try {
    const users = await getAllUsers();
    const title = 'Registered Users';
    const user = req.session.user;
    res.render('users', { title, users, user });
  } catch (error) {
    console.error('Error loading users page:', error);
    res.status(500).send('Error loading users page');
  }
};

export { showUsersPage };