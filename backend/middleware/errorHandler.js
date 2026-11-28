export function errorHandler(err, req, res, next) {
  if (err?.code === 11000) {
    return res.status(409).json({ message: 'You have already submitted this survey' });
  }
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  res.status(status).json({ message: err.message || 'Internal server error' });
}
