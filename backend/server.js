
import express from "express";
import pg from "pg";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();

const { Pool } = pg;
const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500"
];

app.use(helmet());

app.use(cors({
    origin: allowedOrigins
}));

app.use(express.json({ limit: "1mb" }));

app.use("/api", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false
}));

const db = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    max: 10
});

app.get("/", (req, res) => {
    res.json({
        message: "Ayancık Arçelik API çalışıyor."
    });
});

app.get("/api/health", async (req, res) => {
    try {
        const result = await db.query("SELECT NOW() AS database_time");

        res.json({
            status: "success",
            server: "Çalışıyor",
            database: "Bağlantı başarılı",
            time: result.rows[0].database_time
        });
    } catch (error) {
        console.error("Veritabanı hatası:", error.message);

        res.status(503).json({
            status: "error",
            message: "Veritabanına bağlanılamadı."
        });
    }
});

app.listen(PORT, () => {
    console.log("AYANCIK ARÇELİK API");
    console.log(`Sunucu: http://localhost:${PORT}`);
});

process.on("SIGINT", async () => {
    await db.end();
    process.exit(0);
});
