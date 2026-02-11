import { Router } from "express";

const router = Router();

router.get("/", (_req, res) => {
  res.render("index", { title: "RocketGate Node.js Demo" });
});

export default router;
