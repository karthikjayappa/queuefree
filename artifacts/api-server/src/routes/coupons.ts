import { Router, type IRouter } from "express";
import { ValidateCouponBody, ValidateCouponResponse } from "@workspace/api-zod";
import { coupons } from "../lib/store";

const router: IRouter = Router();

router.post("/coupons/validate", (req, res) => {
  const body = ValidateCouponBody.parse(req.body);
  const code = body.code.trim().toUpperCase();
  const coupon = coupons.find((c) => c.code === code);

  if (!coupon) {
    const data = ValidateCouponResponse.parse({
      valid: false,
      code,
      message: "Coupon not found. Try COLLEGE30 or WELCOME50.",
    });
    res.json(data);
    return;
  }
  if (coupon.vendorId && body.vendorId && coupon.vendorId !== body.vendorId) {
    const data = ValidateCouponResponse.parse({
      valid: false,
      code,
      message: "Coupon not valid at this vendor.",
    });
    res.json(data);
    return;
  }
  if (body.subtotal < coupon.minOrder) {
    const data = ValidateCouponResponse.parse({
      valid: false,
      code,
      message: `Add ₹${coupon.minOrder - body.subtotal} more to use this coupon.`,
    });
    res.json(data);
    return;
  }

  let discount = 0;
  if (coupon.discountType === "FLAT") {
    discount = coupon.discountValue;
  } else {
    discount = Math.round((body.subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  }

  const data = ValidateCouponResponse.parse({
    valid: true,
    code,
    discount,
    message: coupon.description,
    discountLabel: `Saving ₹${discount} with ${code}`,
  });
  res.json(data);
});

export default router;
