import { v4 as uuidv4 } from 'uuid';
import Employee from '../models/Employee.js';

/**
 * Create new employee
 * POST /api/employees
 */
export const createEmployee = async (req, res, next) => {
  try {
    const { code, name, service, password } = req.body;

    // Validate input
    if (!code || !name || !service || !password) {
      return res.status(400).json({
        success: false,
        error: 'Code, nom, service et mot de passe sont requis',
      });
    }

    // Validate service
    const validServices = ['SUPERMARCHE', 'SERVICE_ACHAT', 'SERVICE_RECEPTION'];
    if (!validServices.includes(service)) {
      return res.status(400).json({
        success: false,
        error: 'Service invalide. Doit être: SUPERMARCHE, SERVICE_ACHAT, SERVICE_RECEPTION',
      });
    }

    // Validate password strength
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'Le mot de passe doit contenir au moins 8 caractères',
      });
    }

    // Check for duplicate code
    const existing = await Employee.findOne({
      code_employe: code.toUpperCase(),
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'Ce code employé existe déjà',
      });
    }

    // Create new employee
    const employee = new Employee({
      id: uuidv4(),
      code_employe: code.toUpperCase(),
      nom: name,
      prenom: name.split(' ').pop() || name,
      service,
      password_hash: password,
      status: 'ACTIVE',
    });

    await employee.save();

    res.status(201).json({
      success: true,
      message: 'Employé créé avec succès',
      employee: employee.toAuthResponse(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all employees
 * GET /api/employees
 */
export const getAllEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find({})
      .select('-password_hash')
      .sort({ created_at: -1 });

    res.status(200).json({
      success: true,
      count: employees.length,
      employees: employees.map((e) => e.toAuthResponse()),
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createEmployee,
  getAllEmployees,
};
