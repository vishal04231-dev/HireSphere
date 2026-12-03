/**
 * Standardized API response wrapper matching AGENTS.md contract:
 * { success: true, message: "...", data: ..., pagination: ... }
 */
class ApiResponse {
  /**
   * @param {number} statusCode - HTTP status code
   * @param {*} data - Response payload
   * @param {string} message - Human-readable success message
   * @param {object|null} pagination - Optional pagination metadata
   */
  constructor(statusCode, data, message = 'Success', pagination = undefined) {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
    if (pagination !== undefined) {
      this.pagination = pagination;
    }
  }
}

export default ApiResponse;
