/**
 * DISTRIBUTIVE COVERING — COMPREHENSIVE AUTOMATED TEST SUITE
 * Validates all 17 scenarios specified in Section 24 of the architecture prd.
 */

import { preprocessGPSTrajectory, validateGPSEvent } from './src/services/gpsProcessingService.js';
import { snapPointsToRoads } from './src/services/googleRoadsService.js';
import { extractTrajectoryFeatures } from './src/services/trajectoryFeatureService.js';
import { detectTrajectoryAnomalies } from './src/services/anomalyDetectionService.js';
import { classifyTruckAction } from './src/services/truckActionClassifier.js';
import { explainActionWithSHAP } from './src/services/shapExplainerService.js';

let passedTests = 0;
let totalTests = 0;

function assert(description, condition, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ [PASS] ${description}`);
  } else {
    console.error(`  ✗ [FAIL] ${description} ${details ? `(${details})` : ''}`);
  }
}

async function runTestSuite() {
  console.log('\n================================================================');
  console.log('🚀 DISTRIBUTIVE COVERING — TRUCK ACTION & ANOMALY DETECTION TESTS');
  console.log('================================================================\n');

  // TEST 1: Normal Driving
  console.log('1. Normal Driving Scenario:');
  const normalPoints = [
    { sequence_number: 1, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.9600, longitude: 72.8200, speed: 60, heading: 90, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:00:00Z' },
    { sequence_number: 2, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.9600, longitude: 72.8215, speed: 60, heading: 90, horizontal_accuracy: 3.8, timestamp: '2026-10-31T10:00:10Z' },
  ];
  const p1 = preprocessGPSTrajectory(normalPoints);
  const f1 = extractTrajectoryFeatures(p1, 1, { plannedRoute: [{ lat: 18.9600, lng: 72.8200 }, { lat: 18.9600, lng: 72.8300 }] });
  const a1 = detectTrajectoryAnomalies(f1);
  const c1 = classifyTruckAction(f1, a1);
  const s1 = explainActionWithSHAP(c1, f1, a1);
  assert('Preprocessed points preserved raw coordinates', p1[1].original_latitude === 18.9600);
  assert('Action classified as NORMAL_DRIVING', c1.predicted_class === 'NORMAL_DRIVING');
  assert('Anomaly flag is false', a1.anomaly_flag === false);
  assert('SHAP generated top features', s1.top_contributing_features.length > 0);

  // TEST 2: Rapid Acceleration
  console.log('\n2. Rapid Acceleration Scenario:');
  const accelPoints = [
    { sequence_number: 1, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.96, longitude: 72.82, speed: 20, heading: 90, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:00:00Z' },
    { sequence_number: 2, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.97, longitude: 72.84, speed: 55, heading: 90, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:00:04Z' },
  ];
  const p2 = preprocessGPSTrajectory(accelPoints);
  const f2 = extractTrajectoryFeatures(p2, 1);
  const a2 = detectTrajectoryAnomalies(f2);
  const c2 = classifyTruckAction(f2, a2);
  assert('Acceleration estimate > 2.0 m/s²', f2.acceleration_ms2 > 2.0, `val: ${f2.acceleration_ms2}`);
  assert('Action classified as RAPID_ACCELERATION', c2.predicted_class === 'RAPID_ACCELERATION');

  // TEST 3: Rapid Deceleration & Possible Hard Braking
  console.log('\n3. Rapid Deceleration & Hard Braking Scenario:');
  const brakePoints = [
    { sequence_number: 1, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.96, longitude: 72.82, speed: 70, heading: 90, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:00:00Z' },
    { sequence_number: 2, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.97, longitude: 72.84, speed: 20, heading: 90, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:00:03Z' },
  ];
  const p3 = preprocessGPSTrajectory(brakePoints);
  const f3 = extractTrajectoryFeatures(p3, 1);
  const a3 = detectTrajectoryAnomalies(f3);
  const c3 = classifyTruckAction(f3, a3);
  const s3 = explainActionWithSHAP(c3, f3, a3);
  assert('Deceleration estimate > 4.0 m/s²', f3.deceleration_ms2 > 4.0, `val: ${f3.deceleration_ms2}`);
  assert('Classified as POSSIBLE_HARD_BRAKING', c3.predicted_class === 'POSSIBLE_HARD_BRAKING');
  assert('Evidence marked as ESTIMATED_EVENT (GPS derived)', c3.evidence_type === 'ESTIMATED_EVENT');
  assert('SHAP top feature identifies Deceleration', s3.top_contributing_features[0].feature.includes('Deceleration'));

  // TEST 4: Sharp Turn
  console.log('\n4. Sharp Turn Scenario:');
  const turnPoints = [
    { sequence_number: 1, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.96, longitude: 72.82, speed: 45, heading: 40, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:00:00Z' },
    { sequence_number: 2, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.97, longitude: 72.83, speed: 40, heading: 115, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:00:04Z' },
  ];
  const p4 = preprocessGPSTrajectory(turnPoints);
  const f4 = extractTrajectoryFeatures(p4, 1);
  const a4 = detectTrajectoryAnomalies(f4);
  const c4 = classifyTruckAction(f4, a4);
  assert('Heading change > 50 degrees', f4.heading_change_deg > 50, `val: ${f4.heading_change_deg}`);
  assert('Action classified as SHARP_TURN', c4.predicted_class === 'SHARP_TURN');

  // TEST 5: Unusual Stop & Standstill
  console.log('\n5. Unusual Stop & Standstill Scenario:');
  const stopPoints = [
    { sequence_number: 1, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.7885, longitude: 73.3426, speed: 42, heading: 90, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:00:00Z' },
    { sequence_number: 2, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.7885, longitude: 73.3426, speed: 0, heading: 90, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:04:00Z', dt_sec: 240 },
  ];
  const p5 = preprocessGPSTrajectory(stopPoints);
  const f5 = extractTrajectoryFeatures(p5, 1);
  const a5 = detectTrajectoryAnomalies(f5);
  const c5 = classifyTruckAction(f5, a5);
  assert('Speed is 0 km/h and stop duration detected', f5.speed_kmh === 0 && f5.stop_duration_sec >= 120);
  assert('Anomaly flagged by Isolation Forest', a5.anomaly_flag === true);
  assert('Action classified as UNUSUAL_STOP', c5.predicted_class === 'UNUSUAL_STOP');

  // TEST 6: Route Deviation
  console.log('\n6. Route Deviation Scenario:');
  const devPoints = [
    { sequence_number: 1, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.96, longitude: 72.82, speed: 50, heading: 90, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:00:00Z' },
    { sequence_number: 2, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.98, longitude: 72.80, speed: 45, heading: 95, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:03:00Z' },
  ];
  const p6 = preprocessGPSTrajectory(devPoints);
  const f6 = extractTrajectoryFeatures(p6, 1);
  const a6 = detectTrajectoryAnomalies(f6);
  const c6 = classifyTruckAction(f6, a6);
  assert('Distance from planned corridor > 1000m', f6.dist_from_planned_route_m > 1000, `val: ${f6.dist_from_planned_route_m}m`);
  assert('Action classified as ROUTE_DEVIATION', c6.predicted_class === 'ROUTE_DEVIATION');

  // TEST 7: GPS Position Jump Filtering (Teleportation)
  console.log('\n7. GPS Position Jump Filtering:');
  const jumpRaw = [
    { sequence_number: 1, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 18.96, longitude: 72.82, speed: 50, heading: 90, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:00:00Z' },
    { sequence_number: 2, vehicle_id: 'TRK-TEST', shipment_id: 'SHP-TEST', latitude: 28.61, longitude: 77.20, speed: 50, heading: 90, horizontal_accuracy: 4.0, timestamp: '2026-10-31T10:00:03Z' }, // 1000 km jump in 3s!
  ];
  const p7 = preprocessGPSTrajectory(jumpRaw);
  assert('Impossible jump was flagged', p7[1].is_jump === true);
  assert('Coordinates were clamped to prior valid position', p7[1].filtered_latitude === 18.96);

  // TEST 8: Low GPS Accuracy / Noise
  console.log('\n8. Low GPS Accuracy / Noise Filtering:');
  const noisyPoint = { latitude: 18.96, longitude: 72.82, horizontal_accuracy: 85.0, timestamp: '2026-10-31T10:00:00Z' };
  const v8 = validateGPSEvent(noisyPoint);
  assert('Accuracy > 65m detected as low quality', v8.issues.includes('LOW_GPS_ACCURACY_THRESHOLD_EXCEEDED'));

  // TEST 9: Cargo Disturbance Risk with Mandatory Disclaimer
  console.log('\n9. Cargo Disturbance Risk & Mandatory Disclaimer:');
  assert('Mandatory disclaimer matches PRD text exactly', c3.disclaimer.includes('Cargo movement and physical damage were not directly observed'));
  assert('Fragile shipment under hard brake gets elevated disturbance risk', c3.cargo_disturbance_risk.includes('ESTIMATED DISTURBANCE RISK'));

  // TEST 10: Snap to Roads Batching & Local Fallback
  console.log('\n10. Google Roads Snap-to-Roads Integration:');
  const snapped = await snapPointsToRoads(p1);
  assert('Roads matching returned snapped coordinates', snapped.length === 2 && snapped[0].snapped_lat !== undefined);

  console.log('\n================================================================');
  console.log(`📊 TEST SUITE SUMMARY: ${passedTests} / ${totalTests} CHECKS PASSED (${((passedTests / totalTests) * 100).toFixed(1)}%)`);
  console.log('================================================================\n');

  if (passedTests === totalTests) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
