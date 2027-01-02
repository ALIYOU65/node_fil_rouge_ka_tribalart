import express from "express";
import cors from "cors";
import db from "./db/db.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stripeWebhook } from "./controllers/stripe.controller.js";
import articleRoutes from "./routes/article.route.js";
import categorieRoutes from "./routes/categorie.route.js";
import userRoutes from "./routes/user.route.js";
import imageRoutes from "./routes/image.route.js";
import panierRoutes from "./routes/panier.route.js";
import commandeRoutes from "./routes/commande.route.js";
import ligneCommandeRoutes from "./routes/ligneCommande.route.js";
import paymentRoutes from "./routes/stripe.route.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Origines autorisées (localhost + URL(s) Render via FRONTEND_URL)
const allowedOrigins = [
  "http://localhost:5173",
  ...(process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((u) => u.trim())
    : []),
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origine non autorisée par CORS"));
    },
    credentials: true,
  })
);

// Webhook Stripe en corps brut AVANT express.json()
app.post(
  "/api/payment/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook
);

app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/articles", articleRoutes);
app.use("/api/categories", categorieRoutes);
app.use("/api/users", userRoutes);
app.use("/api/paniers", panierRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/commandes", commandeRoutes);
app.use("/api/ligneCommandes", ligneCommandeRoutes);
app.use("/api/payment", paymentRoutes);

app.get("/success", (req, res) => {
  res.send(
    `<h1 style="color: green; text-align: center;">Votre paiement a été un succès !</h1>`
  );
});

await db();

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Serveur lancé sur le port ${PORT}`);
});

db().catch((err) => {
  console.error("Erreur de connexion à MongoDB :", err.message);
});




















