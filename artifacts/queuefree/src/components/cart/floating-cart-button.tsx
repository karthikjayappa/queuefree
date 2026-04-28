import { useState } from "react";
import { Link } from "wouter";
import { ShoppingBag, X, Minus, Plus, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCartStore } from "@/store/use-cart";
import { formatINR } from "@/lib/format";

export function FloatingCartButton() {
  const [isOpen, setIsOpen] = useState(false);
  const cartStore = useCartStore();
  const itemCount = cartStore.items.reduce((acc, item) => acc + item.quantity, 0);

  if (itemCount === 0 || !cartStore.vendor) {
    return null;
  }

  const total = cartStore.getCartTotal();

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button 
          size="lg" 
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 h-14 rounded-full shadow-2xl px-6 gap-3 min-w-[280px] bg-primary hover:bg-primary/90 text-white border-4 border-white/20 animate-in slide-in-from-bottom-10"
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/20 text-sm font-bold">
            {itemCount}
          </div>
          <span className="flex-1 font-semibold text-left">View Cart</span>
          <span className="font-bold">{formatINR(total)}</span>
        </Button>
      </SheetTrigger>
      
      <SheetContent side="right" className="w-full sm:max-w-md flex flex-col bg-background p-0 border-l">
        <SheetHeader className="p-6 border-b text-left bg-card">
          <SheetTitle className="font-display flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-primary" />
            Your Order
          </SheetTitle>
          <p className="text-sm text-muted-foreground mt-1">
            from <span className="font-semibold text-foreground">{cartStore.vendor.storeName}</span>
          </p>
        </SheetHeader>

        <ScrollArea className="flex-1 p-6">
          <div className="space-y-6">
            {cartStore.items.map((item) => (
              <div key={item.menuItemId} className="flex gap-4">
                <div className="w-16 h-16 rounded-lg bg-muted overflow-hidden flex-shrink-0 border border-border">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <ShoppingBag className="w-6 h-6 opacity-20" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <div className={`w-3 h-3 rounded-sm border flex items-center justify-center ${item.isVeg ? 'border-green-600' : 'border-red-600'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`}></div>
                        </div>
                        <h4 className="font-semibold text-sm leading-tight line-clamp-2">{item.name}</h4>
                      </div>
                      <p className="text-primary font-bold text-sm mt-1">{formatINR(item.price)}</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive -mt-1 -mr-2"
                      onClick={() => cartStore.removeItem(item.menuItemId)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center bg-muted rounded-full border">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full"
                        onClick={() => cartStore.updateQuantity(item.menuItemId, item.quantity - 1)}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 rounded-full"
                        onClick={() => cartStore.updateQuantity(item.menuItemId, item.quantity + 1)}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="p-6 border-t bg-card mt-auto space-y-4">
          <div className="flex justify-between items-center text-sm font-medium">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatINR(total)}</span>
          </div>
          
          <Link href="/checkout" onClick={() => setIsOpen(false)}>
            <Button size="lg" className="w-full h-14 rounded-xl text-base gap-2">
              Proceed to Checkout
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}