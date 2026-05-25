/**
 * routes/example.ts — Example / Template for Adding New API Routes
 *
 * THIS FILE IS A GUIDE — you can delete it once you understand the pattern.
 *
 * HOW TO ADD A NEW ROUTE:
 *   1. Copy this file (e.g. copy to routes/products.ts)
 *   2. Write your handler functions below
 *   3. Register your router in routes/index.ts (see bottom of this file)
 *
 * All routes registered here are automatically prefixed with /api/
 * because the main app mounts this router at app.use("/api", router)
 * in src/app.ts.
 *
 * Examples after registration:
 *   GET  /api/test            → handled by testRouter.get("/test", ...)
 *   POST /api/new-product     → handled by testRouter.post("/new-product", ...)
 */

import { Router } from "express";
import type { Request, Response } from "express";

const exampleRouter = Router();

// ---------------------------------------------------------------------------
// GET /api/test
// A simple ping endpoint to verify the server is responding.
// Access it at: http://localhost:8080/api/test
// ---------------------------------------------------------------------------
exampleRouter.get("/test", (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Livogreen API is running!",
    timestamp: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------------------
// GET /api/new-product
// Returns a list of placeholder products — replace with real DB logic.
// Access it at: http://localhost:8080/api/new-product
// ---------------------------------------------------------------------------
exampleRouter.get("/new-product", (_req: Request, res: Response) => {
  const products = [
    { id: 1, name: "Neem Powder",  price: 499, stock: 100 },
    { id: 2, name: "Amla Powder",  price: 399, stock: 80  },
    { id: 3, name: "Mahua Powder", price: 549, stock: 60  },
  ];

  res.json({ success: true, count: products.length, products });
});

// ---------------------------------------------------------------------------
// POST /api/new-product
// Creates a new product. req.body should have: { name, price, stock }
// ---------------------------------------------------------------------------
exampleRouter.post("/new-product", (req: Request, res: Response) => {
  const { name, price, stock } = req.body as {
    name?: string;
    price?: number;
    stock?: number;
  };

  if (!name || !price) {
    res.status(400).json({ success: false, error: "name and price are required" });
    return;
  }

  // TODO: Replace this mock with a real database INSERT using Drizzle ORM
  // Example: await db.insert(productsTable).values({ name, price, stock });
  const newProduct = { id: Date.now(), name, price, stock: stock ?? 0 };

  res.status(201).json({ success: true, product: newProduct });
});

export default exampleRouter;

// ---------------------------------------------------------------------------
// NEXT STEP: Register this router in artifacts/api-server/src/routes/index.ts
//
// Open routes/index.ts and add these two lines:
//
//   import exampleRouter from "./example";
//   router.use(exampleRouter);
//
// That's it — the routes go live immediately after saving.
// ---------------------------------------------------------------------------
