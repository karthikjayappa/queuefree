import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Search, MapPin, Star, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useListVendors, type VendorCategory } from "@workspace/api-client-react";
import { formatINR } from "@/lib/format";

const CATEGORIES: { label: string; value: VendorCategory | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "Canteen", value: "CANTEEN" },
  { label: "Food Court", value: "FOOD_COURT" },
  { label: "Cafe", value: "CAFE" },
  { label: "Bakery", value: "BAKERY" },
  { label: "Takeaway", value: "TAKEAWAY" },
];

export default function ExplorePage() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<VendorCategory | "ALL">("ALL");
  const [openNow, setOpenNow] = useState(false);
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading } = useListVendors({
    search: debouncedSearch || undefined,
    category: activeCategory !== "ALL" ? activeCategory : undefined,
    openNow: openNow || undefined,
    vegOnly: vegOnly || undefined,
  });

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="bg-primary/5 border-b border-primary/10 pt-10 pb-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <h1 className="text-3xl md:text-5xl font-display font-bold mb-4">
            Discover food.<br />
            <span className="text-primary">Skip the line.</span>
          </h1>
          <p className="text-muted-foreground text-lg mb-8 max-w-2xl">
            Find the best campus canteens and cafes. Order ahead and walk out with your food while others wait.
          </p>

          <div className="relative max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vendors or dishes..." 
              className="w-full pl-10 h-14 bg-white rounded-xl shadow-sm border-gray-200 text-base"
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap gap-2 mb-8">
          <Button 
            variant={activeCategory === "ALL" ? "default" : "outline"} 
            className="rounded-full"
            onClick={() => setActiveCategory("ALL")}
          >
            All
          </Button>
          <Button 
            variant={openNow ? "default" : "outline"} 
            className="rounded-full"
            onClick={() => setOpenNow(!openNow)}
          >
            Open Now
          </Button>
          <Button 
            variant={vegOnly ? "default" : "outline"} 
            className="rounded-full"
            onClick={() => setVegOnly(!vegOnly)}
          >
            Veg Only
          </Button>
          <div className="w-[1px] h-8 bg-border mx-2 self-center"></div>
          {CATEGORIES.slice(1).map(cat => (
            <Button 
              key={cat.value}
              variant={activeCategory === cat.value ? "default" : "outline"} 
              className="rounded-full"
              onClick={() => setActiveCategory(cat.value)}
            >
              {cat.label}
            </Button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="space-y-3">
                <Skeleton className="w-full aspect-video rounded-xl" />
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ))}
          </div>
        ) : data?.vendors.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">No vendors found</h3>
            <p className="text-muted-foreground mb-6">Try adjusting your filters or search term.</p>
            <Button onClick={() => {
              setSearch("");
              setActiveCategory("ALL");
              setOpenNow(false);
              setVegOnly(false);
            }}>
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.vendors.map((vendor) => (
              <Link key={vendor.id} href={`/vendor/${vendor.slug}`}>
                <Card className="overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300 border-border group h-full flex flex-col bg-white">
                  <div className="relative aspect-[16/9] w-full overflow-hidden">
                    <img 
                      src={vendor.bannerUrl} 
                      alt={vendor.storeName} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    
                    <div className="absolute top-3 right-3">
                      {vendor.isOpen ? (
                        <Badge className="bg-green-500/90 hover:bg-green-500 text-white backdrop-blur-sm border-none shadow-sm">
                          Open
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-black/50 text-white backdrop-blur-sm border-white/10">
                          Closed
                        </Badge>
                      )}
                    </div>
                    
                    <div className="absolute -bottom-6 left-4 border-4 border-white rounded-xl overflow-hidden shadow-sm bg-white">
                      <img src={vendor.logoUrl} alt="" className="w-16 h-16 object-cover" />
                    </div>
                  </div>
                  
                  <CardContent className="pt-8 pb-5 px-5 flex flex-col flex-grow">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-display font-bold text-lg leading-tight group-hover:text-primary transition-colors">{vendor.storeName}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                          {vendor.category}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-lg border border-gray-100">
                        <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-bold">{vendor.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    
                    <div className="mt-auto pt-4 flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="truncate max-w-[120px]">{vendor.address}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{vendor.avgPrepTimeMins} min</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}