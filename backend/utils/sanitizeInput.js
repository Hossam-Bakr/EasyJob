const xssFilters = require("xss-filters");

const RICH_TEXT_FIELDS = new Set(["requirements"]);

const DANGEROUS_TAGS =
  /<\/?(?:script|iframe|object|embed|form|input|button|textarea|select|link|meta|base|svg|math|style)[^>]*>/gi;

const sanitizeRichText = (value) => {
  if (typeof value !== "string") {
    return value;
  }

  return value
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(DANGEROUS_TAGS, "")
    .replace(/\s(on\w+|srcdoc)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi, "")
    .trim();
};

const sanitizeValue = (value, key) => {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, key));
  }

  if (value && typeof value === "object") {
    return Object.keys(value).reduce((acc, childKey) => {
      acc[childKey] = sanitizeValue(value[childKey], childKey);
      return acc;
    }, {});
  }

  if (typeof value !== "string") {
    return value;
  }

  if (RICH_TEXT_FIELDS.has(key)) {
    return sanitizeRichText(value);
  }

  return xssFilters.inHTMLData(value).trim();
};

const sanitizeRequest = (req, res, next) => {
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  if (req.query) {
    req.query = sanitizeValue(req.query);
  }
  if (req.params) {
    req.params = sanitizeValue(req.params);
  }
  next();
};

module.exports = sanitizeRequest;
