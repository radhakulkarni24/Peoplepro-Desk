import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { pool } from '../db.js';

const router = Router();
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  next();
};

router.post('/register',
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters.'),
  body('email').isEmail().normalizeEmail().withMessage('Enter a valid email.'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password } = req.body;
      const hash = await bcrypt.hash(password, 12);
      const result = await pool.query(
        'INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email',
        [name, email, hash]
      );
      const user = result.rows[0];
      const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '8h' });
      res.status(201).json({ user, token });
    } catch (err) {
      if (err.code === '23505') return res.status(409).json({ message: 'An account with this email already exists.' });
      next(err);
    }
  }
);

router.post('/login',
  body('email').isEmail().normalizeEmail().withMessage('Enter a valid email.'),
  body('password').notEmpty().withMessage('Password is required.'),
  validate,
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const result = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
      const account = result.rows[0];
      if (!account || !(await bcrypt.compare(password, account.password_hash))) {
        return res.status(401).json({ message: 'Incorrect email or password.' });
      }
      const user = { id: account.id, name: account.name, email: account.email };
      const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '8h' });
      res.json({ user, token });
    } catch (err) { next(err); }
  }
);
export default router;
