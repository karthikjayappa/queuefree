import { Router, type IRouter } from "express";
import {
  CreateOrderBody,
  ListMyOrdersQueryParams,
  ListMyOrdersResponse,
  GetOrderByIdParams,
  GetOrderByIdResponse,
  CancelOrderParams,
  CancelOrderBody,
  CancelOrderResponse,
  ReviewOrderParams,
  ReviewOrderBody,
} from "@workspace/api-zod";
import {
  orders,
  reviews,
  coupons,
  generateId,
  generatePickupToken,
  reserveSlot,
  releaseSlot,
  findVendorById,
  findMenuItem,
  findOrder,
  formatSlotLabel,
  type Order,
} from "../lib/store";

const router: IRouter = Router();

router.post("/orders", (req, res) => {
  const body = CreateOrderBody.parse(req.body);

  const vendor = findVendorById(body.vendorId);
  if (!vendor) {
    res.status(400).json({
      success: false,
      message: "Vendor not found.",
      code: "VENDOR_001",
    });
    return;
  }
  if (!vendor.isOpen) {
    res.status(400).json({
      success: false,
      message: "This vendor is currently closed.",
      code: "ORDER_003",
    });
    return;
  }

  // slotId format: vendorId_date_slotTime
  const slotParts = body.slotId.split("_");
  if (slotParts.length < 3) {
    res.status(400).json({
      success: false,
      message: "Invalid slot.",
      code: "ORDER_001",
    });
    return;
  }
  const slotTime = slotParts[slotParts.length - 1]!;
  const date = slotParts[slotParts.length - 2]!;

  const reserved = reserveSlot(vendor.id, date, slotTime);
  if (!reserved) {
    res.status(400).json({
      success: false,
      message: "This slot is fully booked. Please pick another time.",
      code: "ORDER_001",
    });
    return;
  }

  const orderItems = body.items.map((it) => {
    const m = findMenuItem(it.menuItemId);
    if (!m) {
      throw new Error("ORDER_002");
    }
    if (!m.isAvailable) {
      throw new Error("ORDER_002");
    }
    return {
      id: generateId("oit"),
      menuItemId: m.id,
      itemNameSnapshot: m.name,
      quantity: it.quantity,
      unitPrice: m.price,
      imageUrl: m.imageUrl,
      isVeg: m.isVeg,
    };
  });

  const subtotal = orderItems.reduce(
    (s, it) => s + it.unitPrice * it.quantity,
    0,
  );

  let discount = 0;
  let appliedCode: string | undefined;
  if (body.couponCode) {
    const code = body.couponCode.trim().toUpperCase();
    const c = coupons.find((cp) => cp.code === code);
    if (c && subtotal >= c.minOrder) {
      if (c.discountType === "FLAT") discount = c.discountValue;
      else {
        discount = Math.round((subtotal * c.discountValue) / 100);
        if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
      }
      appliedCode = code;
    }
  }

  const tax = Math.round((subtotal - discount) * 0.05);
  const total = subtotal - discount + tax;

  const token = generatePickupToken();
  const today = new Date();
  const [hStr, mStr] = slotTime.split(":");
  const slotDate = new Date(`${date}T${hStr}:${mStr}:00`);

  const order: Order = {
    id: generateId("ord"),
    vendorId: vendor.id,
    vendorName: vendor.storeName,
    vendorAddress: vendor.address,
    vendorLogoUrl: vendor.logoUrl,
    customerName: body.customerName,
    customerPhone: body.customerPhone,
    status: "PENDING",
    paymentStatus: "PAID",
    pickupToken: token,
    qrPayload: `queuefree:order:${token}`,
    subtotal,
    discount,
    couponCode: appliedCode,
    tax,
    total,
    notes: body.notes,
    slotId: body.slotId,
    slotLabel: formatSlotLabel(slotTime),
    slotTime,
    createdAt: today.toISOString(),
    estimatedReadyAt: slotDate.toISOString(),
    items: orderItems,
  };
  orders.push(order);

  // Auto-progress demo orders so the kanban looks alive.
  scheduleAutoProgress(order.id);

  res.status(201).json(order);
});

router.get("/orders", (req, res) => {
  const params = ListMyOrdersQueryParams.parse(req.query);
  let list = [...orders].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  if (params.customerName) {
    const name = params.customerName.toLowerCase();
    list = list.filter((o) => o.customerName.toLowerCase() === name);
  }
  const data = ListMyOrdersResponse.parse({ orders: list });
  res.json(data);
});

router.get("/orders/:id", (req, res) => {
  const { id } = GetOrderByIdParams.parse(req.params);
  const order = findOrder(id);
  if (!order) {
    res
      .status(404)
      .json({ success: false, message: "Order not found", code: "ORDER_404" });
    return;
  }
  const data = GetOrderByIdResponse.parse(order);
  res.json(data);
});

router.post("/orders/:id/cancel", (req, res) => {
  const { id } = CancelOrderParams.parse(req.params);
  const body = CancelOrderBody.parse(req.body ?? {});
  const order = findOrder(id);
  if (!order) {
    res
      .status(404)
      .json({ success: false, message: "Order not found", code: "ORDER_404" });
    return;
  }
  if (order.status !== "PENDING" && order.status !== "ACCEPTED") {
    res.status(400).json({
      success: false,
      message: "Order cannot be cancelled in its current state.",
      code: "ORDER_005",
    });
    return;
  }
  order.status = "CANCELLED";
  order.paymentStatus = "REFUNDED";
  order.cancelReason = body.reason ?? "Cancelled by customer";
  // free up slot
  releaseSlot(
    order.vendorId,
    order.slotId.split("_").slice(-2)[0]!,
    order.slotTime,
  );
  const data = CancelOrderResponse.parse(order);
  res.json(data);
});

router.post("/orders/:id/review", (req, res) => {
  const { id } = ReviewOrderParams.parse(req.params);
  const body = ReviewOrderBody.parse(req.body);
  const order = findOrder(id);
  if (!order) {
    res
      .status(404)
      .json({ success: false, message: "Order not found", code: "ORDER_404" });
    return;
  }
  const review = {
    id: generateId("rev"),
    orderId: order.id,
    vendorId: order.vendorId,
    customerName: order.customerName,
    rating: body.rating,
    comment: body.comment,
    createdAt: new Date().toISOString(),
  };
  reviews.push(review);
  res.status(201).json(review);
});

const progressTimers = new Map<string, NodeJS.Timeout>();
function scheduleAutoProgress(orderId: string) {
  // Demo niceness: PENDING -> ACCEPTED in 12s
  const t1 = setTimeout(() => {
    const o = findOrder(orderId);
    if (o && o.status === "PENDING") o.status = "ACCEPTED";
  }, 12_000);
  progressTimers.set(orderId, t1);
}

export default router;
