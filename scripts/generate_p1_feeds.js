import fs from 'fs';
import path from 'path';

const publicDir = path.resolve('public');

const P1_FEEDS = [
  {
    filename: 'inspection_camera_insulin.svg',
    title: 'Human Insulin Glargine 100 IU/ml (Cold-Chain 2-8°C)',
    weight: '0.62 kg',
    camId: 'MUM-CAM-R2-01',
    ambientTemp: '3.8°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">0.62kg</text>
      <!-- Insulin Cartridges in Chilled Tray -->
      <rect x="230" y="88" width="130" height="84" rx="4" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
      <!-- Glass Insulin Cartridges array -->
      <rect x="245" y="100" width="12" height="32" rx="2" fill="#DBEAFE" stroke="#3B82F6" stroke-width="1"/>
      <rect x="262" y="100" width="12" height="32" rx="2" fill="#DBEAFE" stroke="#3B82F6" stroke-width="1"/>
      <rect x="279" y="100" width="12" height="32" rx="2" fill="#DBEAFE" stroke="#3B82F6" stroke-width="1"/>
      <rect x="296" y="100" width="12" height="32" rx="2" fill="#DBEAFE" stroke="#3B82F6" stroke-width="1"/>
      <rect x="313" y="100" width="12" height="32" rx="2" fill="#DBEAFE" stroke="#3B82F6" stroke-width="1"/>
      <rect x="330" y="100" width="12" height="32" rx="2" fill="#DBEAFE" stroke="#3B82F6" stroke-width="1"/>
      <!-- Insulin Label -->
      <text x="248" y="150" font-family="sans-serif" font-size="9" font-weight="bold" fill="#1E40AF">INSULIN GLARGINE (P1)</text>
      <text x="260" y="162" font-family="monospace" font-size="8" fill="#2563EB">100 IU/ml • 2.0-8.0°C</text>
      <!-- Bounding box -->
      <rect x="220" y="80" width="150" height="98" rx="6" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="255" y="72" width="80" height="16" rx="3" fill="#D97706"/>
      <text x="260" y="84" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">P1 URGENT: COLD</text>
    `,
  },
  {
    filename: 'inspection_camera_amoxicillin.svg',
    title: 'Amoxicillin & Clavulanate 625mg (Broad Spectrum Antibiotic)',
    weight: '1.45 kg',
    camId: 'PUN-CAM-A2-01',
    ambientTemp: '21.5°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">1.45kg</text>
      <!-- Antibiotic Carton -->
      <rect x="225" y="90" width="140" height="85" rx="4" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/>
      <rect x="238" y="105" width="24" height="24" rx="4" fill="#FEF3C7"/>
      <path d="M250 110 v14 M243 117 h14" stroke="#D97706" stroke-width="3" stroke-linecap="round"/>
      <text x="270" y="120" font-family="sans-serif" font-size="10" font-weight="bold" fill="#92400E">AMOXICILLIN 625</text>
      <text x="270" y="132" font-family="monospace" font-size="8" fill="#78350F">Clavulanic Acid • 10x10</text>
      <!-- Blister Strip row -->
      <rect x="238" y="145" width="114" height="18" rx="2" fill="#FDE68A" stroke="#D97706" stroke-width="1" stroke-dasharray="8 3"/>
      <!-- Bounding box -->
      <rect x="215" y="82" width="160" height="100" rx="6" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="250" y="74" width="90" height="16" rx="3" fill="#D97706"/>
      <text x="255" y="86" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">P1 URGENT PHARMA</text>
    `,
  },
  {
    filename: 'inspection_camera_defibrillator.svg',
    title: 'Cardiac Defibrillator Adhesive Electrodes (Adult Quick-Combo)',
    weight: '0.92 kg',
    camId: 'BLR-CAM-M2-03',
    ambientTemp: '22.0°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">0.92kg</text>
      <!-- Defib Pads sealed pouch -->
      <rect x="230" y="88" width="130" height="84" rx="6" fill="#FEF2F2" stroke="#EF4444" stroke-width="2"/>
      <!-- Heart and Lightning Bolt -->
      <path d="M260 115 A 8 8 0 0 0 248 123 Q 260 138 260 138 Q 260 138 272 123 A 8 8 0 0 0 260 115 Z" fill="#EF4444"/>
      <path d="M262 112 L256 126 L264 126 L258 140" stroke="#FCD34D" stroke-width="2" fill="none" stroke-linejoin="round"/>
      <text x="282" y="125" font-family="sans-serif" font-size="10" font-weight="bold" fill="#991B1B">DEFIB PADS</text>
      <text x="282" y="137" font-family="monospace" font-size="8" fill="#7F1D1D">Quick-Combo Adult</text>
      <text x="248" y="160" font-family="monospace" font-size="8" font-weight="bold" fill="#10B981">GEL BARRIER: INTACT</text>
      <!-- Bounding box -->
      <rect x="220" y="80" width="150" height="98" rx="6" fill="none" stroke="#EF4444" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="250" y="72" width="90" height="16" rx="3" fill="#DC2626"/>
      <text x="256" y="84" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">P1 CARDIAC EMER</text>
    `,
  },
  {
    filename: 'inspection_camera_trauma.svg',
    title: 'Sterile Hemostatic Gauze & Rapid Tourniquet Trauma Pack',
    weight: '1.10 kg',
    camId: 'DEL-CAM-M1-02',
    ambientTemp: '20.0°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">1.10kg</text>
      <!-- Trauma Pack Pouch -->
      <rect x="230" y="90" width="130" height="80" rx="4" fill="#F8FAFC" stroke="#DC2626" stroke-width="2"/>
      <!-- Cross and Tourniquet Strap -->
      <rect x="245" y="105" width="20" height="20" rx="3" fill="#FEE2E2"/>
      <path d="M255 109 v12 M249 115 h12" stroke="#DC2626" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="275" y="105" width="70" height="14" rx="2" fill="#1E293B"/>
      <text x="280" y="115" font-family="monospace" font-size="7" fill="#F8FAFC">TOURNIQUET</text>
      <text x="245" y="145" font-family="sans-serif" font-size="9" font-weight="bold" fill="#991B1B">HEMOSTATIC GAUZE</text>
      <text x="245" y="158" font-family="monospace" font-size="8" fill="#10B981">STERILITY SEAL: OK</text>
      <!-- Bounding box -->
      <rect x="220" y="82" width="150" height="96" rx="6" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="255" y="74" width="80" height="16" rx="3" fill="#D97706"/>
      <text x="261" y="86" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">P1 TRAUMA CARE</text>
    `,
  },
  {
    filename: 'inspection_camera_dialysis.svg',
    title: 'Dialysis High-Flux Polysulfone Filter Cartridge',
    weight: '0.78 kg',
    camId: 'HYD-CAM-M3-01',
    ambientTemp: '22.8°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">0.78kg</text>
      <!-- Dialyzer Cylinder -->
      <rect x="235" y="110" width="120" height="35" rx="10" fill="#F0F9FF" stroke="#0284C7" stroke-width="2"/>
      <line x1="245" y1="110" x2="245" y2="145" stroke="#0284C7" stroke-width="2"/>
      <line x1="345" y1="110" x2="345" y2="145" stroke="#0284C7" stroke-width="2"/>
      <!-- Fiber capillaries inside -->
      <line x1="250" y1="120" x2="340" y2="120" stroke="#38BDF8" stroke-width="1" stroke-dasharray="3 2"/>
      <line x1="250" y1="128" x2="340" y2="128" stroke="#38BDF8" stroke-width="1" stroke-dasharray="3 2"/>
      <line x1="250" y1="135" x2="340" y2="135" stroke="#38BDF8" stroke-width="1" stroke-dasharray="3 2"/>
      <text x="245" y="162" font-family="sans-serif" font-size="9" font-weight="bold" fill="#0369A1">HIGH-FLUX DIALYZER</text>
      <!-- Bounding box -->
      <rect x="225" y="98" width="140" height="74" rx="6" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="250" y="82" width="90" height="16" rx="3" fill="#D97706"/>
      <text x="256" y="94" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">P1 NEPHROLOGY</text>
    `,
  },
  {
    filename: 'inspection_camera_epinephrine.svg',
    title: 'Epinephrine Auto-Injector 0.3mg (Anaphylaxis Emergency)',
    weight: '0.35 kg',
    camId: 'DEL-CAM-P1-04',
    ambientTemp: '21.0°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">0.35kg</text>
      <!-- Auto Injector Pen Tray -->
      <rect x="230" y="92" width="130" height="76" rx="4" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
      <!-- Pen Body -->
      <rect x="245" y="112" width="96" height="20" rx="10" fill="#F59E0B" stroke="#B45309" stroke-width="1.5"/>
      <rect x="245" y="115" width="22" height="14" rx="4" fill="#1E293B"/>
      <text x="248" y="125" font-family="monospace" font-size="7" fill="#F8FAFC">SAFETY</text>
      <text x="272" y="126" font-family="sans-serif" font-size="8" font-weight="bold" fill="#78350F">EPIPEN 0.3mg</text>
      <text x="250" y="152" font-family="sans-serif" font-size="8" font-weight="bold" fill="#B45309">AUTO-INJECTOR 2-PACK</text>
      <!-- Bounding box -->
      <rect x="220" y="84" width="150" height="92" rx="6" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="250" y="76" width="90" height="16" rx="3" fill="#D97706"/>
      <text x="255" y="88" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">P1 ANAPHYLAXIS</text>
    `,
  },
  {
    filename: 'inspection_camera_abg.svg',
    title: 'Arterial Blood Gas (ABG) & Critical Electrolyte Test Cartridges',
    weight: '0.85 kg',
    camId: 'BLR-CAM-P1-05',
    ambientTemp: '19.4°C',
    objectDraw: `
      <!-- Scale platform -->
      <rect x="180" y="70" width="280" height="130" rx="6" fill="#475569" stroke="#64748B" stroke-width="2"/>
      <rect x="200" y="80" width="240" height="110" rx="4" fill="#334155" stroke="#475569" stroke-width="1.5"/>
      <rect x="380" y="160" width="55" height="22" rx="3" fill="#0F172A" stroke="#10B981" stroke-width="1"/>
      <text x="388" y="175" font-family="monospace" font-size="11" font-weight="bold" fill="#10B981">0.85kg</text>
      <!-- Cartridge Cassette -->
      <rect x="230" y="90" width="130" height="80" rx="4" fill="#F0FDFA" stroke="#0D9488" stroke-width="2"/>
      <!-- Microfluidic chip arrays -->
      <rect x="245" y="105" width="25" height="25" rx="3" fill="#CCFBF1" stroke="#0D9488" stroke-width="1"/>
      <rect x="278" y="105" width="25" height="25" rx="3" fill="#CCFBF1" stroke="#0D9488" stroke-width="1"/>
      <rect x="311" y="105" width="25" height="25" rx="3" fill="#CCFBF1" stroke="#0D9488" stroke-width="1"/>
      <circle cx="257" cy="117" r="4" fill="#0F766E"/>
      <circle cx="290" cy="117" r="4" fill="#0F766E"/>
      <circle cx="323" cy="117" r="4" fill="#0F766E"/>
      <text x="245" y="148" font-family="sans-serif" font-size="9" font-weight="bold" fill="#115E59">ABG STAT CASSETTES</text>
      <text x="245" y="160" font-family="monospace" font-size="8" fill="#0F766E">pH/pCO2/pO2/Lac/K+/Na+</text>
      <!-- Bounding box -->
      <rect x="220" y="82" width="150" height="96" rx="6" fill="none" stroke="#0D9488" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="250" y="74" width="90" height="16" rx="3" fill="#0D9488"/>
      <text x="258" y="86" font-family="sans-serif" font-size="9" font-weight="bold" fill="#FFFFFF">P1 ICU STAT KIT</text>
    `,
  },
];

