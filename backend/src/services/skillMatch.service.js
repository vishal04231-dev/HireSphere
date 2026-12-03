import { normalizeSkills } from '../utils/normalizeSkills.js';

/**
 * Calculates transparent, advisory-only skill overlap between candidate skills and job requirements.
 * @param {string[]} candidateSkills
 * @param {string[]} requiredSkills
 * @returns {{ percentage: number, matchedSkills: string[], missingSkills: string[] }}
 */
export const calculateSkillMatch = (candidateSkills = [], requiredSkills = []) => {
  const normalizedCandidate = normalizeSkills(candidateSkills);
  const normalizedRequired = normalizeSkills(requiredSkills);

  if (normalizedRequired.length === 0) {
    return {
      percentage: 100,
      matchedSkills: [],
      missingSkills: [],
    };
  }

  const candidateSet = new Set(normalizedCandidate);
  const matchedSkills = normalizedRequired.filter((skill) => candidateSet.has(skill));
  const missingSkills = normalizedRequired.filter((skill) => !candidateSet.has(skill));
  const percentage = Math.round((matchedSkills.length / normalizedRequired.length) * 100);

  return {
    percentage,
    matchedSkills,
    missingSkills,
  };
};
