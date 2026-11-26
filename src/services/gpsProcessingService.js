/**
 * DISTRIBUTIVE COVERING — GPS INGESTION, VALIDATION & PREPROCESSING SERVICE
 * Implements 10-step trajectory processing pipeline with Kalman Filtering
 */

// Earth's mean radius in meters
const EARTH_RADIUS_M = 6371000;

/**
 * Calculates great-circle distance between two GPS coordinates using Haversine formula
 * @param {[number, number]} coord1 [lat, lng]
 * @param {[number, number]} coord2 [lat, lng]
 * @returns {number} distance in meters
 */
export function calculateHaversineDistanceM(coord1, coord2) {
  if (!coord1 || !coord2) return 0;
  const [lat1, lon1] = coord1;
  const [lat2, lon2] = coord2;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

/**
 * Calculates forward azimuth heading (0 to 360 degrees) from coord1 to coord2
 */
export function calculateForwardAzimuth(coord1, coord2) {
  if (!coord1 || !coord2) return 0;
  const [lat1, lon1] = coord1.map((deg) => (deg * Math.PI) / 180);
  const [lat2, lon2] = coord2.map((deg) => (deg * Math.PI) / 180);

  const dLon = lon2 - lon1;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

  let brng = (Math.atan2(y, x) * 180) / Math.PI;
  return (brng + 360) % 360;
}

/**
 * 2D Kalman Filter for smoothing noisy GPS latitude/longitude trajectories
 * Adapts measurement covariance R dynamically based on reported horizontal accuracy
 */
export class GPSKalmanFilter {
  constructor({ processNoiseQ = 0.00001, defaultMeasurementNoiseR = 0.0001 } = {}) {
    this.q = processNoiseQ;
    this.r = defaultMeasurementNoiseR;
    this.lat = null;
    this.lng = null;
    this.variance = 1.0;
  }

  filter(lat, lng, accuracyMeters = 5.0) {
    if (this.lat === null || this.lng === null) {
      this.lat = lat;
      this.lng = lng;
      // Convert meter accuracy to rough degrees variance (~111,000m per degree)
      const degAccuracy = accuracyMeters / 111320;
      this.variance = degAccuracy * degAccuracy;
      return { lat, lng, isSmoothed: false };
    }

    // Prediction update
    this.variance += this.q;

    // Measurement update
    const degAccuracy = Math.max(1.0, accuracyMeters) / 111320;
    const r = degAccuracy * degAccuracy;
    const k = this.variance / (this.variance + r);

    this.lat += k * (lat - this.lat);
    this.lng += k * (lng - this.lng);
    this.variance = (1 - k) * this.variance;

    return {
      lat: parseFloat(this.lat.toFixed(6)),
      lng: parseFloat(this.lng.toFixed(6)),
      isSmoothed: true,
    };
  }
}

/**
 * Validates a single incoming GPS event against strict physical constraints
 */
export function validateGPSEvent(event, prevEvent = null) {
  const issues = [];

  if (typeof event.latitude !== 'number' || event.latitude < -90 || event.latitude > 90) {
    issues.push('LATITUDE_OUT_OF_RANGE');
  }
  if (typeof event.longitude !== 'number' || event.longitude < -180 || event.longitude > 180) {
    issues.push('LONGITUDE_OUT_OF_RANGE');
  }

  const timestamp = new Date(event.timestamp).getTime();
  if (isNaN(timestamp) || timestamp < 946684800000 || timestamp > Date.now() + 86400000) {
    issues.push('INVALID_TIMESTAMP');
  }

  const accuracy = event.horizontal_accuracy ?? event.accuracy ?? 5.0;
  if (accuracy > 65.0) {
    issues.push('LOW_GPS_ACCURACY_THRESHOLD_EXCEEDED');
  }

  let isJump = false;
  let isStale = false;
  let isDuplicate = false;
  let dtSec = 0;
  let distMeters = 0;
  let impliedSpeedKmh = event.speed ?? 0;

  if (prevEvent) {
    const prevTime = new Date(prevEvent.timestamp).getTime();
    dtSec = (timestamp - prevTime) / 1000;

    const prevLat = prevEvent.filtered_latitude ?? prevEvent.latitude ?? prevEvent.original_latitude;
    const prevLng = prevEvent.filtered_longitude ?? prevEvent.longitude ?? prevEvent.original_longitude;

    if (dtSec < 0) {
      issues.push('OUT_OF_ORDER_TIMESTAMP');
    } else if (dtSec === 0) {
      if (
        Math.abs(event.latitude - prevLat) < 0.00001 &&
        Math.abs(event.longitude - prevLng) < 0.00001
      ) {
        issues.push('DUPLICATE_GPS_EVENT');
        isDuplicate = true;
      }
    } else {
      distMeters = calculateHaversineDistanceM(
        [prevLat, prevLng],
        [event.latitude, event.longitude]
      );
      impliedSpeedKmh = (distMeters / dtSec) * 3.6;

      // Teleportation / Impossible Jump check (> 160 km/h or > 45 m/s)
      if (impliedSpeedKmh > 160.0 && distMeters > 150) {
        issues.push('IMPOSSIBLE_POSITION_JUMP');
        isJump = true;
      }

      // Stale location check (> 300s dwell without planned waypoint)
      if (dtSec > 300 && distMeters < 5) {
        isStale = true;
      }
    }
  }

  const isValid = issues.filter((i) => i !== 'LOW_GPS_ACCURACY_THRESHOLD_EXCEEDED').length === 0;

  return {
    isValid,
    issues,
    isJump,
    isStale,
    isDuplicate,
    dtSec: Math.max(0, dtSec),
    distMeters,
    impliedSpeedKmh: parseFloat(impliedSpeedKmh.toFixed(1)),
    accuracyMeters: accuracy,
    timestampMs: timestamp,
  };
}

/**
 * Preprocesses an entire batch or sequence of GPS points with Kalman Filtering & jump repair
 */
export function preprocessGPSTrajectory(rawPoints = []) {
  if (!Array.isArray(rawPoints) || rawPoints.length === 0) return [];

  // 1. Chronological Sorting & Sequence Normalization
  const sorted = [...rawPoints].sort((a, b) => {
    const tA = new Date(a.timestamp).getTime();
    const tB = new Date(b.timestamp).getTime();
    return tA - tB;
  });

  const kalman = new GPSKalmanFilter();
  const processedPoints = [];
  let prevValid = null;

  for (let i = 0; i < sorted.length; i++) {
    const raw = sorted[i];
    const validation = validateGPSEvent(raw, prevValid);

    // Skip true duplicates
    if (validation.isDuplicate) continue;

    let filteredLat = raw.latitude;
    let filteredLng = raw.longitude;
    let processingMethod = 'RAW_PASS';

    if (!validation.isJump && validation.isValid) {
      // Apply Kalman filter on structurally sound coordinates
      const smoothed = kalman.filter(raw.latitude, raw.longitude, validation.accuracyMeters);
      filteredLat = smoothed.lat;
      filteredLng = smoothed.lng;
      processingMethod = smoothed.isSmoothed ? 'KALMAN_SMOOTHED' : 'INITIAL_ANCHOR';
    } else if (validation.isJump && prevValid) {
      // Retain raw for auditable compliance, flag processing method as JUMP_FLAGGED
      processingMethod = 'JUMP_CLAMPED';
      filteredLat = prevValid.filtered_latitude;
      filteredLng = prevValid.filtered_longitude;
    }

    const calculatedHeading =
      raw.heading !== undefined && raw.heading !== null
        ? raw.heading
        : prevValid
        ? calculateForwardAzimuth([prevValid.filtered_latitude, prevValid.filtered_longitude], [filteredLat, filteredLng])
        : 0;

    const processed = {
      sequence_number: raw.sequence_number ?? i + 1,
      vehicle_id: raw.vehicle_id,
      shipment_id: raw.shipment_id,
      timestamp: raw.timestamp,
      original_latitude: raw.latitude,
      original_longitude: raw.longitude,
      filtered_latitude: filteredLat,
      filtered_longitude: filteredLng,
      speed_kmh: raw.speed ?? validation.impliedSpeedKmh,
      heading_deg: parseFloat(calculatedHeading.toFixed(1)),
      accuracy_m: validation.accuracyMeters,
      processing_method: processingMethod,
      is_valid: validation.isValid,
      validation_issues: validation.issues,
      distance_from_prev_m: validation.distMeters,
      dt_sec: validation.dtSec,
      is_jump: validation.isJump,
      is_stale: validation.isStale,
    };

    processedPoints.push(processed);
    if (validation.isValid && !validation.isJump) {
      prevValid = processed;
    }
  }

  return processedPoints;
}
