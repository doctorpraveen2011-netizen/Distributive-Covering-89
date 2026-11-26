import fs from 'fs';
import path from 'path';

const publicDir = path.resolve('public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

const FEEDS = [
  {
    filename: 'inspection_camera_paracetamol.svg',
    title: 'Paracetamol 500mg (Blister Strips & Medical Cartons)',
    weight: '1.25 kg',
    color: '#0284C7',
    iconColor: '#38BDF8',
    sku: 'SKU-001',
    camId: 'DEL-CAM-A1-02',
    ambientTemp: '20.4°C',
    objectDraw: `
      <!-- Stainless steel scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <!-- Digital scale LED display -->
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">1.25kg</text>
      <!-- Paracetamol box on scale -->
      <rect x="220" y="90" width="140" height="85" rx="4" fill="#F8FAFC" stroke="#0284C7" stroke-width="2"/>
      <!-- Cross red/blue medical icon -->
      <rect x="235" y="105" width="24" height="24" rx="4" fill="#E0F2FE"/>
      <path d="M247 110 v14 M240 117 h14" stroke="#0284C7" stroke-width="3" stroke-linecap="round"/>
      <text x="268" y="120" font-family="sans-serif" font-size="10" font-weight="bold" fill="#0F172A">PARACETAMOL</text>
      <text x="268" y="132" font-family="monospace" font-size="8" fill="#64748B">500mg • 100 Tabs</text>
      <!-- Blister strips stacked -->
      <rect x="235" y="145" width="110" height="18" rx="2" fill="#BAE6FD" stroke="#0284C7" stroke-width="1" stroke-dasharray="8 3"/>
      <!-- Bounding box green targeting frame -->
      <rect x="210" y="82" width="160" height="100" rx="6" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="265" y="74" width="50" height="16" rx="3" fill="#10B981"/>
      <text x="272" y="86" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">VERIFIED</text>
    `,
  },
  {
    filename: 'inspection_camera_led.svg',
    title: 'LED Bulb 9W (Carton Pack of 4)',
    weight: '0.45 kg',
    color: '#F59E0B',
    iconColor: '#FDE68A',
    sku: 'SKU-002',
    camId: 'MUM-CAM-B2-01',
    ambientTemp: '24.2°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">0.45kg</text>
      <!-- LED Bulb 4-pack box -->
      <rect x="230" y="90" width="130" height="80" rx="4" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/>
      <circle cx="265" cy="120" r="14" fill="#FDE68A" stroke="#F59E0B" stroke-width="1.5"/>
      <circle cx="295" cy="120" r="14" fill="#FDE68A" stroke="#F59E0B" stroke-width="1.5"/>
      <circle cx="325" cy="120" r="14" fill="#FDE68A" stroke="#F59E0B" stroke-width="1.5"/>
      <text x="245" y="155" font-family="sans-serif" font-size="9" font-weight="bold" fill="#B45309">LED BULB 9W (4-PACK)</text>
      <!-- Bounding box -->
      <rect x="220" y="82" width="150" height="96" rx="6" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="268" y="74" width="54" height="16" rx="3" fill="#10B981"/>
      <text x="274" y="86" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">PASSED QC</text>
    `,
  },
  {
    filename: 'inspection_camera_rice.svg',
    title: 'Rice 5kg Organic Sacks (Moisture Certified)',
    weight: '5.02 kg',
    color: '#10B981',
    iconColor: '#A7F3D0',
    sku: 'SKU-003',
    camId: 'BLR-CAM-C1-04',
    ambientTemp: '22.0°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="170" y="65" width="300" height="140" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="190" y="75" width="260" height="120" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="385" y="165" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="392" y="180" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">5.02kg</text>
      <!-- Rice Jute Bag -->
      <path d="M225 180 L235 95 Q285 85 335 95 L345 180 Z" fill="#D97706" opacity="0.85" stroke="#92400E" stroke-width="2"/>
      <rect x="250" y="115" width="70" height="45" rx="3" fill="#FEF3C7" stroke="#B45309" stroke-width="1"/>
      <text x="258" y="132" font-family="sans-serif" font-size="9" font-weight="bold" fill="#92400E">ORGANIC</text>
      <text x="262" y="146" font-family="sans-serif" font-size="8" fill="#78350F">RICE 5KG</text>
      <!-- Bounding box -->
      <rect x="215" y="85" width="140" height="105" rx="6" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="258" y="77" width="54" height="16" rx="3" fill="#10B981"/>
      <text x="265" y="89" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">WEIGHT OK</text>
    `,
  },
  {
    filename: 'inspection_camera_smartwatch.svg',
    title: 'Smart Watch Series 9 (Secured Vault Scan)',
    weight: '0.38 kg',
    color: '#8B5CF6',
    iconColor: '#C4B5FD',
    sku: 'SKU-006',
    camId: 'DEL-CAM-V1-01',
    ambientTemp: '19.8°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">0.38kg</text>
      <!-- Smart Watch Box & Watch Face -->
      <rect x="235" y="90" width="120" height="80" rx="6" fill="#1E1B4B" stroke="#8B5CF6" stroke-width="2"/>
      <!-- Watch Dial in Center -->
      <rect x="270" y="105" width="50" height="50" rx="12" fill="#0F172A" stroke="#8B5CF6" stroke-width="2"/>
      <circle cx="295" cy="130" r="18" fill="none" stroke="#06B6D4" stroke-width="2" stroke-dasharray="4 2"/>
      <text x="283" y="134" font-family="monospace" font-size="10" font-weight="bold" fill="#06B6D4">12:30</text>
      <!-- Bounding box -->
      <rect x="225" y="82" width="140" height="96" rx="6" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="268" y="74" width="54" height="16" rx="3" fill="#8B5CF6"/>
      <text x="275" y="86" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">VAULT-OK</text>
    `,
  },
  {
    filename: 'inspection_camera_oxygen.svg',
    title: 'Emergency Oxygen Sensor Kit (Life Critical Inspection)',
    weight: '0.85 kg',
    color: '#EF4444',
    iconColor: '#FCA5A5',
    sku: 'SKU-007',
    camId: 'DEL-CAM-M1-03',
    ambientTemp: '18.2°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">0.85kg</text>
      <!-- Oxygen kit pouch -->
      <rect x="225" y="90" width="140" height="85" rx="4" fill="#FEF2F2" stroke="#EF4444" stroke-width="2"/>
      <circle cx="265" cy="130" r="18" fill="#FEE2E2" stroke="#DC2626" stroke-width="2"/>
      <text x="257" y="136" font-family="sans-serif" font-size="14" font-weight="bold" fill="#DC2626">O₂</text>
      <text x="295" y="125" font-family="sans-serif" font-size="10" font-weight="bold" fill="#991B1B">CRITICAL KIT</text>
      <text x="295" y="138" font-family="monospace" font-size="8" fill="#64748B">BAT-O2-701</text>
      <!-- Bounding box -->
      <rect x="215" y="82" width="160" height="100" rx="6" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="260" y="74" width="70" height="16" rx="3" fill="#EF4444"/>
      <text x="266" y="86" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">LIFE CRITICAL</text>
    `,
  },
  {
    filename: 'inspection_camera_semiconductor.svg',
    title: 'Precision Micro-Controllers & Sensors (Clean-Room Scan)',
    weight: '1.80 kg',
    color: '#06B6D4',
    iconColor: '#67E8F9',
    sku: 'SKU-008',
    camId: 'BLR-CAM-E1-04',
    ambientTemp: '21.0°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">1.80kg</text>
      <!-- Silicon Reel -->
      <circle cx="295" cy="130" r="45" fill="#1E293B" stroke="#06B6D4" stroke-width="3"/>
      <circle cx="295" cy="130" r="22" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
      <circle cx="295" cy="130" r="8" fill="#06B6D4"/>
      <text x="268" y="165" font-family="monospace" font-size="8" fill="#38BDF8">ESD PROTECTED</text>
      <!-- Bounding box -->
      <rect x="240" y="80" width="110" height="100" rx="6" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="265" y="72" width="60" height="16" rx="3" fill="#06B6D4"/>
      <text x="270" y="84" font-family="sans-serif" font-size="9" font-weight="bold" fill="#0F172A">ESD CHECK</text>
    `,
  },
  {
    filename: 'inspection_camera_cnc.svg',
    title: 'Automotive CNC Robotic Castings (Heavy Bay Caliper Test)',
    weight: '24.5 kg',
    color: '#64748B',
    iconColor: '#94A3B8',
    sku: 'SKU-009',
    camId: 'HYD-CAM-H2-02',
    ambientTemp: '26.1°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="170" y="65" width="300" height="140" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="190" y="75" width="260" height="120" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="385" y="165" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="390" y="180" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">24.5kg</text>
      <!-- Cast Iron Motor Block -->
      <rect x="230" y="90" width="130" height="80" rx="4" fill="#334155" stroke="#94A3B8" stroke-width="2"/>
      <circle cx="265" cy="130" r="18" fill="#1E293B" stroke="#64748B" stroke-width="2"/>
      <circle cx="325" cy="130" r="18" fill="#1E293B" stroke="#64748B" stroke-width="2"/>
      <line x1="230" y1="105" x2="360" y2="105" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 2"/>
      <!-- Bounding box -->
      <rect x="220" y="82" width="150" height="96" rx="6" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="268" y="74" width="54" height="16" rx="3" fill="#10B981"/>
      <text x="274" y="86" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">CALIPER OK</text>
    `,
  },
  {
    filename: 'inspection_camera_vaccines.svg',
    title: 'Thermolabile Vaccines 2-8°C (Cryo-Datalogger Verified)',
    weight: '3.10 kg',
    color: '#0284C7',
    iconColor: '#38BDF8',
    sku: 'SKU-010',
    camId: 'AHM-CAM-R1-01',
    ambientTemp: '4.2°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">3.10kg</text>
      <!-- Insulated Shipper Box -->
      <rect x="230" y="85" width="130" height="90" rx="4" fill="#F0F9FF" stroke="#0284C7" stroke-width="2"/>
      <!-- Vaccine Vials array -->
      <rect x="245" y="100" width="14" height="28" rx="2" fill="#BAE6FD" stroke="#0284C7" stroke-width="1"/>
      <rect x="265" y="100" width="14" height="28" rx="2" fill="#BAE6FD" stroke="#0284C7" stroke-width="1"/>
      <rect x="285" y="100" width="14" height="28" rx="2" fill="#BAE6FD" stroke="#0284C7" stroke-width="1"/>
      <rect x="305" y="100" width="14" height="28" rx="2" fill="#BAE6FD" stroke="#0284C7" stroke-width="1"/>
      <rect x="325" y="100" width="14" height="28" rx="2" fill="#BAE6FD" stroke="#0284C7" stroke-width="1"/>
      <text x="250" y="150" font-family="sans-serif" font-size="9" font-weight="bold" fill="#0369A1">CRYO-SHIPPER (4.2°C)</text>
      <!-- Bounding box -->
      <rect x="220" y="78" width="150" height="102" rx="6" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="265" y="70" width="60" height="16" rx="3" fill="#10B981"/>
      <text x="272" y="82" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">CRYO-PASS</text>
    `,
  },
  {
    filename: 'inspection_camera_reagents.svg',
    title: 'Clinical Diagnostic Reagents (Biohazard 2 Inspection)',
    weight: '2.40 kg',
    color: '#8B5CF6',
    iconColor: '#C4B5FD',
    sku: 'SKU-011',
    camId: 'KOL-CAM-K1-02',
    ambientTemp: '22.0°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">2.40kg</text>
      <!-- Diagnostic Kit Carton -->
      <rect x="230" y="88" width="130" height="84" rx="4" fill="#FAF5FF" stroke="#7C3AED" stroke-width="2"/>
      <!-- Pipette and test vial graphics -->
      <circle cx="265" cy="120" r="12" fill="#EDE9FE" stroke="#7C3AED" stroke-width="1.5"/>
      <circle cx="295" cy="120" r="12" fill="#EDE9FE" stroke="#7C3AED" stroke-width="1.5"/>
      <circle cx="325" cy="120" r="12" fill="#EDE9FE" stroke="#7C3AED" stroke-width="1.5"/>
      <text x="245" y="152" font-family="sans-serif" font-size="9" font-weight="bold" fill="#6D28D9">CLINICAL REAGENTS</text>
      <!-- Bounding box -->
      <rect x="220" y="80" width="150" height="98" rx="6" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="268" y="72" width="54" height="16" rx="3" fill="#7C3AED"/>
      <text x="274" y="84" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">BIO-SAFE</text>
    `,
  },
  {
    filename: 'inspection_camera_seafood.svg',
    title: 'Frozen Seafood Consignment (-18°C Deep Freeze Scale)',
    weight: '18.2 kg',
    color: '#0284C7',
    iconColor: '#38BDF8',
    sku: 'SKU-012',
    camId: 'KOC-CAM-F1-01',
    ambientTemp: '-18.5°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="170" y="65" width="300" height="140" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="190" y="75" width="260" height="120" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="385" y="165" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="390" y="180" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">18.2kg</text>
      <!-- Frozen crate with fish/ice block -->
      <rect x="225" y="85" width="140" height="90" rx="4" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>
      <rect x="235" y="95" width="120" height="70" rx="2" fill="#BAE6FD" stroke="#38BDF8" stroke-width="1"/>
      <text x="250" y="130" font-family="sans-serif" font-size="11" font-weight="bold" fill="#0369A1">FROZEN SEAFOOD</text>
      <text x="265" y="145" font-family="monospace" font-size="9" font-weight="bold" fill="#0284C7">-18.5°C COLD</text>
      <!-- Bounding box -->
      <rect x="215" y="78" width="160" height="104" rx="6" fill="none" stroke="#10B981" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="260" y="70" width="70" height="16" rx="3" fill="#0284C7"/>
      <text x="267" y="82" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">DEEP FREEZE</text>
    `,
  },
];

FEEDS.forEach((feed) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280" width="640" height="280">
  <!-- CCTV Dark Warehouse Floor Background -->
  <rect width="640" height="280" fill="#090D16"/>
  <!-- Floor Grid Lines -->
  <line x1="0" y1="70" x2="640" y2="70" stroke="#1E293B" stroke-width="1"/>
  <line x1="0" y1="140" x2="640" y2="140" stroke="#1E293B" stroke-width="1"/>
  <line x1="0" y1="210" x2="640" y2="210" stroke="#1E293B" stroke-width="1"/>
  <line x1="160" y1="0" x2="160" y2="280" stroke="#1E293B" stroke-width="1"/>
  <line x1="320" y1="0" x2="320" y2="280" stroke="#1E293B" stroke-width="1"/>
  <line x1="480" y1="0" x2="480" y2="280" stroke="#1E293B" stroke-width="1"/>

  <!-- Live CCTV Scanline effect -->
  <rect width="640" height="280" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1"/>
  
  <!-- Optical Vignette -->
  <radialGradient id="vignette" cx="50%" cy="50%" r="60%">
    <stop offset="60%" stop-color="#000000" stop-opacity="0"/>
    <stop offset="100%" stop-color="#000000" stop-opacity="0.6"/>
  </radialGradient>
  <rect width="640" height="280" fill="url(#vignette)"/>

  <!-- Inspection Bench & Product Objects -->
  ${feed.objectDraw}

  <!-- Camera Reticle and Crosshairs -->
  <path d="M 320 20 L 320 40 M 320 240 L 320 260 M 20 140 L 40 140 M 600 140 L 620 140" stroke="#64748B" stroke-width="1.5" stroke-linecap="round"/>
  
  <!-- Top CCTV Camera Telemetry Bar -->
  <rect x="0" y="0" width="640" height="26" fill="rgba(15,23,42,0.85)"/>
  <circle cx="16" cy="13" r="4" fill="#EF4444"/>
  <text x="26" y="17" font-family="monospace" font-size="10" font-weight="bold" fill="#EF4444">● REC</text>
  <text x="75" y="17" font-family="monospace" font-size="10" fill="#94A3B8">${feed.camId} • FPS: 30 • LUX: 480 • AMBIENT: ${feed.ambientTemp}</text>
  <text x="530" y="17" font-family="monospace" font-size="10" fill="#38BDF8">OPTICAL ZOOM 1.0X</text>
</svg>`;

  fs.writeFileSync(path.join(publicDir, feed.filename), svg);
  console.log(`Generated ${feed.filename}`);
});

console.log('All camera inspection feeds generated successfully!');

