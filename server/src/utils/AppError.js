class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.isAppError = true;
  }
}
module.exports = AppError;
