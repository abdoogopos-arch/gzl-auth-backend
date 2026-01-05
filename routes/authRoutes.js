import express from 'express';
import * as authController from './authController.js';
import { authMiddleware, erpOnlyMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Public endpoints
router.post('/login', authController.login);

// Protected endpoints (Mobile + Desktop)
router.post('/verify', authMiddleware, authController.verifyTokenEndpoint);

// Admin endpoints (ERP only)
router.get('/admin/employees', authMiddleware, erpOnlyMiddleware, authController.getAllEmployees);
router.get('/admin/employees/service/:service', authMiddleware, erpOnlyMiddleware, authController.getEmployeesByService);
router.get('/admin/employees/:id', authMiddleware, erpOnlyMiddleware, authController.getEmployeeById);
router.post('/admin/employees', authMiddleware, erpOnlyMiddleware, authController.createEmployee);
router.put('/admin/employees/:id', authMiddleware, erpOnlyMiddleware, authController.updateEmployee);
router.put('/admin/employees/:id/password', authMiddleware, erpOnlyMiddleware, authController.changePassword);
router.put('/admin/employees/:id/deactivate', authMiddleware, erpOnlyMiddleware, authController.deactivateEmployee);
router.put('/admin/employees/:id/activate', authMiddleware, erpOnlyMiddleware, authController.activateEmployee);
router.delete('/admin/employees/:id', authMiddleware, erpOnlyMiddleware, authController.deleteEmployee);

export default router;
