export function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function badRequest(res, message) {
  return res.status(400).json({ message });
}
