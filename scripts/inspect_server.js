import fs from 'fs';

const content = fs.readFileSync('server.js', 'utf8');
const regex = /app\.(get|post|put|delete|patch)\((['"][^'"]+['"])/g;
let match;
while ((match = regex.exec(content)) !== null) {
  console.log(`${match[1].toUpperCase()} ${match[2]}`);
}

