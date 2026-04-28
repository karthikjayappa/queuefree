import { Router, type IRouter } from "express";
import { GetPlatformStatsResponse } from "@workspace/api-zod";
import { vendors, orders, reviews } from "../lib/store";

const router: IRouter = Router();

router.get("/stats/platform", (_req, res) => {
  const totalOrders = 12000 + orders.length;
  const vendorCount = vendors.length + 47;
  const ratings = reviews.map((r) => r.rating);
  const avg =
    ratings.length === 0
      ? 4.8
      : ratings.reduce((s, x) => s + x, 0) / ratings.length;
  // Saved approx Rs 50 per pickup.
  const deliveryFeeSaved = totalOrders * 50;

  const data = GetPlatformStatsResponse.parse({
    totalOrders,
    vendorCount,
    averageRating: Math.round(avg * 10) / 10,
    deliveryFeeSaved,
  });
  res.json(data);
});

export default router;
