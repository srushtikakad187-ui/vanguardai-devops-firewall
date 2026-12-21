function requireAdmin(req, res, next) {
  const role = (req.headers["x-user-role"] || "").toUpperCase();
  if (role !== "ADMIN" && role !== "SENIOR_ADMIN") {
    return res.status(403).json({
      success: false,
      message: `Access Denied (403): Role '${role || "GUEST"}' is not authorized to perform privileged security actions.`,
    });
  }
  next();
}

module.exports = { requireAdmin };
