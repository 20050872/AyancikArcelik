
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const db = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

// Yalnızca resmî Arçelik sayfalarında doğrulanan ürünler.
// Bilinmeyen ürün kodları, fiyatlar ve görsel URL'leri uydurulmaz.
const products = [
    {
        id: "arcelik-283616-ei",
        model: "283616 EI",
        name: "Yapay Zeka Teknolojili Alttan Donduruculu Buzdolabı",
        category_id: "buzdolabi",
        official_url: "https://www.arcelik.com.tr/alttan-donduruculu-buzdolabi/283616-ei-buzdolabi",
        capacity: "615 L",
        energy: "C",
        summary: "Aerofresh soğutma teknolojisi ve yapay zeka özellikli alttan donduruculu buzdolabı.",
        features: [
            "615 litre toplam hacim",
            "No Frost soğutma",
            "Yapay zeka teknolojisi",
            "ProSmart Inverter kompresör",
            "FullFresh+ teknolojisi",
            "VitaminZone teknolojisi"
        ],
        specs: [
            ["Model", "283616 EI"],
            ["Toplam hacim", "615 L"],
            ["Enerji sınıfı", "C"],
            ["Soğutma sistemi", "No Frost"],
            ["Dondurucu yeri", "Altta"],
            ["Ses seviyesi", "34 dBA"]
        ]
    },
    {
        id: "arcelik-10122-superwash",
        model: "10122 SuperWash",
        name: "SuperWash Teknolojili 10 Kg Çamaşır Makinesi",
        category_id: "camasir",
        official_url: "https://www.arcelik.com.tr/10-kg-camasir-makinesi/10122-superwash-teknolojili-camasir-makinesi",
        capacity: "10 kg",
        energy: "A",
        wifi: true,
        summary: "SuperWash teknolojisi, ProSmart Inverter motor ve Wi-Fi bağlantısına sahip çamaşır makinesi.",
        features: [
            "10 kg yıkama kapasitesi",
            "1200 rpm maksimum sıkma devri",
            "15 program",
            "SuperWash teknolojisi",
            "ProSmart Inverter motor",
            "Wi-Fi bağlantısı",
            "Buhar Terapi"
        ],
        specs: [
            ["Model", "10122 SuperWash"],
            ["Kapasite", "10 kg"],
            ["Enerji sınıfı", "A"],
            ["Maksimum sıkma devri", "1200 rpm"],
            ["Program sayısı", "15"],
            ["Wi-Fi", "Var"],
            ["Motor", "ProSmart Inverter"]
        ]
    },
    {
        id: "arcelik-901-kmp-ig",
        model: "901 KMP IG",
        name: "9 Kg Isı Pompalı Kurutma Makinesi",
        category_id: "kurutma",
        official_url: "https://www.arcelik.com.tr/9-kg-kurutma-makinesi/901-kmp-ig-kurutma-makinesi",
        capacity: "9 kg",
        energy: "D",
        summary: "IronTouch, ProScent ve akıllı nem sensörü özelliklerine sahip ısı pompalı kurutma makinesi.",
        features: [
            "9 kg kurutma kapasitesi",
            "Isı pompalı kurutma teknolojisi",
            "15 program",
            "IronTouch teknolojisi",
            "ProScent teknolojisi",
            "Akıllı nem sensörü",
            "Kırışık önleme"
        ],
        specs: [
            ["Model", "901 KMP IG"],
            ["Kapasite", "9 kg"],
            ["Enerji sınıfı", "D"],
            ["Kurutma teknolojisi", "Isı pompalı"],
            ["Program sayısı", "15"],
            ["Tambur hacmi", "110 L"],
            ["Ürün rengi", "Manhattan Grey"]
        ]
    }
];

async function seedProducts() {
    try {
        for (const product of products) {
            await db.query(
                `INSERT INTO products (
          id, model, name, category_id,
          price, energy, capacity, wifi,
          image, summary, features, specs,
          active, stock_quantity,
          product_code, official_url, image_source,
          is_official, verified_at, updated_at
        )
        VALUES (
          $1, $2, $3, $4,
          0, $5, $6, $7,
          NULL, $8, $9::jsonb, $10::jsonb,
          TRUE, 0,
          NULL, $11, 'pending_permission',
          TRUE, NOW(), NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          model = EXCLUDED.model,
          name = EXCLUDED.name,
          category_id = EXCLUDED.category_id,
          energy = EXCLUDED.energy,
          capacity = EXCLUDED.capacity,
          wifi = EXCLUDED.wifi,
          summary = EXCLUDED.summary,
          features = EXCLUDED.features,
          specs = EXCLUDED.specs,
          official_url = EXCLUDED.official_url,
          is_official = TRUE,
          verified_at = NOW(),
          updated_at = NOW()`,
                [
                    product.id,
                    product.model,
                    product.name,
                    product.category_id,
                    product.energy || null,
                    product.capacity || null,
                    product.wifi || false,
                    product.summary,
                    JSON.stringify(product.features),
                    JSON.stringify(product.specs),
                    product.official_url
                ]
            );

            console.log(`Aktarıldı: ${product.model}`);
        }

        console.log("Gerçek ürün aktarımı tamamlandı.");
    } catch (error) {
        console.error("Ürün aktarım hatası:", error.message);
        process.exitCode = 1;
    } finally {
        await db.end();
    }
}

seedProducts();
