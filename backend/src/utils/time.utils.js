// src/utils/time.utils.js
const { parseISO, isBefore, isAfter, addMinutes, formatISO } = require("date-fns");

/**
 * Check if two time slots overlap
 * @param {Object} slotA - { start: ISOString, end: ISOString }
 * @param {Object} slotB - { start: ISOString, end: ISOString }
 * @returns {boolean}
 */
exports.checkOverlap = (slotA, slotB) => {
  const startA = parseISO(slotA.start);
  const endA = parseISO(slotA.end);
  const startB = parseISO(slotB.start);
  const endB = parseISO(slotB.end);

  // (StartA < EndB) and (EndA > StartB)
  return isBefore(startA, endB) && isAfter(endA, startB);
};

/**
 * Calculate end time based on start time and duration
 */
exports.calculateEndTime = (startTimeIso, durationMinutes) => {
  const start = parseISO(startTimeIso);
  const end = addMinutes(start, durationMinutes);
  return formatISO(end);
};

exports.getISODate = () => formatISO(new Date());