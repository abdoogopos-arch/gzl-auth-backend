import express from 'express';
import * as employeesController from './employeesController.js';

const router = express.Router();

// Public endpoints
router.post('/', employeesController.createEmployee);
router.get('/', employeesController.getAllEmployees);

export default router;
