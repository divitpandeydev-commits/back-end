// Offline check for the Mongoose models — no MongoDB needed.
// Mongoose validation (required, enum, lowercase...) runs in memory,
// so `node scripts/validate-models.js` proves the schemas work
// before you ever connect to a database.
// Run: node scripts/validate-models.js
const User = require('../models/ecommerce/user.model');
const Category = require('../models/ecommerce/category.model');
const Product = require('../models/ecommerce/product.model');
const { Order } = require('../models/ecommerce/order.model');
const Hospital = require('../models/hospital-management/hospital.model');
const Doctor = require('../models/hospital-management/doctor.model');
const Patient = require('../models/hospital-management/patient.model');
const MedicalRecord = require('../models/hospital-management/medical_record.model');

let passed = 0;
let failed = 0;

function check(name, condition) {
  if (condition) {
    passed += 1;
    console.log(`PASS: ${name}`);
  } else {
    failed += 1;
    console.log(`FAIL: ${name}`);
  }
}

// 1. Valid user passes, and lowercase runs on email/username.
const user = new User({ username: 'Divit', email: 'DIVIT@GMAIL.COM', password: 'hashed-password-here' });
check('valid User passes validation', user.validateSync() === undefined);
check('User email is lowercased', user.email === 'divit@gmail.com');

// 2. Missing required field fails.
const badUser = new User({ username: 'Divit' });
check('User without email/password fails validation', badUser.validateSync() !== undefined);

// 3. Enum: only M / F / O allowed for gender.
const patient = new Patient({
  name: 'Rahul', diagnosedWith: 'Fever', address: 'Lucknow',
  age: 21, bloodGroup: 'O+', gender: 'X', admittedIn: undefined,
});
check('Patient with gender X fails validation', patient.validateSync() !== undefined);

// 4. Order with an embedded item and a price snapshot passes.
const order = new Order({
  orderPrice: 47000,
  customer: '507f1f77bcf86cd799439011',
  orderItems: [
    { productId: '507f1f77bcf86cd799439012', productName: 'Laptop', priceAtPurchase: 45000, quantity: 1 },
    { productId: '507f1f77bcf86cd799439013', productName: 'Mouse', priceAtPurchase: 1000, quantity: 2 },
  ],
  address: 'Lucknow, Uttar Pradesh',
  status: 'PENDING',
});
check('valid Order with 2 items passes validation', order.validateSync() === undefined);

// 5. Models exist with the right collection names.
check('User collection is users', User.collection.name === 'users');
check('Product collection is products', Product.collection.name === 'products');
check('Category collection is categories', Category.collection.name === 'categories');
check('Hospital collection is hospitals', Hospital.collection.name === 'hospitals');
check('Doctor collection is doctors', Doctor.collection.name === 'doctors');
check('Patient collection is patients', Patient.collection.name === 'patients');
check('MedicalRecord collection is medicalrecords', MedicalRecord.collection.name === 'medicalrecords');

// 6. Timestamps are on every schema.
check('User has createdAt/updatedAt', Boolean(User.schema.path('createdAt') && User.schema.path('updatedAt')));
check('Order has createdAt/updatedAt', Boolean(Order.schema.path('createdAt') && Order.schema.path('updatedAt')));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
