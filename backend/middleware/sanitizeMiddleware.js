/**
 * NoSQL Injection Protection
 * Strips MongoDB operator keys ($where, $gt, $ne etc.) from
 * req.body, req.query and req.params so attackers cannot
 * inject query operators through user input.
 */
const sanitize = (obj) => {
  if (obj && typeof obj === "object") {
    for (const key of Object.keys(obj)) {
      if (key.startsWith("$")) {
        delete obj[key];
      } else {
        sanitize(obj[key]);
      }
    }
  }
  return obj;
};

export const sanitizeInput = (req, res, next) => {
  req.body = sanitize(req.body);
  req.query = sanitize(req.query);
  req.params = sanitize(req.params);
  next();
};
