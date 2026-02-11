import { Router } from "express";

const router = Router();

router.get("/", (_req, res) => {
  res.render("embedded-fields", { title: "Embedded Fields Checkout" });
});

export default router;
