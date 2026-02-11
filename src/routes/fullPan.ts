import { Router } from "express";

const router = Router();

router.get("/", (_req, res) => {
  res.render("full-pan", { title: "Full PAN Checkout" });
});

export default router;