P1_FEEDS.forEach((feed) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 280" width="640" height="280">
  <rect width="640" height="280" fill="#090D16"/>
  <line x1="0" y1="70" x2="640" y2="70" stroke="#1E293B" stroke-width="1"/>
  <line x1="0" y1="140" x2="640" y2="140" stroke="#1E293B" stroke-width="1"/>
  <line x1="0" y1="210" x2="640" y2="210" stroke="#1E293B" stroke-width="1"/>
  <line x1="160" y1="0" x2="160" y2="280" stroke="#1E293B" stroke-width="1"/>
  <line x1="320" y1="0" x2="320" y2="280" stroke="#1E293B" stroke-width="1"/>
  <line x1="480" y1="0" x2="480" y2="280" stroke="#1E293B" stroke-width="1"/>
  <radialGradient id="vignette" cx="50%" cy="50%" r="60%">
    <stop offset="60%" stop-color="#000000" stop-opacity="0"/>
    <stop offset="100%" stop-color="#000000" stop-opacity="0.6"/>
  </radialGradient>
  <rect width="640" height="280" fill="url(#vignette)"/>
  ${feed.objectDraw}
  <path d="M 320 20 L 320 40 M 320 240 L 320 260 M 20 140 L 40 140 M 600 140 L 620 140" stroke="#64748B" stroke-width="1.5" stroke-linecap="round"/>
  <rect x="0" y="0" width="640" height="26" fill="rgba(15,23,42,0.85)"/>
  <circle cx="16" cy="13" r="4" fill="#F59E0B"/>
  <text x="26" y="17" font-family="monospace" font-size="10" font-weight="bold" fill="#F59E0B">● P1 URGENT FEED</text>
  <text x="140" y="17" font-family="monospace" font-size="10" fill="#94A3B8">${feed.camId} • FPS: 30 • AMBIENT: ${feed.ambientTemp}</text>
  <text x="520" y="17" font-family="monospace" font-size="10" fill="#F59E0B">P1 URGENT SLA: 2H</text>
</svg>`;

  fs.writeFileSync(path.join(publicDir, feed.filename), svg);
  console.log(`Generated ${feed.filename}`);
});

console.log('P1 feeds generated successfully!');
