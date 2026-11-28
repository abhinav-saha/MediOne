const CLIENT_ID_PATTERN = /^[A-Za-z0-9_-]{8,100}$/;

/**
 * Authentication is intentionally disabled for the current local prototype.
 * The client ID is only a data-partition key, not a security credential.
 */
export function requireClientId(req, res, next) {
  const suppliedId = req.get("x-client-id");
  const clientId =
    suppliedId || (process.env.NODE_ENV !== "production" ? "local-development-client" : "");

  if (!clientId || !CLIENT_ID_PATTERN.test(clientId)) {
    return res.status(400).json({
      error: {
        code: "CLIENT_ID_REQUIRED",
        message: "Send a valid X-Client-Id header (8–100 letters, numbers, underscores or hyphens).",
      },
    });
  }

  req.clientId = clientId;
  next();
}
