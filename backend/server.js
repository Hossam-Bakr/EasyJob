const path = require("path");
const fs = require("fs");
const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const helmet = require("helmet");
const sanitizeRequest = require("./utils/sanitizeInput");
const hpp = require("hpp");
const loadEnv = require("./config/loadEnv");

loadEnv();

["uploads", "uploads/users", "uploads/companies", "uploads/admin"].forEach(
  (dir) => {
    fs.mkdirSync(path.join(__dirname, dir), { recursive: true });
  }
);

const ApiError = require("./utils/ApiError");
const globalErrorHandler = require("./controllers/errorController");
const sequelize = require("./config/database");
const mountRoutes = require("./routes");
const defineDBRelationships = require("./models/modelsRelationships");
const session = require("express-session");
const passport = require("passport");
require("./utils/Passport");

const app = express();
app.set("trust proxy", 1);

const normalizeOrigin = (origin) => origin.trim().replace(/\/$/, "");

const allowedOrigins = new Set(
  [
    process.env.CLIENT_URL,
    process.env.CORS_ORIGINS,
    "http://localhost:3001",
    "http://127.0.0.1:3001",
  ]
    .filter(Boolean)
    .flatMap((value) => value.split(","))
    .map(normalizeOrigin)
);

const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.has(normalizeOrigin(origin))) {
      return callback(null, true);
    }

    return callback(null, false);
  },
  credentials: true,
};

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(
  session({
    secret: process.env.SESSION_SECRET || process.env.JWT_SECRET || "easyJob",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

// limit requests from same IP
const limiter = rateLimit({
  max: 1000,
  windowMs: 15 * 60 * 1000,
  message: "Too many requests from this IP, please try again later.",
});
app.use("/api", limiter);

// app.use(express.json());
app.use((req, res, next) => {
  if (req.originalUrl === "/api/v1/subscriptions/webhook") {
    next();
  } else {
    express.json()(req, res, next);
  }
});
app.use(express.static(path.join(__dirname, "uploads")));

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}
// Data sanitization against XSS. Job requirements keep safe TinyMCE HTML.
app.use(sanitizeRequest);

// Prevent parameter pollution:
app.use(
  hpp({
    whitelist: ["keywords"],
  })
);

app.use(compression());

mountRoutes(app);

process.on("uncaughtException", (err) => {
  console.log("UNCAUGHT EXCEPTION! 💥 Shutting down...");
  console.log(err.name, err.message);
  process.exit(1);
});

app.all("*", (req, res, next) => {
  next(new ApiError(`Can't find ${req.originalUrl} on this server!`, 404));
});

app.use(globalErrorHandler);

let server;

process.on("unhandledRejection", (err) => {
  console.log("UNHANDLED REJECTION! 💥 Shutting down...");
  console.log(err.name, err.message);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

defineDBRelationships();

const PORT = process.env.PORT || 3000;

sequelize
  .sync()
  // .sync({ force: true })
  .then(() => {
    server = app.listen(PORT, () => {
      console.log(`App running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Unable to connect to the database:\n", error);
  });

module.exports = app;
