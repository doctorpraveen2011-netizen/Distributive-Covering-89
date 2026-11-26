/**
 * Synthetic Digital Twin & IoT Telematics Stream Dataset
 * High-fidelity physical-to-virtual models for logistics fleet
 */

export const SYNTHETIC_DIGITAL_TWINS = [
  {
    id: 'TRK-4587',
    badge: 'Truck #TRK-4587',
    carrier: 'FastLogix Express',
    carrierTag: 'P1 Cold-Chain Reefer',
    vehicleType: 'Volvo FH16 540 Globetrotter (Refrigerated)',
    driver: 'Rajesh Kumar',
    plate: 'MH-12-AB-4587',
    carrierContact: '+91 98230 45871',
    currentLocation: 'Pune, MH',
    locationNode: 'Khopoli, Maharashtra (MH-12-AB-4587)',
    routeProgress: 45,
    delayFactor: 'NH-48 Monsoon Waterlogging & Ghat Congestion (18 km backlog)',
    delaySeverity: 'high',
    origin: {
      name: 'Mumbai Central Hub',
      type: 'warehouse',
      coords: [18.96, 72.82],
      label: 'Mumbai Hub (Origin)',
    },
    supplierNode: {
      name: 'Gujarat Chemicals & Agro',
      type: 'supplier',
      coords: [20.0, 73.8],
      label: 'Nashik Agro Depot',
    },
    currentCoords: [18.7885, 73.3426], // Khopoli / Lonavala ghat section
    destination: {
      name: 'Telangana Northern Depot',
      type: 'disruption',
      coords: [17.38, 78.48],
      label: 'Telangana (Destination SLA Risk)',
    },
    routePath: [
      [18.96, 72.82], // Mumbai
      [19.03, 73.02], // Navi Mumbai
      [18.7885, 73.3426], // Khopoli (Truck)
      [18.75, 73.41], // Lonavala
      [18.52, 73.85], // Pune
      [18.15, 74.58], // Daund
      [17.68, 75.32], // Pandharpur
      [17.65, 75.90], // Solapur
      [17.35, 76.83], // Gulbarga
      [17.38, 78.48], // Hyderabad / Telangana
    ],
    mapBounds: [
      [16.8, 72.0],
      [20.5, 79.5],
    ],
    telematics: {
      speedKmH: 42,
      engineRpm: 1850,
      fuelPct: 76,
      cargoTemperatureC: 21.4,
      heading: 'SE',
      gpsAccuracyMeters: 1.2,
      batteryVolts: 24.4,
      transmissionGear: 5,
    },
    diagnostics: {
      chassis: {
        structuralStress: '0.12 G',
        structuralStressStatus: 'Optimal',
        engineVibrationHz: 84,
        engineVibrationMax: 150,
        brakePadWearPct: 18,
        oilLifePct: 84,
      },
      environmental: {
        cargoAreaTemp: '21.4°C',
        humidityPct: 45.2,
        doorState: 'Locked/Secure',
        refrigerationCompressor: 'running status',
      },
      sla: {
        predictedArrival: '4h 11m on-schedule',
        trafficDelaySimulation: '0.15 Delta',
        routeDeviationAlert: '0% deviation',
        routeDeviationPct: 0,
      },
    },
    twinModel: {
      definition:
        'PHYSICAL-TO-VIRTUAL DIGITAL TWIN - #TRK-4587. Real-time 3D telemetry mirroring of TRK-4587, mechanical, structural, and environmental state. Implements the high-fidelity behavior model syncing with Live Map GPS tracking.',
      mappingSync:
        'MAPPED SYNC Status: Bi-directional route alignment mapping and sensor state analysis linked dynamically with Google Maps GIS Engine (Active).',
      nodeDetail:
        'Bi-directional telematics feed linked to live map node at Khopoli, Maharashtra (MH-12-AB-4587).',
      syncRate: '99.8% Sync Rate',
      satelliteVerification: 'Satellite trajectory verification data verified (LEO constellation locked)',
    },
  },
  {
    id: 'TRK-8921',
    badge: 'Truck #TRK-8921',
    carrier: 'BlueDart Freight',
    carrierTag: 'EV Clean Linehaul',
    vehicleType: 'Tata Prima E.55S Electric Hauler (540 kWh)',
    driver: 'Suresh Murugan',
    plate: 'KA-01-EV-8921',
    carrierContact: '+91 94441 29810',
    currentLocation: 'Krishnagiri, TN',
    locationNode: 'Krishnagiri Expressway Node (KA-01-EV-8921)',
    routeProgress: 68,
    delayFactor: 'Clear Green Wave Express • Autonomous RFID Toll Clearance Active',
    delaySeverity: 'low',
    origin: {
      name: 'Bengaluru Electronic City Hub',
      type: 'warehouse',
      coords: [12.84, 77.67],
      label: 'Bengaluru EC Hub',
    },
    supplierNode: {
      name: 'Hosur Tech Assembly',
      type: 'supplier',
      coords: [12.74, 77.82],
      label: 'Hosur Component Plant',
    },
    currentCoords: [12.52, 78.21], // Krishnagiri
    destination: {
      name: 'Chennai Port International Hub',
      type: 'disruption',
      coords: [13.08, 80.29],
      label: 'Chennai Port Hub',
    },
    routePath: [
      [12.84, 77.67], // Bengaluru
      [12.74, 77.82], // Hosur
      [12.52, 78.21], // Krishnagiri (Truck)
      [12.65, 78.58], // Ambur
      [12.91, 79.13], // Vellore
      [12.98, 79.69], // Sriperumbudur
      [13.08, 80.29], // Chennai
    ],
    mapBounds: [
      [12.0, 77.0],
      [13.5, 80.8],
    ],
    telematics: {
      speedKmH: 64,
      engineRpm: 2400, // Electric Motor RPM
      fuelPct: 82, // Battery SOC
      cargoTemperatureC: 18.2,
      heading: 'ENE',
      gpsAccuracyMeters: 0.8,
      batteryVolts: 650.0,
      transmissionGear: 'Direct EV',
    },
    diagnostics: {
      chassis: {
        structuralStress: '0.08 G',
        structuralStressStatus: 'Optimal',
        engineVibrationHz: 42,
        engineVibrationMax: 120,
        brakePadWearPct: 9,
        oilLifePct: 96,
      },
      environmental: {
        cargoAreaTemp: '18.2°C',
        humidityPct: 38.0,
        doorState: 'Biometric Sealed',
        refrigerationCompressor: 'dual inverter standby',
      },
      sla: {
        predictedArrival: '2h 25m on-schedule',
        trafficDelaySimulation: '0.02 Delta',
        routeDeviationAlert: '0% deviation',
        routeDeviationPct: 0,
      },
    },
    twinModel: {
      definition:
        'PHYSICAL-TO-VIRTUAL DIGITAL TWIN - #TRK-8921. Real-time battery BMS diagnostics, regenerative inverter torque curve, and thermal battery pack state mirror for Zero-Emission heavy transit.',
      mappingSync:
        'MAPPED SYNC Status: EV smart corridor routing synced with Fast-Charging Superstation telemetry & Google Maps GIS Engine.',
      nodeDetail:
        'Active telemetry node at Krishnagiri NH-44 Toll Plaza (KA-01-EV-8921).',
      syncRate: '99.9% Sync Rate',
      satelliteVerification: 'Sub-meter DGPS real-time kinematics verified',
    },
  },
  {
    id: 'TRK-2240',
    badge: 'Truck #TRK-2240',
    carrier: 'Delhivery Air-Linehaul',
    carrierTag: 'Multi-Axle Pharma Hauler',
    vehicleType: 'BharatBenz 3528R Tri-Axle (Containerized)',
    driver: 'Bhupinder Singh',
    plate: 'DL-1M-AA-2240',
    carrierContact: '+91 98110 33492',
    currentLocation: 'Ajmer Bypass, RJ',
    locationNode: 'Ajmer Highway Interchange (DL-1M-AA-2240)',
    routeProgress: 38,
    delayFactor: 'NH-48 Rajasthan Sandstorm & High Ambient Heat (42°C Surface Temp, 45m Delay)',
    delaySeverity: 'medium',
    origin: {
      name: 'Delhi Northern Fulfillment Hub',
      type: 'warehouse',
      coords: [28.52, 77.08],
      label: 'Delhi DEL-01 Hub',
    },
    supplierNode: {
      name: 'Jaipur API Logistics Hub',
      type: 'supplier',
      coords: [26.91, 75.78],
      label: 'Jaipur API Hub',
    },
    currentCoords: [26.44, 74.63], // Ajmer
    destination: {
      name: 'Ahmedabad Gujarat Chemicals Depot',
      type: 'disruption',
      coords: [23.02, 72.57],
      label: 'Ahmedabad Depot',
    },
    routePath: [
      [28.52, 77.08], // Delhi
      [28.45, 77.02], // Gurgaon
      [27.56, 76.61], // Kotputli
      [26.91, 75.78], // Jaipur
      [26.44, 74.63], // Ajmer (Truck)
      [25.35, 74.63], // Bhilwara
      [24.58, 73.71], // Udaipur
      [23.83, 73.18], // Himatnagar
      [23.02, 72.57], // Ahmedabad
    ],
    mapBounds: [
      [22.5, 72.0],
      [29.0, 78.0],
    ],
    telematics: {
      speedKmH: 58,
      engineRpm: 1650,
      fuelPct: 54,
      cargoTemperatureC: 24.1,
      heading: 'SW',
      gpsAccuracyMeters: 1.5,
      batteryVolts: 24.1,
      transmissionGear: 7,
    },
    diagnostics: {
      chassis: {
        structuralStress: '0.22 G',
        structuralStressStatus: 'Caution',
        engineVibrationHz: 112,
        engineVibrationMax: 150,
        brakePadWearPct: 44,
        oilLifePct: 62,
      },
      environmental: {
        cargoAreaTemp: '24.1°C',
        humidityPct: 22.4,
        doorState: 'Electronic Latched',
        refrigerationCompressor: 'heavy cycle boost',
      },
      sla: {
        predictedArrival: '8h 40m (+1h 15m delay)',
        trafficDelaySimulation: '0.48 Delta',
        routeDeviationAlert: '1.2% deviation',
        routeDeviationPct: 1.2,
      },
    },
    twinModel: {
      definition:
        'PHYSICAL-TO-VIRTUAL DIGITAL TWIN - #TRK-2240. High-temperature desert corridor load monitoring, axle torque distribution, and tire carcass thermal strain modeling for cross-country pharma transport.',
      mappingSync:
        'MAPPED SYNC Status: Heavy freight corridor telemetry synchronized with Rajasthan State Highway GIS infrastructure.',
      nodeDetail:
        'Live telematics link anchored to Ajmer Expressway Bypass (DL-1M-AA-2240).',
      syncRate: '98.7% Sync Rate',
      satelliteVerification: 'Satellite optical cloud cover calibration active',
    },
  },
  {
    id: 'TRK-7715',
    badge: 'Truck #TRK-7715',
    carrier: 'Safexpress ColdChain',
    carrierTag: 'Ultra-Low Cryo Reefer',
    vehicleType: 'Scania P360 Cryo-Chamber Hauler (Vaccine Spec)',
    driver: 'Venkat Rao',
    plate: 'TS-09-UB-7715',
    carrierContact: '+91 97010 44901',
    currentLocation: 'Vijayawada Bypass, AP',
    locationNode: 'Krishna River Bridge Corridor (TS-09-UB-7715)',
    routeProgress: 52,
    delayFactor: 'Coastal Low-Pressure Radar Alert • Strict Speed Governors Enforced (60 km/h)',
    delaySeverity: 'medium',
    origin: {
      name: 'Hyderabad Genome Valley Bio-Hub',
      type: 'warehouse',
      coords: [17.58, 78.62],
      label: 'Genome Valley Hub',
    },
    supplierNode: {
      name: 'Suryapet Cold Depot',
      type: 'supplier',
      coords: [17.14, 79.62],
      label: 'Suryapet Cold Node',
    },
    currentCoords: [16.50, 80.64], // Vijayawada
    destination: {
      name: 'Visakhapatnam Medical Port Terminal',
      type: 'disruption',
      coords: [17.68, 83.21],
      label: 'Vizag Pharma Port',
    },
    routePath: [
      [17.58, 78.62], // Hyderabad
      [17.14, 79.62], // Suryapet
      [16.89, 80.15], // Nandigama
      [16.50, 80.64], // Vijayawada (Truck)
      [16.71, 81.12], // Eluru
      [17.00, 81.80], // Rajahmundry
      [17.35, 82.55], // Tuni
      [17.68, 83.21], // Visakhapatnam
    ],
    mapBounds: [
      [16.0, 78.0],
      [18.5, 84.0],
    ],
    telematics: {
      speedKmH: 51,
      engineRpm: 1720,
      fuelPct: 68,
      cargoTemperatureC: 3.8, // Cryo strict
      heading: 'E',
      gpsAccuracyMeters: 0.9,
      batteryVolts: 25.0,
      transmissionGear: 6,
    },
    diagnostics: {
      chassis: {
        structuralStress: '0.10 G',
        structuralStressStatus: 'Optimal',
        engineVibrationHz: 68,
        engineVibrationMax: 130,
        brakePadWearPct: 14,
        oilLifePct: 91,
      },
      environmental: {
        cargoAreaTemp: '3.8°C',
        humidityPct: 34.1,
        doorState: 'Hermetic Magnetic Seal',
        refrigerationCompressor: 'dual cryo compressor online',
      },
      sla: {
        predictedArrival: '5h 05m on-schedule',
        trafficDelaySimulation: '0.08 Delta',
        routeDeviationAlert: '0% deviation',
        routeDeviationPct: 0,
      },
    },
    twinModel: {
      definition:
        'PHYSICAL-TO-VIRTUAL DIGITAL TWIN - #TRK-7715. Ultra-low temperature cold chamber thermal dynamics, liquid nitrogen booster status, and cryogenic SLA breach prevention simulation.',
      mappingSync:
        'MAPPED SYNC Status: Bi-directional medical cold-chain tracking linked with Google Maps GIS Engine & National Cold Registry.',
      nodeDetail:
        'Cryo-telematics beacon synchronized at Vijayawada Krishna River node (TS-09-UB-7715).',
      syncRate: '99.9% Sync Rate',
      satelliteVerification: 'Continuous IR thermal camera down-link confirmed',
    },
  },
  {
    id: 'TRK-6302',
    badge: 'Truck #TRK-6302',
    carrier: 'Mahindra Logistics Express',
    carrierTag: 'Urgent Industrial Spares',
    vehicleType: 'Mahindra Blazo X 28 Heavy Cargo Carrier',
    driver: 'Subhash Roy',
    plate: 'WB-19-JK-6302',
    carrierContact: '+91 93310 77241',
    currentLocation: 'Kharagpur Interchange, WB',
    locationNode: 'Kharagpur Golden Quadrilateral (WB-19-JK-6302)',
    routeProgress: 32,
    delayFactor: 'Optimal Corridors • Toll FASTag Pre-Cleared (No Bottlenecks)',
    delaySeverity: 'low',
    origin: {
      name: 'Kolkata Dankuni Multimodal Hub',
      type: 'warehouse',
      coords: [22.68, 88.29],
      label: 'Kolkata Dankuni Hub',
    },
    supplierNode: {
      name: 'Howrah Steel Spares Yard',
      type: 'supplier',
      coords: [22.59, 88.26],
      label: 'Howrah Yard',
    },
    currentCoords: [22.34, 87.32], // Kharagpur
    destination: {
      name: 'Bhubaneswar Industrial Logistics Center',
      type: 'disruption',
      coords: [20.29, 85.82],
      label: 'Bhubaneswar Depot',
    },
    routePath: [
      [22.68, 88.29], // Kolkata
      [22.57, 88.10], // Kolaghat
      [22.34, 87.32], // Kharagpur (Truck)
      [21.93, 87.05], // Dantan
      [21.49, 86.93], // Balasore
      [21.05, 86.50], // Bhadrak
      [20.46, 85.88], // Cuttack
      [20.29, 85.82], // Bhubaneswar
    ],
    mapBounds: [
      [19.8, 85.0],
      [23.2, 89.0],
    ],
    telematics: {
      speedKmH: 68,
      engineRpm: 1980,
      fuelPct: 81,
      cargoTemperatureC: 26.5,
      heading: 'SSW',
      gpsAccuracyMeters: 1.1,
      batteryVolts: 24.6,
      transmissionGear: 8,
    },
    diagnostics: {
      chassis: {
        structuralStress: '0.14 G',
        structuralStressStatus: 'Optimal',
        engineVibrationHz: 78,
        engineVibrationMax: 140,
        brakePadWearPct: 22,
        oilLifePct: 78,
      },
      environmental: {
        cargoAreaTemp: '26.5°C',
        humidityPct: 62.4,
        doorState: 'Dual Padlocked',
        refrigerationCompressor: 'n/a (ambient cargo)',
      },
      sla: {
        predictedArrival: '4h 50m on-schedule',
        trafficDelaySimulation: '0.05 Delta',
        routeDeviationAlert: '0% deviation',
        routeDeviationPct: 0,
      },
    },
    twinModel: {
      definition:
        'PHYSICAL-TO-VIRTUAL DIGITAL TWIN - #TRK-6302. High-speed industrial freight telemetry, powertrain fuel efficiency optimization curve, and automated gate clearance telemetry.',
      mappingSync:
        'MAPPED SYNC Status: Eastern freight corridor alignment with active Indian Railways Freight Corridor parallel telemetry.',
      nodeDetail:
        'Telemetry transmitter node active at Kharagpur NH-16 Toll Gate (WB-19-JK-6302).',
      syncRate: '99.7% Sync Rate',
      satelliteVerification: 'Multi-GNSS constellation dual-band fix active',
    },
  },
  {
    id: 'TRK-3198',
    badge: 'Truck #TRK-3198',
    carrier: 'VRL Logistics Heavy',
    carrierTag: 'Oversized Heavy Haul',
    vehicleType: 'Tata Signa 4825.TK Multi-Axle Heavy Hauler',
    driver: 'Manjunath Gowda',
    plate: 'KA-25-D-3198',
    carrierContact: '+91 98450 66129',
    currentLocation: 'Durg Outskirts, CG',
    locationNode: 'Durg Industrial Corridor (KA-25-D-3198)',
    routeProgress: 75,
    delayFactor: 'Oversized Industrial Load Speed Restriction (Max 40 km/h Enforced by RTO Escort)',
    delaySeverity: 'medium',
    origin: {
      name: 'Nagpur Multimodal Logistics Hub',
      type: 'warehouse',
      coords: [21.14, 79.08],
      label: 'Nagpur MIHAN Hub',
    },
    supplierNode: {
      name: 'Bhandara Heavy Foundry',
      type: 'supplier',
      coords: [21.17, 79.65],
      label: 'Bhandara Foundry',
    },
    currentCoords: [21.19, 81.28], // Durg
    destination: {
      name: 'Raipur Steel Plant & Energy Cluster',
      type: 'disruption',
      coords: [21.25, 81.62],
      label: 'Raipur Steel Terminal',
    },
    routePath: [
      [21.14, 79.08], // Nagpur
      [21.17, 79.65], // Bhandara
      [21.25, 80.20], // Tirora
      [21.19, 81.28], // Durg (Truck)
      [21.21, 81.38], // Bhilai
      [21.25, 81.62], // Raipur
    ],
    mapBounds: [
      [20.5, 78.5],
      [22.0, 82.5],
    ],
    telematics: {
      speedKmH: 38,
      engineRpm: 1540,
      fuelPct: 49,
      cargoTemperatureC: 31.0,
      heading: 'E',
      gpsAccuracyMeters: 1.8,
      batteryVolts: 24.2,
      transmissionGear: 4,
    },
    diagnostics: {
      chassis: {
        structuralStress: '0.38 G',
        structuralStressStatus: 'Heavy Load Alert',
        engineVibrationHz: 135,
        engineVibrationMax: 180,
        brakePadWearPct: 38,
        oilLifePct: 55,
      },
      environmental: {
        cargoAreaTemp: '31.0°C (Ambient Open Bed)',
        humidityPct: 40.2,
        doorState: '12 Wire Ropes Tensioned',
        refrigerationCompressor: 'n/a (heavy machinery)',
      },
      sla: {
        predictedArrival: '1h 45m on-schedule',
        trafficDelaySimulation: '0.12 Delta',
        routeDeviationAlert: '0% deviation',
        routeDeviationPct: 0,
      },
    },
    twinModel: {
      definition:
        'PHYSICAL-TO-VIRTUAL DIGITAL TWIN - #TRK-3198. Structural load torsion stress telemetry, suspension hydraulic equalization telemetry, and oversized transport corridor safety escort modeling.',
      mappingSync:
        'MAPPED SYNC Status: Central India industrial highway clearance mapping synced with Google Maps GIS Engine.',
      nodeDetail:
        'Heavy hauler telemetry anchor at Durg-Bhilai Industrial Gateway (KA-25-D-3198).',
      syncRate: '99.4% Sync Rate',
      satelliteVerification: 'Aerial bridge load compliance telemetry verified',
    },
  },
];

