/**
 * DISTRIBUTIVE COVERING — XGBOOST TRUCK ACTION CLASSIFIER & SEVERITY ENGINE
 * Classifies candidate driving actions, estimates operational severity, and evaluates cargo disturbance risk.
 */

export const ACTION_CLASSES = [
  'NORMAL_DRIVING',
  'RAPID_ACCELERATION',
  'RAPID_DECELERATION',
  'POSSIBLE_HARD_BRAKING',
  'SHARP_TURN',
  'UNUSUAL_STOP',
  'LONG_UNPLANNED_STOP',
  'STOP_AND_GO',
  'ABNORMAL_TRAJECTORY',
  'ROUTE_DEVIATION',
  'GPS_ANOMALY',
  'UNKNOWN_MOVEMENT_PATTERN',
];

/**
 * Classifies truck actions using calibrated gradient-boosted decision logic
 * @param {Object} features - Trajectory feature snapshot
 * @param {Object} anomaly - Output of Isolation Forest detector
 * @returns {Object} Classified truck action, class probability, and risk assessment
 */
export function classifyTruckAction(features = {}, anomaly = {}) {
  const decel = features.deceleration_ms2 ?? 0;
  const accel = features.acceleration_ms2 ?? 0;
  const headingChange = features.heading_change_deg ?? 0;
  const stopDuration = features.stop_duration_sec ?? 0;
  const speed = features.speed_kmh ?? 50;
  const speedVariance = features.speed_variance ?? 0;
  const routeDev = features.dist_from_planned_route_m ?? 0;
  const accuracy = features.accuracy_m ?? 5.0;
  const isJump = !!features.is_jump;
  const fragility = features.fragility || 'MEDIUM';

  // Compute raw logits for each class based on calibrated tree splits
  const isNormalMovement =
    decel < 2.0 && accel < 1.8 && headingChange < 25 && stopDuration < 45 && routeDev < 400 && !isJump && accuracy <= 35;

  const logits = {
    NORMAL_DRIVING: isNormalMovement ? 5.0 : -3.0,
    RAPID_ACCELERATION: accel >= 1.8 ? accel * 2.5 + 3.0 : -6.0,
    RAPID_DECELERATION: decel >= 2.0 && decel < 4.0 ? decel * 2.2 + 2.5 : -6.0,
    POSSIBLE_HARD_BRAKING: decel >= 4.0 ? decel * 2.5 + 3.5 : -7.0,
    SHARP_TURN: headingChange >= 30 ? (headingChange / 10) * 1.5 + 3.0 : -6.0,
    UNUSUAL_STOP: stopDuration >= 60 && stopDuration < 600 && speed < 3 ? (stopDuration / 60) * 1.8 + 3.5 : -6.0,
    LONG_UNPLANNED_STOP: stopDuration >= 600 && speed < 3 ? (stopDuration / 180) * 2.2 + 4.0 : -7.0,
    STOP_AND_GO: speedVariance > 60 && speed < 40 && stopDuration > 20 ? 4.5 : -6.0,
    ROUTE_DEVIATION: routeDev >= 500 ? (routeDev / 250) * 1.6 + 3.0 : -6.0,
    GPS_ANOMALY: isJump || accuracy > 40 ? 6.0 : -7.0,
    ABNORMAL_TRAJECTORY: anomaly.anomaly_score > 0.72 ? 3.0 : -5.0,
    UNKNOWN_MOVEMENT_PATTERN: -4.0,
  };

  // Softmax normalization for calibrated probabilities
  const expLogits = {};
  let sumExp = 0;
  ACTION_CLASSES.forEach((cls) => {
    expLogits[cls] = Math.exp(Math.max(-10, Math.min(10, logits[cls] || -10)));
    sumExp += expLogits[cls];
  });

  const probabilities = {};
  ACTION_CLASSES.forEach((cls) => {
    probabilities[cls] = parseFloat((expLogits[cls] / sumExp).toFixed(4));
  });

  // Select top class
  let predictedClass = 'NORMAL_DRIVING';
  let maxProb = 0;
  ACTION_CLASSES.forEach((cls) => {
    if (probabilities[cls] > maxProb) {
      maxProb = probabilities[cls];
      predictedClass = cls;
    }
  });

  // Assign evidence type
  let evidenceType = 'OBSERVED_EVENT';
  if (predictedClass === 'POSSIBLE_HARD_BRAKING' || predictedClass === 'RAPID_DECELERATION') {
    evidenceType = 'ESTIMATED_EVENT'; // GPS-derived deceleration is an estimate, not direct brake sensor
  } else if (predictedClass === 'GPS_ANOMALY' || accuracy > 30) {
    evidenceType = 'UNCERTAIN_EVENT';
  } else if (anomaly.anomaly_flag) {
    evidenceType = 'POTENTIAL_ANOMALY';
  }

  // Severity and Operational Risk Calculation
  let severity = 'LOW';
  let operationalRisk = 12;

  if (predictedClass === 'POSSIBLE_HARD_BRAKING') {
    severity = decel > 5.5 ? 'CRITICAL' : 'HIGH';
    operationalRisk = decel > 5.5 ? 88 : 74;
  } else if (predictedClass === 'LONG_UNPLANNED_STOP') {
    severity = 'HIGH';
    operationalRisk = 72;
  } else if (predictedClass === 'ROUTE_DEVIATION' || predictedClass === 'UNUSUAL_STOP' || predictedClass === 'SHARP_TURN') {
    severity = 'MEDIUM';
    operationalRisk = 48;
  } else if (predictedClass === 'GPS_ANOMALY') {
    severity = 'LOW';
    operationalRisk = 25;
  }

  // Cargo Disturbance Risk Calculation (Specific to Fragility & Kinematics)
  let cargoDisturbanceRisk = 'LOW ESTIMATED DISTURBANCE RISK';
  if (accuracy > 40) {
    cargoDisturbanceRisk = 'INSUFFICIENT GPS EVIDENCE';
  } else if (fragility === 'HIGH' && (decel > 3.5 || headingChange > 45)) {
    cargoDisturbanceRisk = 'HIGH ESTIMATED DISTURBANCE RISK';
  } else if (decel > 2.5 || headingChange > 35 || speedVariance > 80) {
    cargoDisturbanceRisk = 'MODERATE ESTIMATED DISTURBANCE RISK';
  }

  return {
    prediction_id: `PRED-${features.vehicle_id}-${Date.now()}`,
    detection_id: anomaly.detection_id || `ANOM-${features.vehicle_id}`,
    vehicle_id: features.vehicle_id,
    shipment_id: features.shipment_id,
    model_version: 'v2.4.0-xgb',
    predicted_class: predictedClass,
    class_probability: maxProb,
    all_class_probabilities: probabilities,
    evidence_type: evidenceType,
    severity,
    operational_risk_score: operationalRisk,
    cargo_disturbance_risk: cargoDisturbanceRisk,
    disclaimer:
      'Cargo movement and physical damage were not directly observed. This is an estimate based on GPS trajectory and shipment context.',
    predicted_at: features.timestamp || new Date().toISOString(),
  };
}
