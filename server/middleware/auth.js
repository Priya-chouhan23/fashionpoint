const authenticateToken = (req, res, next) => {
    req.user = { id: 1, email: 'test@test.com' };
    next();
};

module.exports = authenticateToken;
