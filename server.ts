import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("ecommerce.db");

// Migrations
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    price REAL,
    image TEXT,
    category TEXT
  );
  CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    productId INTEGER,
    quantity INTEGER,
    FOREIGN KEY(productId) REFERENCES products(id)
  );
`);

// Seed
const count = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
if (count.count === 0) {
  const insert = db.prepare("INSERT INTO products (name, description, price, image, category) VALUES (?, ?, ?, ?, ?)");
  insert.run("Minimalist Watch", "Elegant timepiece with a leather strap.", 120.00, "https://picsum.photos/seed/watch/400/400", "Accessories");
  insert.run("Wireless Earbuds", "Active noise cancellation and 24h battery.", 150.00, "https://picsum.photos/seed/earbuds/400/400", "Electronics");
  insert.run("Mechanical Keyboard", "Tactile switches with RGB backlighting.", 95.00, "https://picsum.photos/seed/keyboard/400/400", "Electronics");
  insert.run("Leather Backpack", "Durable and stylish for everyday use.", 85.00, "https://picsum.photos/seed/backpack/400/400", "Accessories");
  insert.run("Smart Home Hub", "Control all your devices from one place.", 199.99, "https://picsum.photos/seed/smarthub/400/400", "Electronics");
  insert.run("Ceramic Coffee Mug", "Handcrafted mug for your morning brew.", 24.50, "https://picsum.photos/seed/mug/400/400", "Home");
  insert.run("Desk Organizer", "Keep your workspace clean and tidy.", 35.00, "https://picsum.photos/seed/desk/400/400", "Home");
  insert.run("Fitness Tracker", "Monitor your daily activity and sleep.", 79.99, "https://picsum.photos/seed/fitness/400/400", "Electronics");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/products", (req, res) => {
    const products = db.prepare("SELECT * FROM products").all();
    res.json(products);
  });

  app.get("/api/cart", (req, res) => {
    const cartItems = db.prepare(`
      SELECT cart.id as cartId, cart.quantity, products.* 
      FROM cart 
      JOIN products ON cart.productId = products.id
    `).all();
    res.json(cartItems);
  });

  app.post("/api/cart", (req, res) => {
    const { productId } = req.body;
    const existing = db.prepare("SELECT * FROM cart WHERE productId = ?").get(productId) as any;
    if (existing) {
      db.prepare("UPDATE cart SET quantity = quantity + 1 WHERE productId = ?").run(productId);
    } else {
      db.prepare("INSERT INTO cart (productId, quantity) VALUES (?, 1)").run(productId);
    }
    res.json({ success: true });
  });

  app.put("/api/cart/:cartId", (req, res) => {
    const { quantity } = req.body;
    const { cartId } = req.params;
    if (quantity <= 0) {
      db.prepare("DELETE FROM cart WHERE id = ?").run(cartId);
    } else {
      db.prepare("UPDATE cart SET quantity = ? WHERE id = ?").run(quantity, cartId);
    }
    res.json({ success: true });
  });

  app.delete("/api/cart/:cartId", (req, res) => {
    const { cartId } = req.params;
    db.prepare("DELETE FROM cart WHERE id = ?").run(cartId);
    res.json({ success: true });
  });
  
  app.post("/api/checkout", (req, res) => {
    db.prepare("DELETE FROM cart").run();
    res.json({ success: true, message: "Order placed successfully!" });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
