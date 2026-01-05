import Employee from '../models/Employee.js';
import { v4 as uuidv4 } from 'uuid';

const seedDatabase = async () => {
  try {
    // Clear existing data
    await Employee.deleteMany({});

    // Test employees
    const testEmployees = [
      {
        id: uuidv4(),
        code_employe: 'EMP-001',
        nom: 'Ahmed',
        prenom: 'Hassan',
        email: 'ahmed@gzl.com',
        phone: '+21312345678',
        service: 'SUPERMARCHE',
        password_hash: 'SecurePass123', // Will be hashed
        status: 'ACTIVE',
      },
      {
        id: uuidv4(),
        code_employe: 'EMP-002',
        nom: 'Fatima',
        prenom: 'Zohra',
        email: 'fatima@gzl.com',
        phone: '+21312345679',
        service: 'SERVICE_ACHAT',
        password_hash: 'SecurePass123',
        status: 'ACTIVE',
      },
      {
        id: uuidv4(),
        code_employe: 'EMP-003',
        nom: 'Hassan',
        prenom: 'Mohamed',
        email: 'hassan@gzl.com',
        phone: '+21312345680',
        service: 'SERVICE_RECEPTION',
        password_hash: 'SecurePass123',
        status: 'ACTIVE',
      },
      {
        id: uuidv4(),
        code_employe: 'ADMIN-001',
        nom: 'Admin',
        prenom: 'GZL',
        email: 'admin@gzl.com',
        phone: '+21312345681',
        service: 'SUPERMARCHE',
        password_hash: 'AdminPass123',
        status: 'ACTIVE',
      },
    ];

    await Employee.insertMany(testEmployees);

    console.log('✅ Database seeded with test employees:');
    console.log('   - EMP-001 / Ahmed Hassan / SUPERMARCHE');
    console.log('   - EMP-002 / Fatima Zohra / SERVICE_ACHAT');
    console.log('   - EMP-003 / Hassan Mohamed / SERVICE_RECEPTION');
    console.log('   - ADMIN-001 / Admin GZL / SUPERMARCHE');
    console.log('\nPassword for all: SecurePass123 or AdminPass123');
  } catch (error) {
    console.error('❌ Seeding error:', error);
  }
};

export default seedDatabase;
