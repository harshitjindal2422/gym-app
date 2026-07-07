/**
 * ApiResponse
 * -----------
 * Guarantees every successful response across the entire API — regardless
 * of module/controller — has the exact same envelope shape. This is what
 * lets the Flutter client parse responses with one generic model class.
 *
 * Shape:
 * {
 *   success: true,
 *   statusCode: 200,
 *   message: "...",
 *   data: {...} | [...] | null,
 *   meta: { pagination, filters, ... } | undefined
 * }
 */
class ApiResponse {
  constructor(statusCode, message = 'Success', data = null, meta = undefined) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    if (meta !== undefined) {
      this.meta = meta;
    }
  }

  send(res) {
    return res.status(this.statusCode).json(this);
  }
}

module.exports = ApiResponse;
