const jwt = require('jsonwebtoken');

const args = process.argv.slice(2);
const role = args[0] || 'student';
const id = args[1] || '000000000000000000000000';
const expires = args[2] || '7d';

const secret = process.env.JWT_SECRET || 'default_secret_key';

const payload = { userId: id, role };
const token = jwt.sign(payload, secret, { expiresIn: expires });

console.log(token);
