// Reads the "X-Client-Id" header the front end sends -> req.clientId
function requireClientId(req, res, next) {
  const id = String(req.get("X-Client-Id") || "");
  if (!/^[a-zA-Z0-9-]{8,64}$/.test(id)) return res.status(400).json({ message: "Missing client id" });
  req.clientId = id;
  next();
}

module.exports = requireClientId;
