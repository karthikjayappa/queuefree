import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, MapPin, Search, Star, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useGetOrderById, useCancelOrder, useReviewOrder, getGetOrderByIdQueryKey } from "@workspace/api-client-react";
import { formatINR, formatRelativeTime } from "@/lib/format";
import { QRPattern } from "@/components/ui/qr-pattern";
import { toast } from "sonner";

export default function OrderTrackingPage() {
  const [, params] = useRoute("/orders/:id");
  const orderId = params?.id || "";
  
  const queryClient = useQueryClient();
  
  const { data: order, isLoading } = useGetOrderById(orderId, {
    query: {
      enabled: !!orderId,
      refetchInterval: (query: any) => {
        const status = query?.state?.data?.status;
        if (status === 'COMPLETED' || status === 'CANCELLED') return false;
        return 5000;
      },
    } as any,
  });

  const cancelOrder = useCancelOrder();
  const reviewOrder = useReviewOrder();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const handleCancel = async () => {
    try {
      await cancelOrder.mutateAsync({ id: orderId, data: {} });
      queryClient.invalidateQueries({ queryKey: getGetOrderByIdQueryKey(orderId) });
      toast.success("Order cancelled");
    } catch (e) {
      toast.error("Failed to cancel order");
    }
  };

  const handleReview = async () => {
    try {
      await reviewOrder.mutateAsync({
        id: orderId,
        data: { rating, comment },
      });
      setReviewSubmitted(true);
      queryClient.invalidateQueries({ queryKey: getGetOrderByIdQueryKey(orderId) });
      toast.success("Review submitted! Thank you.");
    } catch (e) {
      toast.error("Failed to submit review");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-24 pt-8">
        <div className="container mx-auto max-w-2xl px-4 space-y-6">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 text-center">
        <Search className="w-12 h-12 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Order not found</h2>
        <p className="text-muted-foreground mb-6">This order might not exist or you don't have access to it.</p>
        <Link href="/explore">
          <Button>Back to Explore</Button>
        </Link>
      </div>
    );
  }

  const steps = [
    { status: "PENDING", label: "Ordered" },
    { status: "ACCEPTED", label: "Accepted" },
    { status: "PREPARING", label: "Preparing" },
    { status: "READY", label: "Ready" },
    { status: "COMPLETED", label: "Picked Up" },
  ];

  const currentStepIndex = steps.findIndex(s => s.status === order.status);
  const isCancelled = order.status === "CANCELLED";

  return (
    <div className="min-h-screen bg-gray-50 pb-24 pt-4 md:pt-8">
      <div className="container mx-auto max-w-2xl px-4">
        
        <Link href="/dashboard/orders" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors">
          <ChevronLeft className="w-4 h-4 mr-1" /> Back to Orders
        </Link>

        {isCancelled ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold">Order Cancelled</h3>
              <p className="text-sm mt-1">This order has been cancelled and you have not been charged.</p>
            </div>
          </div>
        ) : null}

        <div className="space-y-6">
          {/* Vendor Header */}
          <Card className="border-none shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-gray-100 overflow-hidden border flex-shrink-0">
                  <img src={order.vendorLogoUrl} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h2 className="font-bold text-lg truncate">{order.vendorName}</h2>
                    <Badge variant="outline">{order.slotLabel}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{order.vendorAddress}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tracking Stepper */}
          {!isCancelled && (
            <Card className="border-none shadow-sm overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent"></div>
              <CardContent className="p-8">
                <div className="relative">
                  {/* Connecting Line */}
                  <div className="absolute top-5 left-[10%] right-[10%] h-1 bg-gray-100 z-0"></div>
                  <div 
                    className="absolute top-5 left-[10%] h-1 bg-primary z-0 transition-all duration-1000 ease-in-out"
                    style={{ width: `${Math.max(0, currentStepIndex) * 20}%` }}
                  ></div>

                  <div className="relative z-10 flex justify-between">
                    {steps.map((step, idx) => {
                      const isCompleted = currentStepIndex > idx;
                      const isCurrent = currentStepIndex === idx;
                      
                      return (
                        <div key={step.status} className="flex flex-col items-center w-1/5">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 transition-all duration-500 border-4 bg-white
                            ${isCompleted ? 'border-primary bg-primary text-white' : 
                              isCurrent ? 'border-primary text-primary scale-110 shadow-lg shadow-primary/20' : 
                              'border-gray-100 text-gray-400'}`}
                          >
                            {isCompleted ? (
                              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : (
                              <div className={`w-2.5 h-2.5 rounded-full ${isCurrent ? 'bg-primary animate-pulse' : 'bg-gray-300'}`}></div>
                            )}
                          </div>
                          <span className={`text-[11px] sm:text-xs font-medium text-center ${isCurrent ? 'text-primary font-bold' : 'text-gray-500'}`}>
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-8 text-center bg-gray-50 p-4 rounded-xl border border-gray-100">
                  <p className="text-sm text-gray-500 font-medium mb-1">Estimated Ready Time</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {order.slotLabel} <span className="text-sm font-normal text-muted-foreground ml-2">({formatRelativeTime(order.estimatedReadyAt || new Date())})</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Token & QR */}
          {(!isCancelled && currentStepIndex < 4) && (
            <Card className="border-none shadow-sm text-center">
              <CardContent className="p-8">
                <p className="text-sm font-medium text-gray-500 mb-2 uppercase tracking-widest">Pickup Token</p>
                <div 
                  className="w-full text-5xl sm:text-6xl font-mono font-bold tracking-[0.2em] text-primary mb-6 cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => {
                    navigator.clipboard.writeText(order.pickupToken);
                    toast.success("Token copied!");
                  }}
                >
                  {order.pickupToken}
                </div>
                
                <Dialog>
                  <DialogTrigger asChild>
                    <div className="inline-block cursor-pointer hover:scale-105 transition-transform">
                      <QRPattern payload={order.qrPayload} size={140} />
                      <p className="text-xs text-muted-foreground mt-3 flex items-center justify-center gap-1">
                        <Search className="w-3 h-3" /> Tap to enlarge
                      </p>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md flex flex-col items-center justify-center p-8 bg-white">
                    <p className="text-2xl font-mono font-bold tracking-widest text-primary mb-6">{order.pickupToken}</p>
                    <QRPattern payload={order.qrPayload} size={280} />
                    <p className="mt-6 text-center text-muted-foreground">Show this code at the counter for pickup.</p>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          )}

          {/* Items Summary */}
          <Card className="border-none shadow-sm">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg">Order Details</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-3 mb-6">
                {order.items?.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="font-medium">{item.quantity} x {item.itemNameSnapshot}</span>
                    <span className="text-muted-foreground">{formatINR((item.unitPrice || 0) * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-sm pt-4 border-t">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatINR(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span className="font-medium">- {formatINR(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Taxes & Fees</span>
                  <span className="font-medium">{formatINR(order.tax)}</span>
                </div>
                <div className="flex justify-between text-base font-bold pt-2 mt-2 border-t">
                  <span>Total</span>
                  <span className="text-primary">{formatINR(order.total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {(order.status === "PENDING" || order.status === "ACCEPTED") && !isCancelled && (
            <div className="flex justify-center pt-2">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full sm:w-auto px-8">Cancel Order</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel Order?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to cancel this order? This action cannot be undone. 
                      Since the vendor hasn't started preparing it yet, you will receive a full refund.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>No, keep it</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={handleCancel}
                      className="bg-destructive hover:bg-destructive/90 text-white"
                      disabled={cancelOrder.isPending}
                    >
                      Yes, cancel order
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}

          {/* Review Section */}
          {order.status === "COMPLETED" && !reviewSubmitted && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="border border-primary/20 shadow-md bg-primary/5">
                <CardHeader>
                  <CardTitle className="text-center">How was your food?</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-center gap-2 mb-6">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star}
                        className={`w-10 h-10 cursor-pointer transition-colors ${star <= rating ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-200 text-gray-300 hover:text-yellow-200'}`}
                        onClick={() => setRating(star)}
                      />
                    ))}
                  </div>
                  
                  <Textarea 
                    placeholder="Tell us what you liked (optional)"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="bg-white resize-none mb-4"
                  />
                  
                  <Button 
                    className="w-full" 
                    onClick={handleReview}
                    disabled={reviewOrder.isPending}
                  >
                    Submit Review
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
          
          {reviewSubmitted && (
            <Card className="bg-green-50 border-green-200 text-center">
              <CardContent className="p-6">
                <p className="font-medium text-green-800">Thanks for your review!</p>
              </CardContent>
            </Card>
          )}

        </div>
      </div>
    </div>
  );
}