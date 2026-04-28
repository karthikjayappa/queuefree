import { randomBytes } from "node:crypto";

export type VendorCategory =
  | "CANTEEN"
  | "FOOD_COURT"
  | "BAKERY"
  | "CAFE"
  | "TAKEAWAY";

export type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export interface MenuItem {
  id: string;
  vendorId: string;
  categoryId: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isAvailable: boolean;
  isVeg: boolean;
  prepTimeMins: number;
  tags: string[];
  bestseller?: boolean;
}

export interface MenuCategory {
  id: string;
  vendorId: string;
  name: string;
  sortOrder: number;
}

export interface Vendor {
  id: string;
  slug: string;
  storeName: string;
  description?: string;
  category: VendorCategory;
  address: string;
  logoUrl: string;
  bannerUrl: string;
  rating: number;
  totalReviews: number;
  avgPrepTimeMins: number;
  isOpen: boolean;
  tags: string[];
  priceForTwo: number;
  opensAt?: string;
  isVegOnly?: boolean;
  isFeatured?: boolean;
}

export interface SlotState {
  vendorId: string;
  date: string;
  slotTime: string;
  maxOrders: number;
  currentOrders: number;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  itemNameSnapshot: string;
  quantity: number;
  unitPrice: number;
  imageUrl?: string;
  isVeg?: boolean;
}

export interface Order {
  id: string;
  vendorId: string;
  vendorName: string;
  vendorAddress: string;
  vendorLogoUrl: string;
  customerName: string;
  customerPhone?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  pickupToken: string;
  qrPayload: string;
  subtotal: number;
  discount: number;
  couponCode?: string;
  tax: number;
  total: number;
  notes?: string;
  slotId: string;
  slotLabel: string;
  slotTime: string;
  createdAt: string;
  estimatedReadyAt: string;
  cancelReason?: string;
  items: OrderItem[];
}

export interface Review {
  id: string;
  vendorId: string;
  orderId: string;
  customerName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface Coupon {
  code: string;
  discountType: "FLAT" | "PERCENT";
  discountValue: number;
  minOrder: number;
  maxDiscount?: number;
  vendorId?: string | null;
  description: string;
}

export const vendors: Vendor[] = [];
export const menuCategories: MenuCategory[] = [];
export const menuItems: MenuItem[] = [];
export const orders: Order[] = [];
export const reviews: Review[] = [];
export const coupons: Coupon[] = [];

// slot state keyed by vendorId+date+slotTime
const slotStateMap = new Map<string, SlotState>();

function slotKey(vendorId: string, date: string, slotTime: string): string {
  return `${vendorId}|${date}|${slotTime}`;
}

export function getOrInitSlot(
  vendorId: string,
  date: string,
  slotTime: string,
  maxOrders = 10,
): SlotState {
  const key = slotKey(vendorId, date, slotTime);
  let s = slotStateMap.get(key);
  if (!s) {
    s = { vendorId, date, slotTime, maxOrders, currentOrders: 0 };
    slotStateMap.set(key, s);
  }
  return s;
}

export function reserveSlot(
  vendorId: string,
  date: string,
  slotTime: string,
): boolean {
  const s = getOrInitSlot(vendorId, date, slotTime);
  if (s.currentOrders >= s.maxOrders) return false;
  s.currentOrders += 1;
  return true;
}

export function releaseSlot(
  vendorId: string,
  date: string,
  slotTime: string,
): void {
  const s = getOrInitSlot(vendorId, date, slotTime);
  if (s.currentOrders > 0) s.currentOrders -= 1;
}

export function generatePickupToken(): string {
  return randomBytes(3).toString("hex").toUpperCase();
}

export function generateId(prefix: string): string {
  return `${prefix}_${randomBytes(6).toString("hex")}`;
}

export function findVendorBySlug(slug: string): Vendor | undefined {
  return vendors.find((v) => v.slug === slug);
}

export function findVendorById(id: string): Vendor | undefined {
  return vendors.find((v) => v.id === id);
}

export function findMenuItem(id: string): MenuItem | undefined {
  return menuItems.find((m) => m.id === id);
}

export function findOrder(id: string): Order | undefined {
  return orders.find((o) => o.id === id);
}

export function getVendorMenu(vendorId: string): MenuCategory[] {
  return menuCategories
    .filter((c) => c.vendorId === vendorId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getVendorMenuItems(vendorId: string): MenuItem[] {
  return menuItems.filter((m) => m.vendorId === vendorId);
}

export function formatSlotLabel(slotTime: string): string {
  const [h, m] = slotTime.split(":").map(Number);
  const hour = h ?? 0;
  const minute = m ?? 0;
  const period = hour >= 12 ? "PM" : "AM";
  const display = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${display}:${minute.toString().padStart(2, "0")} ${period}`;
}
