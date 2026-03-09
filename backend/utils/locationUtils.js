/**
 * Calculate distance between two coordinates using Haversine formula
 * @param {number} lat1 - Latitude of first point
 * @param {number} lon1 - Longitude of first point
 * @param {number} lat2 - Latitude of second point
 * @param {number} lon2 - Longitude of second point
 * @returns {number} Distance in meters
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const distance = R * c; // Distance in meters
  return distance;
};

/**
 * Check if user is within office location
 * @param {number} userLat - User's latitude
 * @param {number} userLon - User's longitude
 * @returns {Object} { isWithinRange: boolean, distance: number, message: string }
 */
export const validateOfficeLocation = (userLat, userLon) => {
  const officeLat = parseFloat(process.env.OFFICE_LATITUDE);
  const officeLon = parseFloat(process.env.OFFICE_LONGITUDE);
  const allowedRadius = parseFloat(process.env.OFFICE_RADIUS_METERS || 500);

  if (!officeLat || !officeLon) {
    return {
      isWithinRange: true, // If office location not configured, allow attendance
      distance: 0,
      message: 'Office location not configured',
    };
  }

  const distance = calculateDistance(userLat, userLon, officeLat, officeLon);
  const isWithinRange = distance <= allowedRadius;

  return {
    isWithinRange,
    distance: Math.round(distance),
    message: isWithinRange
      ? `Within office premises (${Math.round(distance)}m from office)`
      : `Outside office premises (${Math.round(distance)}m from office, allowed: ${allowedRadius}m)`,
  };
};

/**
 * Get office location details
 * @returns {Object} Office location information
 */
export const getOfficeLocation = () => {
  return {
    latitude: parseFloat(process.env.OFFICE_LATITUDE),
    longitude: parseFloat(process.env.OFFICE_LONGITUDE),
    name: process.env.OFFICE_NAME || 'Office',
    address: process.env.OFFICE_ADDRESS || '',
    radiusMeters: parseFloat(process.env.OFFICE_RADIUS_METERS || 500),
  };
};
