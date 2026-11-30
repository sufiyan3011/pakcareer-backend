const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB } = require("./config/db");
const { seedAll } = require("./services/seed");
const counselor = require("./services/counselorAI");

if (!process.env.JWT_SECRET) {
    // e.g. on a free host where no secret was set: use a random one for this run.
    // Users simply log in again after a restart.
    process.env.JWT_SECRET = require("crypto").randomBytes(48).toString("hex");
    console.warn("JWT_SECRET not set - using a random secret for this run (logins reset on restart)");
}

const app = express();

// Web dev servers + the Capacitor Android/iOS app origins
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:4173",
    "http://localhost:8081", // React Native app (pakcareer_rn) opened in a browser with `npm run web`
    "http://localhost",
    "https://localhost",
    "capacitor://localhost",
    ...(process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(",").map((s) => s.trim()) : []),
];

app.use(
    cors({
        origin(origin, cb) {
            // allow tools like curl/Postman (no Origin header) and listed origins
            if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
            return cb(null, false);
        },
    })
);
app.use(express.json({ limit: "200kb" }));

app.get("/", (req, res) => {
    res.json({ success: true, message: "Welcome to PakCareer AI Backend!" });
});

app.get("/api/health", (req, res) => {
    res.json({ status: "OK", message: "PakCareer API is running successfully" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/profiles", require("./routes/profileRoutes"));
app.use("/api/assessment", require("./routes/assessmentRoutes"));
app.use("/api/careers", require("./routes/careerRoutes"));
app.use("/api", require("./routes/discoveryRoutes")); // scholarships, institutions, entry-tests, calendar, districts
app.use("/api/roadmaps", require("./routes/roadmapRoutes"));
app.use("/api/reminders", require("./routes/reminderRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));

app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found." });
});

// Express 5 forwards errors from async handlers here
app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "Invalid JSON." });
    }
    if (err.name === "ValidationError") {
        return res.status(400).json({ success: false, message: Object.values(err.errors).map((e) => e.message).join(" ") });
    }
    console.error(err);
    res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
});

const PORT = process.env.PORT || 5000;

async function start() {
    await connectDB();
    const seeded = await seedAll();
    for (const [name, r] of Object.entries(seeded)) if (r.created) console.log(`Seeded ${r.created} ${name}`);
    console.log(counselor.isConfigured()
        ? "AI counselor: Claude API enabled"
        : "AI counselor: ANTHROPIC_API_KEY not set - chatbot will answer from the knowledge base only");

    // listen on all interfaces so a phone on the same Wi-Fi can reach it
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`PakCareer Backend running on port ${PORT}`);
    });
}

start().catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
});
