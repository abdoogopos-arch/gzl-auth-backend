import { v4 as uuidv4 } from 'uuid';
import Employee from '../models/Employee.js';
import { generateToken } from '../utils/jwt.js';

/**
 * Employee Login
 * POST /api/auth/login
 *
 * Request body:
 * {
 *   "code": "EMP-001",
 *   "password": "password",
 *   "service": "SUPERMARCHE"
 * }
 */
export const login = async (req, res, next) => {
  try {
    const { code, password, service } = req.body;

    // Validate input
    if (!code || !password || !service) {
      return res.status(400).json({
        success: false,
        error: 'Code, mot de passe et service sont requis',
      });
    }

    // Find employee by code
    const employee = await Employee.findOne({ code_employe: code.toUpperCase() });

    if (!employee) {
      return res.status(401).json({
        success: false,
        error: 'Identifiants invalides',
      });
    }

    // Check if locked
    if (employee.isLocked()) {
      return res.status(403).json({
        success: false,
        error: 'Compte verrouillé. Réessayez dans 15 minutes.',
      });
    }

    // Check status
    if (employee.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        error: 'Compte désactivé',
      });
    }

    // Verify password
    const isValidPassword = await employee.comparePassword(password);

    if (!isValidPassword) {
      await employee.incrementFailedAttempts();
      return res.status(401).json({
        success: false,
        error: 'Identifiants invalides',
      });
    }

    // Verify service matches
    if (employee.service !== service) {
      await employee.incrementFailedAttempts();
      return res.status(403).json({
        success: false,
        error: 'Accès non autorisé à ce service',
      });
    }

    // Reset failed attempts and update last login
    await employee.resetFailedAttempts();

    // Generate token
    const token = generateToken(employee);

    res.status(200).json({
      success: true,
      token,
      employee: employee.toAuthResponse(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify Token
 * POST /api/auth/verify
 */
export const verifyTokenEndpoint = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.user.employee_id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employé non trouvé',
      });
    }

    if (employee.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        error: 'Compte inactif',
      });
    }

    res.status(200).json({
      success: true,
      employee: employee.toAuthResponse(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all employees (ERP only)
 * GET /api/admin/employees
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

/**
 * Get employees by service (ERP only)
 * GET /api/admin/employees/service/:service
 */
export const getEmployeesByService = async (req, res, next) => {
  try {
    const { service } = req.params;

    const validServices = [
      'SUPERMARCHE',
      'SERVICE_ACHAT',
      'SERVICE_RECEPTION',
    ];
    if (!validServices.includes(service)) {
      return res.status(400).json({
        success: false,
        error: 'Service invalide',
      });
    }

    const employees = await Employee.find({ service })
      .select('-password_hash')
      .sort({ created_at: -1 });

    res.status(200).json({
      success: true,
      service,
      count: employees.length,
      employees: employees.map((e) => e.toAuthResponse()),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get employee by ID (ERP only)
 * GET /api/admin/employees/:id
 */
export const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id).select(
      '-password_hash'
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employé non trouvé',
      });
    }

    res.status(200).json({
      success: true,
      employee: employee.toAuthResponse(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create employee (ERP only)
 * POST /api/admin/employees
 */
export const createEmployee = async (req, res, next) => {
  try {
    const {
      code,
      nom,
      prenom,
      email,
      phone,
      service,
      password,
    } = req.body;

    // Validate required fields
    if (!code || !nom || !prenom || !service || !password) {
      return res.status(400).json({
        success: false,
        error:
          'Code, nom, prénom, service et mot de passe sont requis',
      });
    }

    // Validate service
    const validServices = [
      'SUPERMARCHE',
      'SERVICE_ACHAT',
      'SERVICE_RECEPTION',
    ];
    if (!validServices.includes(service)) {
      return res.status(400).json({
        success: false,
        error: 'Service invalide',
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

    const employee = new Employee({
      id: uuidv4(),
      code_employe: code.toUpperCase(),
      nom,
      prenom,
      email: email || null,
      phone: phone || null,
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
 * Update employee (ERP only)
 * PUT /api/admin/employees/:id
 */
export const updateEmployee = async (req, res, next) => {
  try {
    const { nom, prenom, email, phone, service, status } = req.body;

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employé non trouvé',
      });
    }

    // Update allowed fields
    if (nom) employee.nom = nom;
    if (prenom) employee.prenom = prenom;
    if (email) employee.email = email;
    if (phone) employee.phone = phone;

    if (service) {
      const validServices = [
        'SUPERMARCHE',
        'SERVICE_ACHAT',
        'SERVICE_RECEPTION',
      ];
      if (!validServices.includes(service)) {
        return res.status(400).json({
          success: false,
          error: 'Service invalide',
        });
      }
      employee.service = service;
    }

    if (status) {
      const validStatuses = ['ACTIVE', 'INACTIVE', 'LOCKED'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Status invalide',
        });
      }
      employee.status = status;
    }

    employee.updated_at = new Date();
    await employee.save();

    res.status(200).json({
      success: true,
      message: 'Employé mise à jour avec succès',
      employee: employee.toAuthResponse(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Change employee password (ERP only)
 * PUT /api/admin/employees/:id/password
 */
export const changePassword = async (req, res, next) => {
  try {
    const { old_password, new_password } = req.body;

    if (!old_password || !new_password) {
      return res.status(400).json({
        success: false,
        error: 'Ancien et nouveau mot de passe requis',
      });
    }

    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employé non trouvé',
      });
    }

    // Verify old password
    const isValid = await employee.comparePassword(old_password);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: 'Mot de passe incorrect',
      });
    }

    if (new_password.length < 8) {
      return res.status(400).json({
        success: false,
        error: 'Le mot de passe doit contenir au moins 8 caractères',
      });
    }

    employee.password_hash = new_password;
    employee.updated_at = new Date();
    await employee.save();

    res.status(200).json({
      success: true,
      message: 'Mot de passe changé avec succès',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Deactivate employee (ERP only)
 * PUT /api/admin/employees/:id/deactivate
 */
export const deactivateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employé non trouvé',
      });
    }

    employee.status = 'INACTIVE';
    employee.updated_at = new Date();
    await employee.save();

    res.status(200).json({
      success: true,
      message: 'Employé désactivé',
      employee: employee.toAuthResponse(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Activate employee (ERP only)
 * PUT /api/admin/employees/:id/activate
 */
export const activateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employé non trouvé',
      });
    }

    employee.status = 'ACTIVE';
    employee.failed_login_attempts = 0;
    employee.locked_until = null;
    employee.updated_at = new Date();
    await employee.save();

    res.status(200).json({
      success: true,
      message: 'Employé activé',
      employee: employee.toAuthResponse(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete employee (ERP only)
 * DELETE /api/admin/employees/:id
 */
export const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employé non trouvé',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Employé supprimé',
    });
  } catch (error) {
    next(error);
  }
};

export default {
  login,
  verifyTokenEndpoint,
  getAllEmployees,
  getEmployeesByService,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  changePassword,
  deactivateEmployee,
  activateEmployee,
  deleteEmployee,
};
