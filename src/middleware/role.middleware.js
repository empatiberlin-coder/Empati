function normalizeRole(role) {
  if (role === 'normal') {
    return 'free';
  }

  return role;
}

function authorizeRoles(...allowedRoles) {
  const normalizedAllowedRoles = allowedRoles.map(normalizeRole);

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const userRole = normalizeRole(req.user.role || 'free');

    if (normalizedAllowedRoles.length === 0 || normalizedAllowedRoles.includes(userRole)) {
      return next();
    }

    return res.status(403).json({ message: 'Forbidden' });
  };
}

module.exports = {
  authorizeRoles,
  normalizeRole
};