/**
 * Authoritative Industrial Cyber-Physical Plant Digital Twin
 * Exactly matches the isometric reference image:
 * Features:
 *  - Elevated plinth platform with illuminated neon grid lines and dual front LED console displays
 *  - 3 industrial exhaust/power chimneys with neon stripes and emission rings
 *  - Hyperbolic reactor core & cooling tower projecting a vertical holographic light pillar
 *  - Multi-level automated facility complex with illuminated matrix windows
 *  - Triple pressurized cryogenic and thermal fluid silos
 *  - 3 white data/power conduits routing out to an edge computing junction terminal
 *  - 4 specialized engineers in lab coats (Architect, SCADA Lead, Console Operator, Field Telemetry Engineer)
 *  - Floating holographic HUD panels (Assembly/Code stream, Live Frequency Waveform, Multi-bar metrics)
 */
export const SYNTHETIC_PLANT_DIGITAL_TWIN = {
  facilityId: 'FAC-CYBER-8800',
  facilityName: 'Cyber-Physical Autonomous Industrial Plant & Logistics Complex #01',
  code: 'DIGITAL_TWIN_CORE_8800',
  location: 'Pune Western Industrial Mega-Hub, MH',
  coordinates: [18.5204, 73.8567],
  status: 'SYNCHRONIZED_OPTIMAL',
  statusLabel: 'Operational • 60 Hz Telemetry Lock',
  telemetrySyncHz: 60,
  latencyMs: 3.8,
  uptimePct: 99.98,
  totalPowerKw: 4820,
  gridLoadPct: 82.4,
  coolingEfficiencyPct: 98.4,
  structuralIntegrityPct: 99.8,
  cryptographicMerkleRoot: '0x8f4a19c0b11234567890abcdef1234567890abcdef1234567890abcdef39b1a',
  
  subsystems: {
    coolingTower: {
      id: 'SUB-COOLING-01',
      name: 'Hyperbolic Reactor & Thermal Cooling Tower',
      tag: 'Core Heat Exchanger',
      status: 'Optimal',
      coreTempC: 342.8,
      baselineTempC: 335.0,
      coolantFlowLMin: 4820,
      steamEnthalpyKjKg: 2780,
      circulationPumpRpm: 2950,
      heatTransferEfficiencyPct: 98.4,
      beamTelemetry: 'Holographic 450nm Lidar Uplink Active',
      beamIntensityPct: 96,
      hologramPillarActive: true,
      description: 'Hyperbolic chimney profile provides natural convective draft for primary dual-phase heat dissipation.',
    },
    emissionStacks: {
      id: 'SUB-STACKS-03',
      name: 'Triple Clean Emission & Power Stacks',
      tag: 'Industrial Exhaust Array',
      status: 'Active Cleanroom',
      stackCount: 3,
      draftVelocityMs: 18.4,
      carbonCaptureRatePct: 99.94,
      particulatePpm: 1.2,
      stackTemperaturesC: [42.1, 43.0, 41.8],
      heightsMeters: [42, 45, 48],
      filterStatus: 'Laminar Scrubber Pass (Zero Deviation)',
      description: 'Aerodynamic vertical stacks fitted with electrostatic precipitators and real-time gas spectrometers.',
    },
    processingComplex: {
      id: 'SUB-COMPLEX-02',
      name: 'Multi-Tier Automated Fulfillment & Processing Block',
      tag: 'Autonomous Logistics Facility',
      status: 'Automated High-Speed',
      floors: 3,
      conveyorLoadPct: 82.5,
      sortingThroughputUnitsHr: 1420,
      roboticArmsActive: 8,
      roboticArmsTotal: 8,
      sorterAccuracyPct: 99.98,
      ambientTempC: 21.2,
      structuralVibrationG: 0.08,
      description: 'Automated 3-tier high-density storage and rapid sorting zone with optical barcode scanners and AGV docking bays.',
    },
    storageSilos: {
      id: 'SUB-SILOS-03',
      name: 'Triple Pressurized Cryogenic & Fluid Storage Silos',
      tag: 'Fluid Buffer Storage',
      status: 'Pressurized & Balanced',
      silos: [
        {
          id: 'SILO-1',
          name: 'Silo Alpha: Liquid N2 Cryo',
          levelPct: 84,
          capacityL: 50000,
          currentL: 42000,
          pressureBar: 14.8,
          tempC: -196.2,
          color: '#00f0ff',
        },
        {
          id: 'SILO-2',
          name: 'Silo Beta: Glycol Coolant Matrix',
          levelPct: 91,
          capacityL: 65000,
          currentL: 59150,
          pressureBar: 8.2,
          tempC: -12.4,
          color: '#3b82f6',
        },
        {
          id: 'SILO-3',
          name: 'Silo Gamma: Reserve Thermal Fluid',
          levelPct: 78,
          capacityL: 40000,
          currentL: 31200,
          pressureBar: 22.0,
          tempC: 24.5,
          color: '#a855f7',
        },
      ],
      manifoldPressureBar: 15.0,
      safetyReliefValve: 'Armed & Balanced',
      description: 'Triple cylindrical containment vessels maintaining uninterrupted cryogenic and cooling buffers.',
    },
    plinthConsoles: {
      id: 'SUB-CONSOLE-04',
      name: 'Dual Plinth Scada Master Consoles',
      tag: 'Local Supervisory Touch Panels',
      status: 'Active Operator Lock',
      screens: [
        {
          id: 'SCR-LEFT',
          title: 'CAN-BUS Telemetry Feed',
          content: 'BAUD: 1MBPS • CRC_ERR: 0 • FRAMES: 48,201/s • BUS_LOAD: 34%',
        },
        {
          id: 'SCR-RIGHT',
          title: 'Reactor State Vector',
          content: 'STATE: S_OPTIMAL • SYNC: 60Hz • MERKLE: OK • ACTUATORS: 12/12',
        },
      ],
      description: 'Angled operator stations physically mounted on the plinth front apron for immediate field override and manual telemetry inspection.',
    },
    edgeTerminal: {
      id: 'SUB-EDGE-05',
      name: 'Edge Substation & Multi-Conduit Gateway',
      tag: 'Fiber & Power Distribution',
      status: '100 Gbps Connected',
      conduitsCount: 3,
      opticalBandwidthGbps: 100,
      busVoltageKv: 33.0,
      frequencyHz: 50.02,
      substationLoadKw: 1840,
      description: 'Tri-phase high-speed data and power conduits coupling the facility plinth to the decentralized power grid and external edge network.',
    },
  },

  engineers: [
    {
      id: 'ENG-01',
      name: 'Dr. Aarav Mehta',
      role: 'Lead Systems Diagnostics Architect',
      specialty: 'Thermodynamics & Heat Recovery Modeling',
      positionLabel: 'Plinth Left (Tablet Terminal)',
      apparel: 'Cleanroom White Coat & Diagnostic Goggles',
      holding: 'Holographic Telemetry Tablet',
      action: 'Analyzing cooling tower enthalpy curves and predictive thermal dispersion',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      telemetrySnippet: 'Thermal Gradient: +0.02°C/min • Convection Efficiency: 98.4%',
      status: 'Live Auditing',
    },
    {
      id: 'ENG-02',
      name: 'Ananya Sen',
      role: 'SCADA Quality & Environmental Inspector',
      specialty: 'Clean Air Compliance & Scrubber Spectroscopy',
      positionLabel: 'Plinth Right (Quality Clipboard)',
      apparel: 'ISO-Certified White Lab Coat & Safety Badge',
      holding: 'Digital Diagnostics Clipboard',
      action: 'Validating emission stack particulate sensor log against National Clean Corridor limits',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      telemetrySnippet: 'Particulate: 1.2 ppm • SOx/NOx: 0.00 ppm • ISO-28000 Verified',
      status: 'Compliance Approved',
    },
    {
      id: 'ENG-03',
      name: 'Vikram Singhania',
      role: 'Plinth Master SCADA Operator',
      specialty: 'PLC Logic & Variable Frequency Pump Drives',
      positionLabel: 'Plinth Front-Right (Master Controls)',
      apparel: 'Field Operator Lab Coat & Anti-Static Gloves',
      holding: 'Dual Plinth Mounted Touchscreens',
      action: 'Actuating variable frequency pump RPM and modulating core throttle valve CV-401',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      telemetrySnippet: 'Pump RPM: 2950 • CV-401: 68% Open • Flow Rate: 4,820 L/min',
      status: 'Manual Active',
    },
    {
      id: 'ENG-04',
      name: 'Praveen Kumar',
      role: 'Field Telemetry & Edge Network Specialist',
      specialty: 'Cyber-Physical Cryptographic Architecture',
      positionLabel: 'Plinth Front-Left (Edge Communicator)',
      apparel: 'Autonomous Systems Coat & Wireless Handset',
      holding: 'Wireless Edge Network Terminal',
      action: 'Verifying real-time low-latency synchronization between plant SCADA and global transport fleet',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      telemetrySnippet: 'Edge Bus: 100 Gbps • Latency: 3.8ms • Merkle Hash: 39b1a',
      status: 'Network Locked',
    },
  ],

  codeStreamSnippets: [
    '// DIGITAL TWIN PLC CORE SCADA TELEMETRY STREAM',
    '0x8F40: PUSH    EBP               ; Save frame',
    '0x8F41: MOV     EBP, ESP          ; Setup stack',
    '0x8F43: SUB     ESP, 0x48         ; Alloc locals',
    '0x8F46: MOV     EAX, [PUMP_RPM]   ; Val: 2950 RPM',
    '0x8F4B: CMP     EAX, 3200         ; RATING_LIMIT',
    '0x8F50: JLE     0x8F58            ; JMP_NOMINAL',
    '0x8F52: CALL    AUTO_DERATE_FLOW  ; Self-healing',
    '0x8F57: NOP',
    '0x8F58: MOV     EDX, [CORE_TEMP]  ; Val: 342.8°C',
    '0x8F5D: TEST    EDX, 0x01         ; Parity check',
    '0x8F60: CALL    SYNC_MERKLE_ROOT  ; Root: 0x39b1a',
    '0x8F65: EMIT    TELEMETRY_PKT_60HZ; Broadcast',
    '0x8F6A: MOV     [BUS_STATUS], 1   ; OK',
    '0x8F70: LEAVE',
    '0x8F71: RET',
  ],

  incidentProtocols: [
    {
      id: 'INC-SIM-1',
      name: 'Reactor Thermal Load Spike (+45°C)',
      description: 'Tests autonomous secondary coolant valve actuation and variable speed draft fans.',
      severity: 'warning',
      expectedOutcome: 'Coolant flow increases to 5,400 L/min; thermal load stabilized within 4.2 seconds.',
    },
    {
      id: 'INC-SIM-2',
      name: 'Cryogenic Tank Manifold Pressure Surge',
      description: 'Simulates back-pressure pulse in Silo Beta transfer conduit.',
      severity: 'danger',
      expectedOutcome: 'High-speed electronic bypass valve vent triggers; pressure normalizes at 8.2 bar.',
    },
    {
      id: 'INC-SIM-3',
      name: 'Edge Network Fiber Jitter Simulation',
      description: 'Tests local SCADA edge survivability during transient telecommunication blackout.',
      severity: 'info',
      expectedOutcome: 'Edge substation switches to local autonomous cryptographic ring buffer.',
    },
  ],
};

