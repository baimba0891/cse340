import db from './db.js';

const getUserByEmail = async (email) => {
  const query = `
    SELECT
      user_id,
      name,
      email,
      password_hash,
      role
    FROM public.users
    WHERE email = $1;
  `;
  const result = await db.query(query, [email]);
  return result.rows.length > 0 ? result.rows[0] : null;
};

const getUserById = async (userId) => {
  const query = `
    SELECT
      user_id,
      name,
      email,
      role
    FROM public.users
    WHERE user_id = $1;
  `;
  const result = await db.query(query, [userId]);
  return result.rows.length > 0 ? result.rows[0] : null;
};

const createUser = async (name, email, passwordHash) => {
  const query = `
    INSERT INTO public.users (name, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING user_id, name, email, role;
  `;
  const result = await db.query(query, [name, email, passwordHash]);
  return result.rows[0];
};

const getAllUsers = async () => {
  const query = `
    SELECT
      user_id,
      name,
      email,
      role
    FROM public.users
    ORDER BY name;
  `;
  const result = await db.query(query);
  return result.rows;
};

export { getUserByEmail, getUserById, createUser, getAllUsers };