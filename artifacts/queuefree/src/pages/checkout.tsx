import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, ChevronRight, Clock, Minus, Plus, ShieldCheck, Ticket, Trash2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useCartStore } from "@/store/use-cart";
import { useValidateCoupon, useGetVendorSlots, useCreateOrder, Order } from "@workspace/api-client-react";
import { formatINR, formatDate } from "@/lib/format";
import { CUSTOMER_NAME, CUSTOMER_PHONE } from "@/lib/demo";
import { QRPattern } from "@/components/ui/qr-pattern";
import { toast } from "sonner";

export default function CheckoutPage() {
  const [, setLocation] = useLocation();
  const cartStore = useCartStore();
  
  // Redirect if cart empty (unless we are on confirmation step)
  useEffect(() => {
    if (cartStore.items.length === 0 && step !== 4) {
      setLocation("/explore");
    }
  }, [cartStore.items.length]);

  const [step, setStep] = useState(1);
  
  // Step 1 State
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const validateCoupon = useValidateCoupon();
  
  // Step 2 State
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  
  const { data: slotsData } = useGetVendorSlots(
    cartStore.vendor?.id || "",
    { date: selectedDate.toISOString().split('T')[0] },
    { query: { enabled: !!cartStore.vendor?.id && step >= 2 } as any }
  );

  // Step 3 State
  const [notes, setNotes] = useState("");
  const createOrder = useCreateOrder();

  // Step 4 State
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const subtotal = cartStore.getCartTotal();
  const tax = (subtotal - discount) * 0.05;
  const total = subtotal - discount + tax;

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    try {
      setCouponError("");
      const res = await validateCoupon.mutateAsync({
        data: {
          code: couponCode,
          subtotal,
          vendorId: cartStore.vendor?.id
        }
      });
      if (res.valid && res.discount) {
        setDiscount(res.discount);
        toast.success(`Coupon applied: ₹${res.discount} off`);
      } else {
        setCouponError("Invalid or expired coupon");
        setDiscount(0);
      }
    } catch (e) {
      setCouponError("Invalid or expired coupon");
      setDiscount(0);
    }
  };

  const handlePlaceOrder = async () => {
    if (!cartStore.vendor || !selectedSlotId) return;
    
    try {
      const res = await createOrder.mutateAsync({
        data: {
          vendorId: cartStore.vendor.id,
          slotId: selectedSlotId,
          customerName: CUSTOMER_NAME,
          customerPhone: CUSTOMER_PHONE,
          couponCode: discount > 0 ? couponCode : undefined,
          notes: notes || undefined,
          items: cartStore.items.map(i => ({
            menuItemId: i.menuItemId,
            quantity: i.quantity
          }))
        }
      });
      
      setPlacedOrder(res);
      setStep(4);
      cartStore.clearCart();
      toast.success("Order placed successfully!");
    } catch (e) {
      toast.error("Failed to place order. Please try again.");
    }
  };

  // Generate 7 days for slot picker
  const dates = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  if (cartStore.items.length === 0 && step !== 4) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24 pt-8">
      <div className="container mx-auto max-w-3xl px-4">
        
        {step < 4 && (
          <div className="mb-8">
            <h1 className="text-2xl font-bold font-display mb-6">Checkout</h1>
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-200 z-0 rounded-full"></div>
              <div 
                className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary z-0 rounded-full transition-all duration-500"
                style={{ width: `${((step - 1) / 2) * 100}%` }}
              ></div>
              
              {[1, 2, 3].map((s) => (
                <div key={s} className="relative z-10 flex flex-col items-center gap-2 bg-gray-50 px-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors duration-300 ${
                    step >= s ? 'bg-primary text-white border-2 border-primary' : 'bg-white text-gray-400 border-2 border-gray-200'
                  }`}>
                    {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
                  </div>
                  <span className={`text-xs font-medium ${step >= s ? 'text-gray-900' : 'text-gray-400'}`}>
                    {s === 1 ? 'Cart' : s === 2 ? 'Time' : 'Review'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <Card className="border-none shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-6 pb-6 border-b">
                    <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden border">
                      <img src={cartStore.vendor?.logoUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h2 className="font-bold text-lg">{cartStore.vendor?.storeName}</h2>
                      <p className="text-sm text-muted-foreground">{cartStore.vendor?.address}</p>
                    </div>
                  </div>

                  <div className="space-y-6 mb-6">
                    {cartStore.items.map((item) => (
                      <div key={item.menuItemId} className="flex gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <div className={`flex-shrink-0 w-3 h-3 rounded-sm border flex items-center justify-center ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`}></div>
                            </div>
                            <h4 className="font-medium text-sm">{item.name}</h4>
                          </div>
                          <p className="text-primary font-bold text-sm">{formatINR(item.price)}</p>
                        </div>
                        
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center bg-gray-50 rounded-lg border">
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none" onClick={() => cartStore.updateQuantity(item.menuItemId, item.quantity - 1)}>
                              {item.quantity === 1 ? <Trash2 className="w-3 h-3 text-red-500" /> : <Minus className="w-3 h-3" />}
                            </Button>
                            <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none" onClick={() => cartStore.updateQuantity(item.menuItemId, item.quantity + 1)}>
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                          <p className="text-sm font-bold">{formatINR(item.price * item.quantity)}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4">
                    <Collapsible>
                      <CollapsibleTrigger className="flex items-center justify-between w-full font-medium text-sm text-gray-700 hover:text-primary transition-colors">
                        <div className="flex items-center gap-2">
                          <Ticket className="w-4 h-4" />
                          Have a coupon?
                        </div>
                        <ChevronRight className="w-4 h-4" />
                      </CollapsibleTrigger>
                      <CollapsibleContent className="pt-4">
                        <div className="flex gap-2">
                          <Input 
                            placeholder="e.g. COLLEGE30" 
                            value={couponCode} 
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                            className="uppercase bg-white"
                          />
                          <Button 
                            variant="secondary" 
                            onClick={handleApplyCoupon}
                            disabled={validateCoupon.isPending || !couponCode}
                          >
                            Apply
                          </Button>
                        </div>
                        {couponError && <p className="text-red-500 text-xs mt-2">{couponError}</p>}
                        {discount > 0 && (
                          <div className="mt-3 bg-green-50 text-green-700 text-sm font-medium p-2 rounded-lg flex items-center justify-between border border-green-200">
                            <span>Coupon applied!</span>
                            <span>- {formatINR(discount)}</span>
                          </div>
                        )}
                      </CollapsibleContent>
                    </Collapsible>
                  </div>
                  
                  <div className="mt-6 pt-6 border-t flex justify-between items-center">
                    <span className="text-muted-foreground font-medium">Subtotal</span>
                    <span className="text-xl font-bold">{formatINR(subtotal - discount)}</span>
                  </div>
                </CardContent>
              </Card>

              <Button size="lg" className="w-full h-14 text-base rounded-xl gap-2" onClick={() => setStep(2)}>
                Continue to Time Slot
                <ArrowRight className="w-5 h-5" />
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <Card className="border-none shadow-sm overflow-hidden">
                <div className="bg-gray-50 border-b p-4">
                  <h3 className="font-bold text-gray-900 mb-3">Select Date</h3>
                  <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
                    {dates.map((date, i) => {
                      const isSelected = date.getDate() === selectedDate.getDate();
                      const isToday = i === 0;
                      return (
                        <button
                          key={i}
                          onClick={() => { setSelectedDate(date); setSelectedSlotId(""); }}
                          className={`flex flex-col items-center justify-center min-w-[72px] p-2 rounded-xl border transition-all ${
                            isSelected ? 'bg-primary border-primary text-white shadow-md' : 'bg-white border-gray-200 text-gray-700 hover:border-primary/50'
                          }`}
                        >
                          <span className="text-xs mb-1 opacity-80">{isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                          <span className="font-bold text-lg leading-none">{date.getDate()}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                
                <CardContent className="p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Select Pickup Time</h3>
                  
                  {!slotsData ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                      {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse"></div>)}
                    </div>
                  ) : slotsData.slots.length === 0 ? (
                    <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                      <p className="text-muted-foreground font-medium mb-2">No slots available</p>
                      <p className="text-sm text-gray-500">The vendor is closed on this date.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                      {slotsData.slots.map((slot) => {
                        const isFull = slot.slotsLeft <= 0;
                        const isPast = new Date(slot.slotTime) < new Date();
                        const disabled = isFull || isPast;
                        const isSelected = selectedSlotId === slot.id;
                        
                        return (
                          <button
                            key={slot.id}
                            disabled={disabled}
                            onClick={() => setSelectedSlotId(slot.id)}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                              disabled ? 'opacity-50 bg-gray-50 cursor-not-allowed border-gray-200' 
                              : isSelected ? 'bg-primary border-primary text-white shadow-md' 
                              : 'bg-white border-gray-200 hover:border-primary text-gray-700'
                            }`}
                          >
                            <span className="font-bold text-sm">{slot.label}</span>
                            <span className={`text-[10px] mt-1 ${disabled ? 'text-gray-400' : isSelected ? 'text-white/80' : isFull ? 'text-red-500 font-medium' : 'text-green-600 font-medium'}`}>
                              {isPast ? 'Passed' : isFull ? 'Full' : `${slot.slotsLeft} left`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button variant="outline" size="lg" className="h-14 rounded-xl px-6" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button size="lg" className="flex-1 h-14 text-base rounded-xl gap-2" disabled={!selectedSlotId} onClick={() => setStep(3)}>
                  Review Order
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              <Card className="border-none shadow-sm">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="font-bold text-lg mb-1">Order Summary</h3>
                      <p className="text-sm text-muted-foreground">{cartStore.vendor?.storeName}</p>
                    </div>
                    <div className="text-right">
                      <Badge className="bg-primary/10 text-primary hover:bg-primary/10 border-primary/20">
                        {slotsData?.slots.find(s => s.id === selectedSlotId)?.label} Pickup
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">{formatDate(selectedDate)}</p>
                    </div>
                  </div>

                  <div className="space-y-3 mb-6">
                    {cartStore.items.map((item) => (
                      <div key={item.menuItemId} className="flex justify-between text-sm">
                        <span>{item.quantity} x {item.name}</span>
                        <span className="font-medium">{formatINR(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  <Separator className="my-4" />

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">{formatINR(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount ({couponCode})</span>
                        <span className="font-medium">- {formatINR(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Taxes & Fees (5%)</span>
                      <span className="font-medium">{formatINR(tax)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold pt-2 mt-2 border-t">
                      <span>Total to Pay</span>
                      <span className="text-primary">{formatINR(total)}</span>
                    </div>
                  </div>

                  <Separator className="my-6" />
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1.5 block">Customer Details</label>
                      <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 text-sm">
                        <p className="font-medium">{CUSTOMER_NAME}</p>
                        <p className="text-muted-foreground">{CUSTOMER_PHONE}</p>
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1.5 block">Cooking Instructions (Optional)</label>
                      <Textarea 
                        placeholder="e.g. Less spicy, pack separately..." 
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="resize-none h-20 bg-white"
                        maxLength={200}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                Payments processed securely by Razorpay
              </div>

              <div className="flex gap-3">
                <Button variant="outline" size="lg" className="h-14 rounded-xl px-6" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button 
                  size="lg" 
                  className="flex-1 h-14 text-base rounded-xl font-bold" 
                  onClick={handlePlaceOrder}
                  disabled={createOrder.isPending}
                >
                  {createOrder.isPending ? "Processing..." : `Pay ${formatINR(total)}`}
                </Button>
              </div>
            </motion.div>
          )}

          {step === 4 && placedOrder && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto text-center"
            >
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-accent to-primary"></div>
                
                <motion.div 
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", damping: 15, delay: 0.2 }}
                  className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <CheckCircle2 className="w-12 h-12 text-green-600" />
                </motion.div>
                
                <h2 className="text-3xl font-display font-bold mb-2">Order Confirmed!</h2>
                <p className="text-muted-foreground mb-8">
                  Your order at <span className="font-bold text-gray-900">{placedOrder.vendorName}</span> has been received.
                </p>
                
                <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200 mb-8 relative">
                  <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full border-r border-gray-200"></div>
                  <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full border-l border-gray-200"></div>
                  
                  <p className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-widest">Pickup Token</p>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(placedOrder.pickupToken);
                      toast.success("Token copied!");
                    }}
                    className="w-full text-5xl font-mono font-bold tracking-[0.2em] text-primary mb-6 hover:opacity-80 transition-opacity"
                  >
                    {placedOrder.pickupToken}
                  </button>
                  
                  <div className="flex justify-center mb-4">
                    <QRPattern payload={placedOrder.qrPayload} size={160} />
                  </div>
                  
                  <p className="text-sm text-gray-500">Show this code at the counter</p>
                </div>
                
                <div className="flex items-center justify-center gap-2 mb-8 bg-blue-50 text-blue-800 p-3 rounded-xl border border-blue-100 font-medium">
                  <Clock className="w-5 h-5" />
                  Estimated Ready: {slotsData?.slots.find(s => s.id === placedOrder.slotId)?.label || "Soon"}
                </div>
                
                <div className="space-y-3">
                  <Link href={`/orders/${placedOrder.id}`}>
                    <Button size="lg" className="w-full h-14 rounded-xl text-base font-bold shadow-md shadow-primary/20">
                      Track My Order
                    </Button>
                  </Link>
                  <Link href="/explore">
                    <Button variant="outline" size="lg" className="w-full h-14 rounded-xl text-base">
                      Order Another
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}