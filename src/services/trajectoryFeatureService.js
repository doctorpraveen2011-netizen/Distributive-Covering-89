/**
 * DISTRIBUTIVE COVERING — TRAJECTORY FEATURE ENGINEERING SERVICE
 * Generates comprehensive time-windowed movement, route, historical, and shipment context features.
 * Adheres strictly to causal time-horizons (no look-ahead data leakage).
 */

import { calculateHaversineDistanceM } from './gpsProcessingService.js';

/**
 * Computes trajectory features for a point window ending at currentIndex
 * @param {Array<Object>} processedPoints - Preprocessed GPS points
 * @param {number} currentIndex - Index of current point
 * @param {Object} context - Shipment and route context
 */
export function extractTrajectoryFeatures(processedPoints = [], currentIndex = 0, context = {}) {
  if (!processedPoints || processedPoints.length === 0 || currentIndex < 0) {
    return null;
  }

  const currentPoint = processedPoints[currentIndex];
  const windowSize = Math.min(8, currentIndex + 1);
  const windowPoints = processedPoints.slice(currentIndex - windowSize + 1, currentIndex + 1);

  // 1. Movement Features
  const currentSpeed = currentPoint.speed_kmh ?? 0;
  const prevPoint = currentIndex > 0 ? processedPoints[currentIndex - 1] : currentPoint;
  const prevSpeed = prevPoint.speed_kmh ?? currentSpeed;

  const dtSec = Math.max(0.5, currentPoint.dt_sec || 3.0);
  const speedChangeKmh = currentSpeed - prevSpeed;
  const vMs = (currentSpeed * 1000) / 3600;
  const prevVMs = (prevSpeed * 1000) / 3600;
  const accelerationEstimate = parseFloat(((vMs - prevVMs) / dtSec).toFixed(3)); // m/s^2

  const accelerationMs2 = Math.max(0, accelerationEstimate);
  const decelerationMs2 = Math.max(0, -accelerationEstimate);

  // Heading change & Turn angle
  let headingChangeDeg = 0;
  if (currentIndex > 0) {
    let rawDiff = Math.abs((currentPoint.heading_deg ?? 0) - (prevPoint.heading_deg ?? 0));
    if (rawDiff > 180) rawDiff = 360 - rawDiff;
    headingChangeDeg = parseFloat(rawDiff.toFixed(1));
  }

  // Window speed statistics
  const windowSpeeds = windowPoints.map((p) => p.speed_kmh ?? 0);
  const avgSpeedKmh = parseFloat(
    (windowSpeeds.reduce((a, b) => a + b, 0) / windowSpeeds.length).toFixed(1)
  );
  const maxSpeedKmh = Math.max(...windowSpeeds);
  const speedVariance = parseFloat(
    (
      windowSpeeds.reduce((sum, s) => sum + Math.pow(s - avgSpeedKmh, 2), 0) /
      windowSpeeds.length
    ).toFixed(2)
  );

  // Stop vs Movement Duration
  let stopDurationSec = 0;
  let movementDurationSec = 0;
  for (let i = currentIndex; i >= 0; i--) {
    const p = processedPoints[i];
    const dur = Math.max(1, p.dt_sec || 3);
    if ((p.speed_kmh ?? 0) < 3.0) {
      if (movementDurationSec === 0) stopDurationSec += dur;
    } else {
      if (stopDurationSec === 0) movementDurationSec += dur;
    }
    if (stopDurationSec > 0 && movementDurationSec > 0) break;
  }

  // Cumulative distance travelled
  let cumulativeDistMeters = 0;
  for (let i = 1; i <= currentIndex; i++) {
    cumulativeDistMeters += processedPoints[i].distance_from_prev_m || 0;
  }
  const distanceTravelledKm = parseFloat((cumulativeDistMeters / 1000).toFixed(2));

  // 2. Route Features (Point-to-Segment Perpendicular Projection)
  const plannedCorridor = context.plannedRoute || [
    { lat: 18.96, lng: 72.82 },
    { lat: 19.03, lng: 73.02 },
    { lat: 18.7885, lng: 73.3426 },
    { lat: 18.75, lng: 73.41 },
    { lat: 18.52, lng: 73.85 },
  ];

  let minDistanceToRouteM = 999999;
  const pCoords = { lat: currentPoint.filtered_latitude, lng: currentPoint.filtered_longitude };

  if (plannedCorridor.length === 1) {
    minDistanceToRouteM = calculateHaversineDistanceM([pCoords.lat, pCoords.lng], [plannedCorridor[0].lat, plannedCorridor[0].lng]);
  } else {
    for (let i = 0; i < plannedCorridor.length - 1; i++) {
      const a = plannedCorridor[i];
      const b = plannedCorridor[i + 1];
      const dx = b.lng - a.lng;
      const dy = b.lat - a.lat;
      const lenSq = dx * dx + dy * dy;
      let t = lenSq > 0 ? ((pCoords.lng - a.lng) * dx + (pCoords.lat - a.lat) * dy) / lenSq : 0;
      t = Math.max(0, Math.min(1, t));
      const projLat = a.lat + t * dy;
      const projLng = a.lng + t * dx;
      const d = calculateHaversineDistanceM([pCoords.lat, pCoords.lng], [projLat, projLng]);
      if (d < minDistanceToRouteM) minDistanceToRouteM = d;
    }
  }
  const distFromPlannedRouteM = parseFloat(minDistanceToRouteM.toFixed(1));

  // Checkpoint & Destination distance
  const destinationCoords = context.destinationCoords || [18.5204, 73.8567]; // Pune default
  const distToDestinationKm = parseFloat(
    (
      calculateHaversineDistanceM(
        [currentPoint.filtered_latitude, currentPoint.filtered_longitude],
        destinationCoords
      ) / 1000
    ).toFixed(1)
  );

  const nextCheckpointCoords = context.nextCheckpointCoords || [18.75, 73.41]; // Lonavala Pass
  const distToNextCheckpointKm = parseFloat(
    (
      calculateHaversineDistanceM(
        [currentPoint.filtered_latitude, currentPoint.filtered_longitude],
        nextCheckpointCoords
      ) / 1000
    ).toFixed(1)
  );

  // 3. Historical Features
  const historical = context.historical || {
    vehicleAnomalyFreq: 0.04,
    carrierReliability: 0.94,
    similarRouteFailureRate: 0.08,
    previousHardBrakes: 1,
    previousSharpTurns: 0,
    previousUnusualStops: 0,
  };

  // 4. Shipment Context
  const shipment = context.shipment || {
    id: currentPoint.shipment_id || 'SHP-1025',
    fragility: 'HIGH', // 'HIGH', 'MEDIUM', 'LOW'
    isPerishable: true,
    priority: 'P1 Urgent',
    declaredHandling: 'Cryogenic cold-chain (18.0°C) with zero-tilt requirements',
  };

  return {
    feature_id: `FEAT-${currentPoint.vehicle_id}-${Date.now()}-${currentIndex}`,
    vehicle_id: currentPoint.vehicle_id,
    shipment_id: currentPoint.shipment_id,
    timestamp: currentPoint.timestamp,
    sampling_interval_sec: dtSec,

    // Movement
    speed_kmh: currentSpeed,
    speed_change_kmh: speedChangeKmh,
    acceleration_ms2: accelerationMs2,
    deceleration_ms2: decelerationMs2,
    heading_change_deg: headingChangeDeg,
    turn_angle_deg: headingChangeDeg,
    avg_speed_kmh: avgSpeedKmh,
    max_speed_kmh: maxSpeedKmh,
    speed_variance: speedVariance,
    stop_duration_sec: stopDurationSec,
    movement_duration_sec: movementDurationSec,
    distance_travelled_km: distanceTravelledKm,

    // Route
    dist_from_planned_route_m: distFromPlannedRouteM,
    route_deviation_duration_sec: distFromPlannedRouteM > 800 ? stopDurationSec + movementDurationSec : 0,
    dist_to_next_checkpoint_km: distToNextCheckpointKm,
    dist_to_destination_km: distToDestinationKm,
    remaining_route_km: distToDestinationKm,
    road_context: distFromPlannedRouteM > 1200 ? 'RURAL_OFF_ROUTE' : 'EXPRESSWAY_CORRIDOR',

    // Quality
    accuracy_m: currentPoint.accuracy_m || 5.0,
    is_jump: !!currentPoint.is_jump,
    is_stale: !!currentPoint.is_stale,

    // Historical
    vehicle_historical_anomaly_freq: historical.vehicleAnomalyFreq,
    carrier_reliability_score: historical.carrierReliability,
    similar_route_failure_rate: historical.similarRouteFailureRate,
    previous_hard_brakes: historical.previousHardBrakes,
    previous_sharp_turns: historical.previousSharpTurns,
    previous_unusual_stops: historical.previousUnusualStops,

    // Context
    fragility: shipment.fragility,
    is_perishable: shipment.isPerishable,
    handling_priority: shipment.priority,
    declared_handling_reqs: shipment.declaredHandling,
  };
}
