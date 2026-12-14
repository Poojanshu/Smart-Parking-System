
const jwt = require("jsonwebtoken");

function auth(req, res, next) {
    try {
        const header = req.headers.authorization;

        if (!header || !header.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authentication token missing"
            });
        }

        const token = header.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (!decoded || !decoded.id) {
            return res.status(401).json({
                message: "Invalid token. Please login again."
            });
        }

        req.user = {
            id: decoded.id,
            role: decoded.role
        };

        next();

    } catch (error) {
        console.log("Authentication Error:", error.message);

        return res.status(401).json({
            message: "Invalid or expired token. Please login again."
        });
    }
}

module.exports = auth;
