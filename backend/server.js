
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

        // TÜM KATEGORİLER
        app.get("/api/categories", async (req, res) => {
            try {
                const result = await db.query(`
            SELECT id, name, blurb
            FROM categories
            WHERE active = TRUE
            ORDER BY sort_order ASC
        `);

                res.json({
                    status: "success",
                    data: result.rows
                });
            } catch (error) {
                console.error("Kategori hatası:", error.message);
                res.status(500).json({
                    status: "error",
                    message: "Kategoriler alınamadı."
                });
            }
        });

        // ÜRÜN LİSTESİ
        app.get("/api/products", async (req, res) => {
            try {
                const { category, search } = req.query;

                const conditions = ["p.active = TRUE"];
                const values = [];

                if (category) {
                    values.push(category);
                    conditions.push(`p.category_id = $${values.length}`);
                }

                if (search) {
                    values.push(`%${search}%`);
                    conditions.push(
                        `(p.name ILIKE $${values.length} OR p.model ILIKE $${values.length})`
                    );
                }

                const result = await db.query(`
            SELECT
                p.*,
                c.name AS category_name
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE ${conditions.join(" AND ")}
            ORDER BY p.popular DESC, p.created_at DESC
        `, values);

                res.json({
                    status: "success",
                    count: result.rowCount,
                    data: result.rows
                });
            } catch (error) {
                console.error("Ürün listeleme hatası:", error.message);
                res.status(500).json({
                    status: "error",
                    message: "Ürünler alınamadı."
                });
            }
        });

        // TEK ÜRÜN DETAYI
        app.get("/api/products/:id", async (req, res) => {
            try {
                const result = await db.query(`
            SELECT p.*, c.name AS category_name
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE p.id = $1 AND p.active = TRUE
        `, [req.params.id]);

                if (result.rowCount === 0) {
                    return res.status(404).json({
                        status: "error",
                        message: "Ürün bulunamadı."
                    });
                }

                res.json({
                    status: "success",
                    data: result.rows[0]
                });
            } catch (error) {
                console.error("Ürün detay hatası:", error.message);
                res.status(500).json({
                    status: "error",
                    message: "Ürün bilgisi alınamadı."
                });
            }
        });

        res.status(503).json({
            status: "error",
            message: "Veritabanına bağlanılamadı."
        });
    }
});

// ==========================================
// KATEGORİ API
// ==========================================

app.get("/api/categories", async (req, res) => {
    try {
        const result = await db.query(`
            SELECT id, name, blurb
            FROM categories
            WHERE active = TRUE
            ORDER BY sort_order ASC
        `);

        res.json({
            status: "success",
            count: result.rowCount,
            data: result.rows
        });
    } catch (error) {
        console.error("Kategori hatası:", error.message);
        res.status(500).json({
            status: "error",
            message: "Kategoriler alınamadı."
        });
    }
});

// ==========================================
// ÜRÜN LİSTELEME API
// ==========================================

app.get("/api/products", async (req, res) => {
    try {
        const { category, search } = req.query;

        const conditions = ["p.active = TRUE"];
        const values = [];

        if (category) {
            values.push(category);
            conditions.push(`p.category_id = $${values.length}`);
        }

        if (search) {
            values.push(`%${search}%`);
            conditions.push(
                `(p.name ILIKE $${values.length} OR p.model ILIKE $${values.length})`
            );
        }

        const result = await db.query(`
            SELECT p.*, c.name AS category_name
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE ${conditions.join(" AND ")}
            ORDER BY p.popular DESC, p.created_at DESC
        `, values);

        res.json({
            status: "success",
            count: result.rowCount,
            data: result.rows
        });

    } catch (error) {
        console.error("Ürün listeleme hatası:", error.message);

        res.status(500).json({
            status: "error",
            message: "Ürünler alınamadı."
        });
    }
});

// ==========================================
// ÜRÜN DETAY API
// ==========================================

app.get("/api/products/:id", async (req, res) => {
    try {
        const result = await db.query(`
            SELECT p.*, c.name AS category_name
            FROM products p
            LEFT JOIN categories c ON c.id = p.category_id
            WHERE p.id = $1 AND p.active = TRUE
        `, [req.params.id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                status: "error",
                message: "Ürün bulunamadı."
            });
        }

        res.json({
            status: "success",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("Ürün detay hatası:", error.message);

        res.status(500).json({
            status: "error",
            message: "Ürün bilgisi alınamadı."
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
