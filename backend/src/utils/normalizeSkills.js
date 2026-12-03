/**
 * Normalizes an array of skill strings: trims, lowercases, removes empty items, and deduplicates.
 * @param {string[]} skills
 * @returns {string[]}
 */
export const normalizeSkills = (skills = []) => {
  if (!Array.isArray(skills)) return [];
  return [...new Set(skills.map((s) => String(s).trim().toLowerCase()).filter(Boolean))];
};
