import { Router } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
const fields = [
  body('first_name').trim().isLength({ min: 1, max: 80 }),
  body('last_name').trim().isLength({ min: 1, max: 80 }),
  body('email').isEmail().normalizeEmail(),
  body('department').trim().isLength({ min: 1, max: 100 }),
  body('job_title').trim().isLength({ min: 1, max: 120 }),
  body('status').optional().isIn(['Active', 'On Leave', 'Inactive']),
  body('phone').optional({ values: 'falsy' }).isLength({ max: 30 })
];
const check = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Please check the employee details.', errors: errors.array() });
  next();
};

router.get('/', query('search').optional().trim().isLength({ max: 100 }), async (req, res, next) => {
  try {
    const search = `%${req.query.search || ''}%`;
    const result = await pool.query(
      `SELECT * FROM employees
       WHERE first_name ILIKE $1 OR last_name ILIKE $1 OR email ILIKE $1 OR department ILIKE $1
       ORDER BY created_at DESC`, [search]
    );
    res.json(result.rows);
  } catch (err) { next(err); }
});

router.post('/', fields, check, async (req, res, next) => {
  try {
    const { first_name, last_name, email, phone, department, job_title, status = 'Active', date_joined } = req.body;
    const result = await pool.query(
      `INSERT INTO employees(first_name,last_name,email,phone,department,job_title,status,date_joined)
       VALUES($1,$2,$3,$4,$5,$6,$7,COALESCE($8,CURRENT_DATE)) RETURNING *`,
      [first_name,last_name,email,phone || null,department,job_title,status,date_joined || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'An employee with this email already exists.' });
    next(err);
  }
});

router.get('/:id', param('id').isInt({ min: 1 }), check, async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM employees WHERE id=$1', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ message: 'Employee not found.' });
    res.json(result.rows[0]);
  } catch (err) { next(err); }
});

router.put('/:id', [param('id').isInt({ min: 1 }), ...fields], check, async (req, res, next) => {
  try {
    const { first_name, last_name, email, phone, department, job_title, status = 'Active', date_joined } = req.body;
    const result = await pool.query(
      `UPDATE employees SET first_name=$1,last_name=$2,email=$3,phone=$4,department=$5,
       job_title=$6,status=$7,date_joined=COALESCE($8,date_joined),updated_at=NOW()
       WHERE id=$9 RETURNING *`,
      [first_name,last_name,email,phone || null,department,job_title,status,date_joined || null,req.params.id]
    );
    if (!result.rowCount) return res.status(404).json({ message: 'Employee not found.' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'An employee with this email already exists.' });
    next(err);
  }
});

router.delete('/:id', param('id').isInt({ min: 1 }), check, async (req, res, next) => {
  try {
    const result = await pool.query('DELETE FROM employees WHERE id=$1 RETURNING id', [req.params.id]);
    if (!result.rowCount) return res.status(404).json({ message: 'Employee not found.' });
    res.json({ message: 'Employee deleted successfully.' });
  } catch (err) { next(err); }
});
export default router;
