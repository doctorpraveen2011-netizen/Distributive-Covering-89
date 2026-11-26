// Authoritative Synthetic Shipments Dataset for DisruptionIQ / Distributive Covering
// Covers 12 major Indian freight corridors with realistic waypoints, telemetry, cold-chain stats, and event logs.

export const SYNTHETIC_SHIPMENTS = [
  {
    id: 'TRK-2940',
    trackingNumber: 'SHP-1026',
    carrier: 'BlueDart Logistics',
    driver: 'Mahesh Verma',
    vehicle: 'GJ-01-CD-2940',
    phone: '+91 98791 00294',
    status: 'In Transit',
    priority: 'P3 Time-Sensitive',
    cargoName: 'Fresh Organic Produce & Cold Dairy',
    startLocation: 'Surat',
    destinationLocation: 'Mumbai Corridor',
    currentWaypoint: 'Vapi toll plaza',
    highwayCallout: 'Telemetry on National Highway 48',
    exitCallout: 'Highway Exits Optimal',
    currentSpeed: '68 km/h',
    speedNum: 68,
    engineTemp: '24.1°C',
    cargoTemp: '4.2°C',
    cargoTempStatus: 'Optimal',
    humidity: '45.2%',
    etaText: '4h 10m (On Schedule)',
    lastUpdate: '3m ago (Live Telemetry Connected)',
    progressPct: 72,
    warningsCount: 0,
    geofenceStatus: 'On Track',
    routeCoords: [
      [21.1702, 72.8311], // Surat Central Bay
      [20.9500, 72.9200], // Navsari NH-48
      [20.6100, 72.9300], // Valsad Bypass
      [20.3700, 72.9100], // Vapi toll plaza (Current Checkpoint)
      [20.1500, 72.9000], // Bhilad Border
      [19.8200, 72.8800], // Manor / Palghar Junction
      [19.3800, 72.8500], // Vasai Creek Bridge
      [19.2400, 72.8600], // Dahisar Toll
      [19.0760, 72.8777], // Mumbai Freight Corridor
    ],
    currentPos: [20.3700, 72.9100],
    eventLogs: [
      { time: '02:14 PM', title: 'Vapi Toll Crossed (Lane 4 RFID)', status: 'normal' },
      { time: '01:30 PM', title: 'Speed alert (84km/h) resolved', status: 'alert' },
      { time: '12:45 PM', title: 'Route initiated from Surat warehouse', status: 'normal' },
      { time: '12:15 PM', title: 'Cold-chain Reefer locked at 4.0°C', status: 'normal' },
    ],
  },
  {
    id: 'TRK-4587',
    trackingNumber: 'SHP-1025',
    carrier: 'FastLogix Express',
    driver: 'Rajesh Kumar',
    vehicle: 'MH-12-AB-4587',
    phone: '+91 98230 45871',
    status: 'Delayed',
    priority: 'P1 Urgent',
    cargoName: 'Laptop 15" Pro & Urgent Medical Kit',
    startLocation: 'Mumbai Port Hub',
    destinationLocation: 'Pune Viman Nagar',
    currentWaypoint: 'Khopoli Ghat Section',
    highwayCallout: 'Mumbai-Pune Expressway (Khopoli)',
    exitCallout: 'Monsoon Hazard Bypass Calculated',
    currentSpeed: '42 km/h',
    speedNum: 42,
    engineTemp: '28.4°C',
    cargoTemp: '21.4°C',
    cargoTempStatus: 'Optimal',
    humidity: '58.0%',
    etaText: '2h 15m (Revised)',
    lastUpdate: 'Just now (GPS Live)',
    progressPct: 45,
    warningsCount: 1,
    geofenceStatus: 'Monsoon Hazard Bypass',
    routeCoords: [
      [19.0760, 72.8777], // Mumbai Port
      [19.0330, 73.0297], // Navi Mumbai
      [18.9900, 73.1200], // Panvel Toll Plaza
      [18.7885, 73.3426], // Khopoli Ghat (Current)
      [18.7500, 73.4000], // Lonavala Peak
      [18.7300, 73.6800], // Talegaon Chakan Link
      [18.5204, 73.8567], // Pune Viman Nagar
    ],
    currentPos: [18.7885, 73.3426],
    eventLogs: [
      { time: '12:28 PM', title: 'Khopoli Ghat Flash Flooding Detected', status: 'alert' },
      { time: '12:10 PM', title: 'Revised ETA issued (+35m buffer)', status: 'alert' },
      { time: '11:15 AM', title: 'Dispatched from Mumbai Central Bay 3', status: 'normal' },
      { time: '10:45 AM', title: 'Tamper-Proof Manifest Hash generated', status: 'normal' },
    ],
  },
  {
    id: 'TRK-8812',
    trackingNumber: 'SHP-1027',
    carrier: 'Delhivery Secure',
    driver: 'Sunil Yadav',
    vehicle: 'DL-04-EF-8812',
    phone: '+91 98110 88120',
    status: 'In Transit',
    priority: 'P2 High-Value',
    cargoName: 'Smart Watch Series 9 (Secured Vault)',
    startLocation: 'Delhi Fulfillment Hub',
    destinationLocation: 'Noida Sector 62',
    currentWaypoint: 'Yamuna Expressway Mile 48',
    highwayCallout: 'Yamuna Expressway Mile 48 Gate',
    exitCallout: 'High-Value Security Escort Active',
    currentSpeed: '55 km/h',
    speedNum: 55,
    engineTemp: '22.0°C',
    cargoTemp: '20.0°C',
    cargoTempStatus: 'Optimal',
    humidity: '38.5%',
    etaText: '1h 45m (On Schedule)',
    lastUpdate: '1m ago (GPS Satellite)',
    progressPct: 60,
    warningsCount: 0,
    geofenceStatus: 'On Track',
    routeCoords: [
      [28.6139, 77.2090], // Delhi Hub
      [28.5300, 77.2900], // Sarita Vihar
      [28.4000, 77.3100], // Faridabad Flyover
      [28.2500, 77.4000], // Yamuna Expressway Mile 48 (Current)
      [28.4700, 77.5000], // Greater Noida Pari Chowk
      [28.5355, 77.3910], // Noida Sector 62
    ],
    currentPos: [28.2500, 77.4000],
    eventLogs: [
      { time: '01:15 PM', title: 'Yamuna Expressway Toll Passed', status: 'normal' },
      { time: '12:30 PM', title: 'High-Value Vault Lock Verified', status: 'normal' },
      { time: '11:50 AM', title: 'Dispatched from Kapashera Hub', status: 'normal' },
    ],
  },
  {
    id: 'TRK-9901',
    trackingNumber: 'SHP-1028',
    carrier: 'FastLogix Critical Ambulance Corridor',
    driver: 'Harpreet Singh',
    vehicle: 'PB-65-GH-9901',
    phone: '+91 98880 99011',
    status: 'Delivered',
    priority: 'Critical Emergency',
    cargoName: 'Emergency Oxygen Sensor Kit',
    startLocation: 'Delhi Hub',
    destinationLocation: 'Mohali Sector 71',
    currentWaypoint: 'Phase 7 Hospital Dropoff',
    highwayCallout: 'NH-44 Green Corridor Expedited',
    exitCallout: 'Hospital Handover Certified',
    currentSpeed: '0 km/h',
    speedNum: 0,
    engineTemp: '19.5°C',
    cargoTemp: '18.2°C',
    cargoTempStatus: 'Cold Chain Verified',
    humidity: '42.0%',
    etaText: 'Delivered (Signed OTP)',
    lastUpdate: 'Handover Certified (SHA-256 Verified)',
    progressPct: 100,
    warningsCount: 0,
    geofenceStatus: 'Destination Cleared',
    routeCoords: [
      [28.6139, 77.2090], // Delhi Hub
      [29.3900, 76.9700], // Panipat Toll
      [29.6900, 76.9900], // Karnal Bypass
      [29.9695, 76.8783], // Kurukshetra
      [30.3782, 76.7767], // Ambala Cantt
      [30.7046, 76.7179], // Mohali Sector 71
    ],
    currentPos: [30.7046, 76.7179],
    eventLogs: [
      { time: '11:05 AM', title: 'Doorstep Handover Complete & Signed', status: 'normal' },
      { time: '10:45 AM', title: 'Mohali Green Corridor cleared', status: 'normal' },
      { time: '09:30 AM', title: 'Priority Siren Escort activated', status: 'normal' },
    ],
  },
  {
    id: 'TRK-5521',
    trackingNumber: 'SHP-1029',
    carrier: 'Ecom Express',
    driver: 'S. Karthik',
    vehicle: 'KA-05-MN-5521',
    phone: '+91 98401 55210',
    status: 'In Transit',
    priority: 'P2 High-Value',
    cargoName: 'Precision Micro-Controllers & Sensors',
    startLocation: 'Bengaluru Peenya Hub',
    destinationLocation: 'Chennai Guindy Depot',
    currentWaypoint: 'Krishnagiri Toll Plaza',
    highwayCallout: 'NH-48 Bengaluru-Chennai Expressway',
    exitCallout: 'Smooth Traffic Flow',
    currentSpeed: '74 km/h',
    speedNum: 74,
    engineTemp: '23.8°C',
    cargoTemp: '23.5°C',
    cargoTempStatus: 'Optimal',
    humidity: '51.0%',
    etaText: '3h 25m (On Schedule)',
    lastUpdate: '4m ago (GPS Satellite)',
    progressPct: 38,
    warningsCount: 0,
    geofenceStatus: 'On Track',
    routeCoords: [
      [13.0285, 77.5195], // Bengaluru Peenya
      [12.8500, 77.6600], // Electronic City
      [12.7400, 77.8200], // Hosur Border Toll
      [12.5186, 78.2137], // Krishnagiri Toll Plaza (Current)
      [12.6800, 78.6200], // Vaniyambadi
      [12.9100, 79.1300], // Vellore Bypass
      [12.8300, 79.7000], // Kanchipuram
      [12.9900, 80.0800], // Sriperumbudur
      [13.0067, 80.2026], // Chennai Guindy Depot
    ],
    currentPos: [12.5186, 78.2137],
    eventLogs: [
      { time: '01:40 PM', title: 'Hosur Border FastTag Toll Cleared', status: 'normal' },
      { time: '12:15 PM', title: 'Departed Peenya Phase 2 Logistics Bay', status: 'normal' },
      { time: '11:30 AM', title: 'Electronic seal hash generated (SHA-256)', status: 'normal' },
    ],
  },
  {
    id: 'TRK-3109',
    trackingNumber: 'SHP-1030',
    carrier: 'BlueDart Heavy Haul',
    driver: 'Praveen Rao',
    vehicle: 'TS-09-UB-3109',
    phone: '+91 94400 31092',
    status: 'Route Deviation',
    priority: 'P3 Time-Sensitive',
    cargoName: 'Automotive CNC Robotic Castings',
    startLocation: 'Hyderabad Aero Hub',
    destinationLocation: 'Pune Chakan MIDC',
    currentWaypoint: 'Solapur Western Bypass',
    highwayCallout: 'NH-65 Hyderabad-Pune Corridor',
    exitCallout: 'Detour for Over-Dimensional Load',
    currentSpeed: '52 km/h',
    speedNum: 52,
    engineTemp: '27.5°C',
    cargoTemp: '26.1°C',
    cargoTempStatus: 'Ambient',
    humidity: '48.2%',
    etaText: '5h 40m (Minor Delay +18m)',
    lastUpdate: '2m ago (AIS-140 GPS)',
    progressPct: 54,
    warningsCount: 1,
    geofenceStatus: 'Approved Detour Zone',
    routeCoords: [
      [17.2403, 78.4294], // Hyderabad Shamshabad
      [17.5200, 78.1100], // Sangareddy NH-65
      [17.7600, 77.1400], // Humnabad Toll
      [17.8400, 76.6200], // Omerga Checkpost
      [17.6599, 75.9064], // Solapur Western Bypass (Current)
      [18.0600, 75.0300], // Indapur
      [18.5200, 73.9800], // Hadapsar Pune
      [18.7562, 73.8580], // Pune Chakan MIDC
    ],
    currentPos: [17.6599, 75.9064],
    eventLogs: [
      { time: '02:05 PM', title: 'Detour via Solapur Ring Road Approved', status: 'alert' },
      { time: '12:50 PM', title: 'Omerga Rest Stop Fuel Check Complete', status: 'normal' },
      { time: '09:15 AM', title: 'Dispatched from Shamshabad Cargo Terminal', status: 'normal' },
    ],
  },
  {
    id: 'TRK-7744',
    trackingNumber: 'SHP-1031',
    carrier: 'FastLogix Express',
    driver: 'Ramesh Patel',
    vehicle: 'GJ-27-RT-7744',
    phone: '+91 98250 77441',
    status: 'In Transit',
    priority: 'P1 Urgent',
    cargoName: 'Fresh Organic Dairy & Thermolabile Vaccines',
    startLocation: 'Ahmedabad GIDC',
    destinationLocation: 'Jaipur Civil Lines',
    currentWaypoint: 'Ajmer Bypass NH-48',
    highwayCallout: 'NH-48 Golden Quadrilateral Corridor',
    exitCallout: 'Reefer Compressor Dual Active',
    currentSpeed: '76 km/h',
    speedNum: 76,
    engineTemp: '25.2°C',
    cargoTemp: '5.8°C',
    cargoTempStatus: 'Cold Chain Optimal',
    humidity: '44.0%',
    etaText: '1h 50m (On Schedule)',
    lastUpdate: 'Just now (GPS Live)',
    progressPct: 81,
    warningsCount: 0,
    geofenceStatus: 'On Track',
    routeCoords: [
      [23.0225, 72.5714], // Ahmedabad
      [23.6000, 72.9700], // Himatnagar
      [24.5854, 73.7125], // Udaipur Bypass
      [25.3400, 74.6300], // Bhilwara
      [26.4499, 74.6399], // Ajmer Bypass (Current)
      [26.5700, 74.8600], // Kishangarh Toll
      [26.9124, 75.7873], // Jaipur Civil Lines
    ],
    currentPos: [26.4499, 74.6399],
    eventLogs: [
      { time: '02:22 PM', title: 'Ajmer Flyover Checkpoint Passed', status: 'normal' },
      { time: '01:10 PM', title: 'Bhilwara Cold-Storage Telemetry Sync', status: 'normal' },
      { time: '07:45 AM', title: 'Reefer temperature locked at 4.0°C', status: 'normal' },
    ],
  },
  {
    id: 'TRK-6610',
    trackingNumber: 'SHP-1032',
    carrier: 'Delhivery Freight',
    driver: 'Amitava Roy',
    vehicle: 'WB-19-JK-6610',
    phone: '+91 98301 66102',
    status: 'In Transit',
    priority: 'P2 High-Value',
    cargoName: 'In-Vitro Clinical Diagnostic Reagents',
    startLocation: 'Kolkata Dankuni Depot',
    destinationLocation: 'Bhubaneswar Master Canteen',
    currentWaypoint: 'Kharagpur NH-16 Interchange',
    highwayCallout: 'NH-16 Eastern Coastal Corridor',
    exitCallout: 'Smooth Coastline Run',
    currentSpeed: '64 km/h',
    speedNum: 64,
    engineTemp: '24.0°C',
    cargoTemp: '22.0°C',
    cargoTempStatus: 'Optimal',
    humidity: '62.5%',
    etaText: '6h 15m (On Schedule)',
    lastUpdate: '5m ago (GPS)',
    progressPct: 28,
    warningsCount: 0,
    geofenceStatus: 'On Track',
    routeCoords: [
      [22.6841, 88.2917], // Dankuni Kolkata
      [22.4200, 87.8700], // Kolaghat Bridge
      [22.3460, 87.2320], // Kharagpur NH-16 (Current)
      [21.9300, 86.7400], // Baleshwar Toll
      [21.0500, 86.4900], // Bhadrak
      [20.4600, 85.8800], // Cuttack
      [20.2961, 85.8245], // Bhubaneswar Master Canteen
    ],
    currentPos: [22.3460, 87.2320],
    eventLogs: [
      { time: '01:55 PM', title: 'Kharagpur Toll Plaza Passed Lane 3', status: 'normal' },
      { time: '12:40 PM', title: 'Rupnarayan River Bridge Transit Complete', status: 'normal' },
      { time: '11:20 AM', title: 'Departed Dankuni Eastern Distribution Centre', status: 'normal' },
    ],
  },
  {
    id: 'TRK-1145',
    trackingNumber: 'SHP-1033',
    carrier: 'SafeXpress Linehaul',
    driver: 'Akhilesh Tiwari',
    vehicle: 'UP-32-BT-1145',
    phone: '+91 94500 11456',
    status: 'In Transit',
    priority: 'P4 Standard',
    cargoName: 'High-Speed Loom Replacement Parts',
    startLocation: 'Lucknow Transport Nagar',
    destinationLocation: 'Varanasi Cantt Logistics Depot',
    currentWaypoint: 'Sultanpur Bypass NH-731',
    highwayCallout: 'Purvanchal Express Feeder NH-731',
    exitCallout: 'Toll Free Flow Active',
    currentSpeed: '70 km/h',
    speedNum: 70,
    engineTemp: '24.8°C',
    cargoTemp: '24.8°C',
    cargoTempStatus: 'Ambient Controlled',
    humidity: '41.0%',
    etaText: '2h 10m (On Schedule)',
    lastUpdate: '2m ago (GPS)',
    progressPct: 65,
    warningsCount: 0,
    geofenceStatus: 'On Track',
    routeCoords: [
      [26.8467, 80.9462], // Lucknow Transport Nagar
      [26.5800, 81.3300], // Haidergarh
      [26.4300, 81.6500], // Jagdishpur Industrial Hub
      [26.2648, 82.0727], // Sultanpur Bypass (Current)
      [25.7500, 82.6800], // Jaunpur Toll
      [25.3176, 82.9739], // Varanasi Cantt
    ],
    currentPos: [26.2648, 82.0727],
    eventLogs: [
      { time: '02:18 PM', title: 'Sultanpur Bypass Checkpoint Passed', status: 'normal' },
      { time: '01:05 PM', title: 'Jagdishpur Industrial Gate crossed', status: 'normal' },
      { time: '11:00 AM', title: 'Manifested & Dispatched from Transport Nagar', status: 'normal' },
    ],
  },
  {
    id: 'TRK-8290',
    trackingNumber: 'SHP-1034',
    carrier: 'Kerala Cargo Line Reefer',
    driver: 'Manoj Nair',
    vehicle: 'KL-07-CF-8290',
    phone: '+91 94470 82901',
    status: 'In Transit',
    priority: 'P1 Urgent',
    cargoName: 'Export Grade Frozen Seafood (-18°C)',
    startLocation: 'Kochi Vallarpadam Port',
    destinationLocation: 'Coimbatore SIDCO Industrial Estate',
    currentWaypoint: 'Palakkad Gap NH-544',
    highwayCallout: 'NH-544 Kochi-Salem Highway (Western Ghats Gap)',
    exitCallout: 'Cryogenic Reefer Active (-18.5°C)',
    currentSpeed: '58 km/h',
    speedNum: 58,
    engineTemp: '26.0°C',
    cargoTemp: '-18.5°C',
    cargoTempStatus: 'Deep Freeze Optimal',
    humidity: '32.0%',
    etaText: '2h 30m (On Schedule)',
    lastUpdate: 'Just now (GPS Live)',
    progressPct: 42,
    warningsCount: 0,
    geofenceStatus: 'On Track',
    routeCoords: [
      [9.9816, 76.2494], // Kochi Port
      [10.1000, 76.3500], // Aluva
      [10.1800, 76.3800], // Angamaly
      [10.5200, 76.2100], // Thrissur Bypass
      [10.6500, 76.3100], // Wadakkanchery / Kuthiran Tunnel
      [10.7867, 76.6548], // Palakkad Gap NH-544 (Current)
      [10.8400, 76.8500], // Walayar Border Toll
      [11.0168, 76.9558], // Coimbatore SIDCO
    ],
    currentPos: [10.7867, 76.6548],
    eventLogs: [
      { time: '02:00 PM', title: 'Palakkad Pass Mountain Grade Ascent Stable', status: 'normal' },
      { time: '01:15 PM', title: 'Kuthiran Tunnel Transit Complete (Smooth)', status: 'normal' },
      { time: '11:30 AM', title: 'Departed Vallarpadam Cold Pier 3', status: 'normal' },
    ],
  },
  {
    id: 'TRK-4322',
    trackingNumber: 'SHP-1035',
    carrier: 'Northeast Highline Express',
    driver: 'Biren Barua',
    vehicle: 'AS-01-EF-4322',
    phone: '+91 94350 43220',
    status: 'In Transit',
    priority: 'Critical Emergency',
    cargoName: 'Life-Saving Antivenoms & Vaccines',
    startLocation: 'Guwahati ISBT Depot',
    destinationLocation: 'Shillong Police Bazar Civil Hospital',
    currentWaypoint: 'Umiam Lake Hill Pass NH-6',
    highwayCallout: 'NH-6 Hill Highway Shillong Corridor',
    exitCallout: 'Mountain Fog Escort Active',
    currentSpeed: '38 km/h',
    speedNum: 38,
    engineTemp: '22.5°C',
    cargoTemp: '3.9°C',
    cargoTempStatus: 'Optimal Cold Box',
    humidity: '78.0%',
    etaText: '45m (Expedited)',
    lastUpdate: '1m ago (Satellite GPS)',
    progressPct: 78,
    warningsCount: 0,
    geofenceStatus: 'On Track',
    routeCoords: [
      [26.1445, 91.7362], // Guwahati ISBT
      [26.1100, 91.8000], // Khanapara Border
      [26.0000, 91.8500], // Byrnihat
      [25.9000, 91.8800], // Nongpoh
      [25.7500, 91.9000], // Umsning Bypass
      [25.6600, 91.9050], // Umiam Lake Curve (Current)
      [25.5788, 91.8933], // Shillong Police Bazar Hospital
    ],
    currentPos: [25.6600, 91.9050],
    eventLogs: [
      { time: '02:25 PM', title: 'Umiam Lake Vista Checkpoint Passed', status: 'normal' },
      { time: '01:30 PM', title: 'Nongpoh Meghalaya Hill Checkpost Cleared', status: 'normal' },
      { time: '12:00 PM', title: 'Emergency Cold-Box Sealed at Guwahati Central', status: 'normal' },
    ],
  },
  {
    id: 'TRK-9150',
    trackingNumber: 'SHP-1036',
    carrier: 'Central Transit Line',
    driver: 'Devendra Bundela',
    vehicle: 'MP-09-GH-9150',
    phone: '+91 94250 91502',
    status: 'In Transit',
    priority: 'P2 High-Value',
    cargoName: 'High-Density Lithium EV Battery Modules',
    startLocation: 'Indore Pithampur SEZ',
    destinationLocation: 'Bhopal MP Nagar Zone II',
    currentWaypoint: 'Dewas Industrial Bypass',
    highwayCallout: 'Indore-Bhopal 4-Lane State Corridor',
    exitCallout: 'Battery Temperature Guard Active',
    currentSpeed: '65 km/h',
    speedNum: 65,
    engineTemp: '23.9°C',
    cargoTemp: '22.9°C',
    cargoTempStatus: 'Regulated Chamber',
    humidity: '36.5%',
    etaText: '2h 45m (On Schedule)',
    lastUpdate: '3m ago (GPS)',
    progressPct: 50,
    warningsCount: 0,
    geofenceStatus: 'On Track',
    routeCoords: [
      [22.6100, 75.6800], // Pithampur SEZ
      [22.7200, 75.8600], // Indore Ring Road Bypass
      [22.9676, 76.0534], // Dewas Industrial Bypass (Current)
      [23.0000, 76.4300], // Sonkatch
      [23.0200, 76.7400], // Ashta Bypass
      [23.2000, 77.0800], // Sehore
      [23.2324, 77.4326], // Bhopal MP Nagar Zone II
    ],
    currentPos: [22.9676, 76.0534],
    eventLogs: [
      { time: '02:10 PM', title: 'Dewas Toll Lane 2 Cleared', status: 'normal' },
      { time: '01:15 PM', title: 'Pithampur Factory Gate 4 Manifest Stamped', status: 'normal' },
      { time: '12:45 PM', title: 'Fire suppression & telemetry telemetry verified', status: 'normal' },
    ],
  },
];

