import { Router, type IRouter } from "express";
import {
  ListVendorsQueryParams,
  ListVendorsResponse,
  ListFeaturedVendorsResponse,
  GetVendorBySlugParams,
  GetVendorBySlugResponse,
  GetVendorSlotsParams,
  GetVendorSlotsQueryParams,
  GetVendorSlotsResponse,
  GetVendorReviewsParams,
  GetVendorReviewsResponse,
} from "@workspace/api-zod";
import {
  vendors,
  reviews,
  findVendorBySlug,
  findVendorById,
  getVendorMenu,
  getVendorMenuItems,
  formatSlotLabel,
  getOrInitSlot,
} from "../lib/store";

const router: IRouter = Router();

const baseFields = (v: (typeof vendors)[number]) => ({
  id: v.id,
  slug: v.slug,
  storeName: v.storeName,
  description: v.description,
  category: v.category,
  address: v.address,
  logoUrl: v.logoUrl,
  bannerUrl: v.bannerUrl,
  rating: v.rating,
  totalReviews: v.totalReviews,
  avgPrepTimeMins: v.avgPrepTimeMins,
  isOpen: v.isOpen,
  tags: v.tags,
  priceForTwo: v.priceForTwo,
  opensAt: v.opensAt,
});

router.get("/vendors", (req, res) => {
  const params = ListVendorsQueryParams.parse(req.query);
  let list = [...vendors];

  if (params.category) {
    list = list.filter((v) => v.category === params.category);
  }
  if (params.openNow !== undefined) {
    list = list.filter((v) => v.isOpen === params.openNow);
  }
  if (params.vegOnly) {
    list = list.filter((v) => v.isVegOnly === true);
  }
  if (params.search && params.search.trim() !== "") {
    const q = params.search.toLowerCase();
    list = list.filter(
      (v) =>
        v.storeName.toLowerCase().includes(q) ||
        v.address.toLowerCase().includes(q) ||
        v.tags.some((t) => t.toLowerCase().includes(q)),
    );
  }

  const data = ListVendorsResponse.parse({
    vendors: list.map(baseFields),
    total: list.length,
  });
  res.json(data);
});

router.get("/vendors/featured", (_req, res) => {
  const featured = vendors
    .filter((v) => v.isFeatured)
    .map(baseFields)
    .slice(0, 6);
  if (featured.length < 4) {
    for (const v of vendors) {
      if (featured.find((f) => f.id === v.id)) continue;
      featured.push(baseFields(v));
      if (featured.length >= 6) break;
    }
  }
  const data = ListFeaturedVendorsResponse.parse({ vendors: featured });
  res.json(data);
});

router.get("/vendors/:slug", (req, res) => {
  const { slug } = GetVendorBySlugParams.parse(req.params);
  const vendor = findVendorBySlug(slug);
  if (!vendor) {
    res.status(404).json({
      success: false,
      message: "Vendor not found",
      code: "VENDOR_001",
    });
    return;
  }

  const cats = getVendorMenu(vendor.id);
  const allItems = getVendorMenuItems(vendor.id);

  const menu = cats.map((c) => ({
    id: c.id,
    name: c.name,
    items: allItems
      .filter((it) => it.categoryId === c.id)
      .map((it) => ({
        id: it.id,
        vendorId: it.vendorId,
        name: it.name,
        description: it.description,
        price: it.price,
        imageUrl: it.imageUrl,
        isAvailable: it.isAvailable,
        isVeg: it.isVeg,
        prepTimeMins: it.prepTimeMins,
        tags: it.tags,
        bestseller: it.bestseller,
      })),
  }));

  const data = GetVendorBySlugResponse.parse({
    ...baseFields(vendor),
    menu,
  });
  res.json(data);
});

function generateSlotsForDate(
  vendorId: string,
  date: string,
): {
  id: string;
  slotTime: string;
  label: string;
  available: number;
  slotsLeft: number;
  isFull: boolean;
  isPast: boolean;
}[] {
  const slots: {
    id: string;
    slotTime: string;
    label: string;
    available: number;
    slotsLeft: number;
    isFull: boolean;
    isPast: boolean;
  }[] = [];

  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);
  const isToday = date === todayKey;

  // Generate slots from 8:00 to 21:30 every 15 minutes
  for (let h = 8; h < 22; h++) {
    for (let m = 0; m < 60; m += 15) {
      if (h === 21 && m > 30) continue;
      const slotTime = `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
      const slotState = getOrInitSlot(vendorId, date, slotTime, 10);
      const isPast =
        isToday &&
        (h < now.getHours() ||
          (h === now.getHours() && m <= now.getMinutes() + 5));
      const isFull = slotState.currentOrders >= slotState.maxOrders;
      const slotsLeft = Math.max(0, slotState.maxOrders - slotState.currentOrders);
      slots.push({
        id: `${vendorId}_${date}_${slotTime}`,
        slotTime,
        label: formatSlotLabel(slotTime),
        available: slotState.maxOrders,
        slotsLeft,
        isFull,
        isPast,
      });
    }
  }
  return slots;
}

router.get("/vendors/:vendorId/slots", (req, res) => {
  const { vendorId } = GetVendorSlotsParams.parse(req.params);
  const { date } = GetVendorSlotsQueryParams.parse(req.query);
  const v = findVendorById(vendorId);
  if (!v) {
    res.status(404).json({
      success: false,
      message: "Vendor not found",
      code: "VENDOR_001",
    });
    return;
  }
  const slots = generateSlotsForDate(vendorId, date);
  const data = GetVendorSlotsResponse.parse({ date, slots });
  res.json(data);
});

router.get("/vendors/:vendorId/reviews", (req, res) => {
  const { vendorId } = GetVendorReviewsParams.parse(req.params);
  const list = reviews.filter((r) => r.vendorId === vendorId);
  const total = list.length;
  const avg =
    total === 0 ? 0 : list.reduce((s, r) => s + r.rating, 0) / total;
  const v = findVendorById(vendorId);
  const baseRating = v?.rating ?? 0;
  const baseTotal = v?.totalReviews ?? 0;

  const data = GetVendorReviewsResponse.parse({
    averageRating: Math.round((avg || baseRating) * 10) / 10,
    totalReviews: Math.max(total, baseTotal),
    reviews: list
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .map((r) => ({
        id: r.id,
        customerName: r.customerName,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt,
      })),
  });
  res.json(data);
});

export default router;
