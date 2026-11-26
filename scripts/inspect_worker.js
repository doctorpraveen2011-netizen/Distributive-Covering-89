import fs from 'fs';

const content = fs.readFileSync('src/components/worker/WorkerDashboard.jsx', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes("activeNav === '") || l.includes('activeNav === "')) {
    console.log(`Line ${i + 1}: ${l.trim()}`);
  }
});

