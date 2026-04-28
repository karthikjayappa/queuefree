import { Link, useLocation } from "wouter";
import { ShoppingBag, Search, Menu, User, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/use-cart";
import { Badge } from "@/components/ui/badge";

export function Navbar() {
  const [location] = useLocation();
  const cartItems = useCartStore((state) => state.items);
  const itemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const isVendorPortal = location.startsWith("/vendor-portal");

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center">
              <span className="text-white font-display font-bold text-lg leading-none mt-[-2px]">Q</span>
            </div>
            <span className="font-display font-bold text-xl tracking-tight hidden sm:inline-block">
              QueueFree
            </span>
          </Link>
          
          {!isVendorPortal && (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
              <Link href="/explore" className="hover:text-foreground transition-colors">Explore</Link>
              <Link href="/dashboard/orders" className="hover:text-foreground transition-colors">My Orders</Link>
            </nav>
          )}
          {isVendorPortal && (
             <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
             <Link href="/vendor-portal" className="hover:text-foreground transition-colors">Orders</Link>
             <Link href="/vendor-portal/earnings" className="hover:text-foreground transition-colors">Earnings</Link>
           </nav>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {!isVendorPortal ? (
            <>
              <Link href="/explore">
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Search className="w-5 h-5" />
                </Button>
              </Link>
              <Link href="/checkout">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingBag className="w-5 h-5" />
                  {itemCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 px-1 min-w-[1.25rem] h-5 flex items-center justify-center text-[10px] bg-primary hover:bg-primary border-none text-white">
                      {itemCount}
                    </Badge>
                  )}
                </Button>
              </Link>
              <Link href="/vendor-portal">
                <Button variant="outline" size="sm" className="hidden sm:flex gap-2">
                  <Store className="w-4 h-4" />
                  For Vendors
                </Button>
              </Link>
            </>
          ) : (
            <Link href="/">
              <Button variant="outline" size="sm" className="hidden sm:flex gap-2">
                <User className="w-4 h-4" />
                Customer View
              </Button>
            </Link>
          )}
          
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
