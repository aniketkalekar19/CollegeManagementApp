function allowRoles(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(Object.assign(new Error("You do not have permission to perform this action"), { statusCode: 403 }));
    }
    next();
  };
}

module.exports = allowRoles;
