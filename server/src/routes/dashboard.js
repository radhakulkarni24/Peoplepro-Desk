import { Router } from 'express';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/stats', async (_req, res, next) => {
  try {
    const [total, active, departments, recent] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS count FROM employees'),
      pool.query("SELECT COUNT(*)::int AS count FROM employees WHERE status='Active'"),
      pool.query('SELECT department, COUNT(*)::int AS count FROM employees GROUP BY department ORDER BY count DESC'),
      pool.query('SELECT id,first_name,last_name,job_title,department,status,created_at FROM employees ORDER BY created_at DESC LIMIT 5')
    ]);
    res.json({
      totalEmployees: total.rows[0].count,
      activeEmployees: active.rows[0].count,
      departmentCount: departments.rowCount,
      departments: departments.rows,
      recentEmployees: recent.rows
    });
  } catch (err) { next(err); }
});
export default router;
