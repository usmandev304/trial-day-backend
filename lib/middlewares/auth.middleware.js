const jwt = require("jsonwebtoken");

const EXCLUDED_PATHS = ["/health", "/"];

module.exports = async (ctx, next) => {
  if (EXCLUDED_PATHS.includes(ctx.path)) {
    return next();
  }

  const clientId = ctx.headers["x-client-id"];
  const authHeader = ctx.headers["authorization"];

  if (!clientId) {
    ctx.status = 400;
    ctx.body = { error: "Missing X-Client-ID header" };
    return;
  }

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    ctx.status = 401;
    ctx.body = { error: "Missing or invalid Authorization header" };
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "supersecret");
    ctx.state.user = payload;
    await next();
  } catch (err) {
    ctx.status = 403;
    ctx.body = { error: "Invalid token" };
  }
};
