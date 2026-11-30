import 'dotenv/config';
import bcrypt from 'bcryptjs';
import db from './src/models/db.js';

const createAdmin = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS public.users (
      user_id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(50) NOT NULL DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const passwordHash = await bcrypt.hash('cse340!', 10);

  await db.query(
    `INSERT INTO public.users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'admin';`,
    ['Admin User', 'admin@example.com', passwordHash]
  );

  console.log('Admin account ready: admin@example.com / cse340!');
  process.exit(0);
};

createAdmin().catch((error) => {
  console.error('Error creating admin:', error);
  process.exit(1);
});