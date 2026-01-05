import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';

// Service Enum
const ServiceEnum = ['SUPERMARCHE', 'SERVICE_ACHAT', 'SERVICE_RECEPTION'];
const StatusEnum = ['ACTIVE', 'INACTIVE', 'LOCKED'];

const employeeSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    code_employe: {
      type: String,
      unique: true,
      required: true,
      index: true,
      uppercase: true,
      trim: true,
    },
    nom: {
      type: String,
      required: true,
      trim: true,
    },
    prenom: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      sparse: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    service: {
      type: String,
      enum: ServiceEnum,
      required: true,
      index: true,
    },
    password_hash: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: StatusEnum,
      default: 'ACTIVE',
      index: true,
    },
    failed_login_attempts: {
      type: Number,
      default: 0,
    },
    locked_until: {
      type: Date,
      default: null,
    },
    last_login_at: {
      type: Date,
      default: null,
    },
    created_at: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
    updated_at: {
      type: Date,
      default: Date.now,
    },
  },
  { collection: 'employees' }
);

// Hash password before saving
employeeSchema.pre('save', async function (next) {
  if (!this.isModified('password_hash')) return next();

  try {
    const salt = await bcryptjs.genSalt(10);
    this.password_hash = await bcryptjs.hash(this.password_hash, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Instance method to compare password
employeeSchema.methods.comparePassword = async function (plainPassword) {
  return await bcryptjs.compare(plainPassword, this.password_hash);
};

// Instance method to check if locked
employeeSchema.methods.isLocked = function () {
  if (this.status === 'LOCKED' && this.locked_until) {
    if (new Date() < this.locked_until) {
      return true;
    }
    // Unlock if time has passed
    this.status = 'ACTIVE';
    this.failed_login_attempts = 0;
    this.locked_until = null;
  }
  return false;
};

// Instance method to increment failed attempts
employeeSchema.methods.incrementFailedAttempts = async function () {
  this.failed_login_attempts += 1;

  // Lock account after 5 failed attempts (15 minutes)
  if (this.failed_login_attempts >= 5) {
    this.status = 'LOCKED';
    this.locked_until = new Date(Date.now() + 15 * 60 * 1000);
  }

  await this.save();
};

// Instance method to reset failed attempts
employeeSchema.methods.resetFailedAttempts = async function () {
  this.failed_login_attempts = 0;
  this.status = 'ACTIVE';
  this.locked_until = null;
  this.last_login_at = new Date();
  await this.save();
};

// Lean query options
employeeSchema.methods.toAuthResponse = function () {
  return {
    id: this.id,
    code: this.code_employe,
    nom: this.nom,
    prenom: this.prenom,
    email: this.email,
    phone: this.phone,
    service: this.service,
    status: this.status,
    last_login_at: this.last_login_at,
  };
};

export default mongoose.model('Employee', employeeSchema);
