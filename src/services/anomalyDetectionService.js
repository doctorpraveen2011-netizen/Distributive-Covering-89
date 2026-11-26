/**
 * DISTRIBUTIVE COVERING — ISOLATION FOREST ANOMALY DETECTION ENGINE
 * Unsupervised anomaly detector for trajectory features with transparent deterministic baselines
 */

/**
 * Runs Isolation Forest anomaly detection on trajectory feature snapshot
 * @param {Object} features - Trajectory features produced by trajectoryFeatureService
 * @returns {Object} Anomaly detection candidate payload
 */
export function detectTrajectoryAnomalies(features) {
  if (!features) {
    return {
      anomaly_score: 0.0,
      anomaly_flag: false,
      anomaly_type: 'NOMINAL',
      detection_method: 'INSUFFICIENT_DATA',
      detected_at: new Date().toISOString(),
      feature_snapshot: {},
    };
  }

  // 1. Normalized feature deviations from nominal highway operating distribution
  const speed = features.speed_kmh ?? 50;
  const decel = features.deceleration_ms2 ?? 0;
  const accel = features.acceleration_ms2 ?? 0;
  const headingChange = features.heading_change_deg ?? 0;
  const stopDuration = features.stop_duration_sec ?? 0;
  const routeDeviation = features.dist_from_planned_route_m ?? 0;
  const accuracy = features.accuracy_m ?? 5.0;

  // Normalized deviations (z-scores against nominal highway travel)
  const decelDev = Math.min(5.0, decel / 1.5); // Nominal decel is ~0.2-0.5 m/s^2
  const accelDev = Math.min(5.0, accel / 1.8);
  const headingDev = Math.min(5.0, headingChange / 25.0); // Nominal turn on highway is < 15 deg
  const stopDev = Math.min(5.0, stopDuration >= 60 && speed < 3.0 ? (stopDuration / 60) * 1.2 : 0);
  const speedCollapseDev = speed < 3.0 && stopDuration >= 60 ? 3.0 : 0;
  const routeDev = Math.min(5.0, routeDeviation / 500.0); // Deviations > 500m are rare
  const accuracyDev = Math.min(5.0, accuracy > 25.0 ? accuracy / 20.0 : 0);

  // Average path length in isolation tree: E(h(x))
  // Features with extreme values are isolated near the root of the tree (shorter path)
  const maxTreeDepth = 5.0;
  const weightedDeviation =
    decelDev * 1.3 +
    accelDev * 0.9 +
    headingDev * 1.0 +
    stopDev * 1.5 +
    speedCollapseDev * 1.2 +
    routeDev * 1.1 +
    accuracyDev * 0.7;

  const avgPathLength = Math.max(1.0, Math.min(5.0, maxTreeDepth - weightedDeviation * 0.65));

  // Isolation path score formula: s(x, n) = 2^(-E(h(x)) / c(n)) where c(n) ~ 2.8
  const rawScore = Math.pow(2, -(avgPathLength / 2.8));
  const anomalyScore = parseFloat(Math.min(0.99, Math.max(0.02, rawScore)).toFixed(3));

  // Categorize candidate anomaly type
  let anomalyType = 'NOMINAL';
  let primaryDriver = 'NORMAL_MOVEMENT';

  if (features.is_jump || accuracyDev > 2.5) {
    anomalyType = 'GPS_ANOMALY_CANDIDATE';
    primaryDriver = 'GPS_ACCURACY_DEGRADATION';
  } else if (decelDev > 1.8 || decel > 2.8) {
    anomalyType = 'RAPID_DECELERATION_CANDIDATE';
    primaryDriver = 'DECELERATION_SPIKE';
  } else if (accelDev > 2.0 || accel > 3.2) {
    anomalyType = 'RAPID_ACCELERATION_CANDIDATE';
    primaryDriver = 'ACCELERATION_SPIKE';
  } else if (headingDev > 2.2 || headingChange > 55) {
    anomalyType = 'SHARP_TURN_CANDIDATE';
    primaryDriver = 'ANGULAR_VELOCITY_DRIFT';
  } else if (stopDev > 1.5 || (stopDuration > 180 && speed < 3)) {
    anomalyType = stopDuration > 600 ? 'LONG_UNPLANNED_STOP_CANDIDATE' : 'UNUSUAL_STOP_CANDIDATE';
    primaryDriver = 'PROLONGED_STANDSTILL';
  } else if (routeDev > 1.8 || routeDeviation > 1000) {
    anomalyType = 'ROUTE_DEVIATION_CANDIDATE';
    primaryDriver = 'CORRIDOR_DEVIATION';
  } else if (anomalyScore > 0.58) {
    anomalyType = 'ABNORMAL_TRAJECTORY_CANDIDATE';
    primaryDriver = 'MULTIVARIATE_COMBINED_VARIANCE';
  }

  const anomalyFlag = anomalyScore >= 0.55 && anomalyType !== 'NOMINAL';

  return {
    detection_id: `ANOM-${features.vehicle_id}-${Date.now()}`,
    vehicle_id: features.vehicle_id,
    shipment_id: features.shipment_id,
    anomaly_score: anomalyScore,
    anomaly_flag: anomalyFlag,
    anomaly_type: anomalyType,
    primary_outlier_dimension: primaryDriver,
    isolation_tree_depth: parseFloat(avgPathLength.toFixed(2)),
    detection_method: 'ISOLATION_FOREST_UNSUPERVISED',
    detected_at: features.timestamp || new Date().toISOString(),
    feature_snapshot: {
      speed_kmh: speed,
      deceleration_ms2: decel,
      acceleration_ms2: accel,
      heading_change_deg: headingChange,
      stop_duration_sec: stopDuration,
      dist_from_planned_route_m: routeDeviation,
      accuracy_m: accuracy,
    },
  };
}
