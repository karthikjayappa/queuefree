import { useState, useMemo } from "react";
import { useRoute, Link } from "wouter";
import { Star, MapPin, Clock, Info, Check, Plus, Minus, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useGetVendorBySlug, useGetVendorReviews } from "@workspace/api-client-react";
import { useCartStore } from "@/store/use-cart";
import { formatINR, formatRelativeTime } from "@/lib/format";
import { toast } from "sonner";

export default function VendorPage() {
  const [, params] = useRoute("/vendor/:slug");
  const slug = params?.slug || "";
  
  const { data: vendor, isLoading: vendorLoading } = useGetVendorBySlug(slug);

  const { data: reviewsData, isLoading: reviewsLoading } = useGetVendorReviews(vendor?.id || "");

  const cartStore = useCartStore();
  const [replaceCartItem, setReplaceCartItem] = useState<any>(null);

  const handleAddItem = (item: any) => {
    if (!vendor) return;
    
    if (cartStore.vendor && cartStore.vendor.id !== vendor.id) {
      setReplaceCartItem(item);
      return;
    }
    
    cartStore.addItem(vendor, {
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      imageUrl: item.imageUrl,
      isVeg: item.isVeg
    });
    
    toast.success("Added to cart");
  };

  const confirmReplaceCart = () => {
    if (!vendor || !replaceCartItem) return;
    
    cartStore.clearCart();
    cartStore.addItem(vendor, {
      menuItemId: replaceCartItem.id,
      name: replaceCartItem.name,
      price: replaceCartItem.price,
      imageUrl: replaceCartItem.imageUrl,
      isVeg: replaceCartItem.isVeg
    });
    
    setReplaceCartItem(null);
    toast.success("Cart replaced and item added");
  };

  if (vendorLoading) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <Skeleton className="w-full h-64 md:h-80" />
        <div className="container mx-auto px-4 max-w-4xl -mt-16 relative z-10">
          <Skeleton className="w-32 h-32 rounded-2xl mb-4" />
          <Skeleton className="h-10 w-2/3 mb-2" />
          <Skeleton className="h-6 w-1/3 mb-6" />
        </div>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-center">
        <Search className="w-12 h-12 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Vendor not found</h2>
        <p className="text-muted-foreground mb-6">The vendor you're looking for doesn't exist or has been removed.</p>
        <Link href="/explore">
          <Button>Browse Vendors</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero */}
      <div className="relative w-full h-64 md:h-80 bg-muted">
        <img 
          src={vendor.bannerUrl} 
          alt={vendor.storeName} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
      </div>

      <div className="container mx-auto px-4 max-w-4xl relative z-10 -mt-20">
        <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 mb-8">
          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-4 border-white shadow-md bg-white -mt-16 sm:-mt-20 flex-shrink-0">
              <img src={vendor.logoUrl} alt={vendor.storeName} className="w-full h-full object-cover" />
            </div>
            
            <div className="flex-1 w-full">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
                <h1 className="text-3xl md:text-4xl font-display font-bold">{vendor.storeName}</h1>
                {vendor.isOpen ? (
                  <Badge className="bg-green-500 hover:bg-green-600 text-white font-semibold">Open Now</Badge>
                ) : (
                  <Badge variant="secondary">Closed</Badge>
                )}
              </div>
              
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground mb-4">
                <span className="font-medium text-foreground">{vendor.category}</span>
                <span className="flex items-center gap-1 bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-md font-bold">
                  <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
                  {vendor.rating.toFixed(1)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {vendor.avgPrepTimeMins} min prep
                </span>
              </div>
              
              <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{vendor.address}</span>
              </p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="menu" className="w-full">
          <TabsList className="w-full grid grid-cols-2 mb-8 rounded-xl h-14 p-1">
            <TabsTrigger value="menu" className="rounded-lg text-base data-[state=active]:bg-white data-[state=active]:shadow-sm">Menu</TabsTrigger>
            <TabsTrigger value="reviews" className="rounded-lg text-base data-[state=active]:bg-white data-[state=active]:shadow-sm">Reviews</TabsTrigger>
          </TabsList>
          
          <TabsContent value="menu" className="mt-0">
            {/* Categories nav */}
            <div className="flex overflow-x-auto pb-4 mb-6 gap-2 scrollbar-hide sticky top-16 bg-background/95 backdrop-blur-sm z-30 py-4 -mx-4 px-4 sm:mx-0 sm:px-0">
              {vendor.menu.map((category) => (
                <Button 
                  key={category.id} 
                  variant="outline" 
                  className="rounded-full whitespace-nowrap bg-white"
                  onClick={() => {
                    document.getElementById(`category-${category.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                >
                  {category.name}
                </Button>
              ))}
            </div>

            <div className="space-y-12">
              {vendor.menu.map((category) => (
                <div key={category.id} id={`category-${category.id}`} className="scroll-mt-32">
                  <h3 className="text-2xl font-display font-bold mb-6 flex items-center gap-2">
                    {category.name}
                    <span className="text-sm font-normal text-muted-foreground bg-muted px-2 py-1 rounded-full">
                      {category.items.length}
                    </span>
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {category.items.map((item) => {
                      const cartItem = cartStore.items.find(i => i.menuItemId === item.id);
                      
                      return (
                        <Card key={item.id} className="overflow-hidden border-border/50 hover:border-border transition-colors">
                          <CardContent className="p-4 flex gap-4 h-full relative">
                            {!item.isAvailable && (
                              <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center">
                                <Badge variant="secondary" className="text-sm border shadow-sm">Sold Out</Badge>
                              </div>
                            )}
                            
                            <div className="flex-1 flex flex-col">
                              <div className="flex items-start gap-2 mb-1">
                                <div className={`mt-1 flex-shrink-0 w-4 h-4 rounded-sm border flex items-center justify-center ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                                  <div className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`}></div>
                                </div>
                                <h4 className="font-bold text-base leading-tight">{item.name}</h4>
                              </div>
                              
                              <p className="text-sm font-bold text-primary mb-2">{formatINR(item.price)}</p>
                              
                              {item.description && (
                                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                                  {item.description}
                                </p>
                              )}
                              
                              <div className="mt-auto pt-2">
                                {cartItem ? (
                                  <div className="flex items-center gap-3 bg-primary/5 rounded-full border border-primary/20 w-fit">
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-8 w-8 rounded-full text-primary hover:text-primary hover:bg-primary/10"
                                      onClick={() => cartStore.updateQuantity(item.id, cartItem.quantity - 1)}
                                    >
                                      <Minus className="w-4 h-4" />
                                    </Button>
                                    <span className="w-6 text-center font-bold text-primary">{cartItem.quantity}</span>
                                    <Button 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-8 w-8 rounded-full text-primary hover:text-primary hover:bg-primary/10"
                                      onClick={() => cartStore.updateQuantity(item.id, cartItem.quantity + 1)}
                                    >
                                      <Plus className="w-4 h-4" />
                                    </Button>
                                  </div>
                                ) : (
                                  <Button 
                                    variant="outline" 
                                    className="rounded-full px-6 border-primary/20 text-primary hover:bg-primary hover:text-white"
                                    onClick={() => handleAddItem(item)}
                                    disabled={!item.isAvailable || !vendor.isOpen}
                                  >
                                    Add
                                  </Button>
                                )}
                              </div>
                            </div>
                            
                            {item.imageUrl && (
                              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
                                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="reviews" className="mt-0">
            {reviewsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-32 w-full rounded-2xl" />
                <Skeleton className="h-24 w-full rounded-2xl" />
                <Skeleton className="h-24 w-full rounded-2xl" />
              </div>
            ) : reviewsData?.reviews.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <Star className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold mb-2">No reviews yet</h3>
                <p className="text-muted-foreground">Be the first to review after your order!</p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Rating summary */}
                <div className="bg-white rounded-2xl p-6 border shadow-sm flex flex-col md:flex-row gap-8 items-center">
                  <div className="text-center md:w-1/3">
                    <p className="text-5xl font-display font-bold text-gray-900 mb-2">{vendor.rating.toFixed(1)}</p>
                    <div className="flex justify-center gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star key={star} className={`w-5 h-5 ${star <= Math.round(vendor.rating) ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-100 text-gray-200'}`} />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">{reviewsData?.reviews.length || 0} reviews</p>
                  </div>
                  
                  <div className="flex-1 w-full space-y-2">
                    {/* Compute distribution */}
                    {[5, 4, 3, 2, 1].map(star => {
                      const count = reviewsData?.reviews.filter(r => r.rating === star).length || 0;
                      const total = reviewsData?.reviews.length || 1;
                      const percent = (count / total) * 100;
                      
                      return (
                        <div key={star} className="flex items-center gap-3 text-sm">
                          <div className="w-12 flex items-center justify-end gap-1">
                            <span>{star}</span>
                            <Star className="w-3.5 h-3.5 text-gray-400" />
                          </div>
                          <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${percent}%` }}></div>
                          </div>
                          <div className="w-8 text-right text-muted-foreground text-xs">{count}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                {/* Review list */}
                <div className="space-y-4">
                  {reviewsData?.reviews.map((review) => (
                    <Card key={review.id} className="border-none shadow-sm bg-white">
                      <CardContent className="p-5">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                              {review.customerName.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-sm">{review.customerName}</p>
                              <p className="text-xs text-muted-foreground">{formatRelativeTime(review.createdAt)}</p>
                            </div>
                          </div>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star key={star} className={`w-3.5 h-3.5 ${star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'fill-gray-100 text-gray-200'}`} />
                            ))}
                          </div>
                        </div>
                        {review.comment && (
                          <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <AlertDialog open={!!replaceCartItem} onOpenChange={(open) => !open && setReplaceCartItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace cart?</AlertDialogTitle>
            <AlertDialogDescription>
              Your cart contains items from <strong>{cartStore.vendor?.storeName}</strong>. 
              Would you like to clear it and start a new order from <strong>{vendor?.storeName}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmReplaceCart} className="bg-primary hover:bg-primary/90 text-white">
              Replace Cart
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}