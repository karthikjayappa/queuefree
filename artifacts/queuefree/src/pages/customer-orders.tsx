import { Link } from "wouter";
import { Clock, Search, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useListMyOrders } from "@workspace/api-client-react";
import { CUSTOMER_NAME } from "@/lib/demo";
import { formatINR, formatRelativeTime } from "@/lib/format";

export default function CustomerOrdersPage() {
  const { data, isLoading } = useListMyOrders({
    customerName: CUSTOMER_NAME
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "bg-orange-100 text-orange-800 border-orange-200";
      case "ACCEPTED": return "bg-blue-100 text-blue-800 border-blue-200";
      case "PREPARING": return "bg-purple-100 text-purple-800 border-purple-200";
      case "READY": return "bg-green-100 text-green-800 border-green-200";
      case "COMPLETED": return "bg-gray-100 text-gray-800 border-gray-200";
      case "CANCELLED": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "PENDING": return "Pending";
      case "ACCEPTED": return "Accepted";
      case "PREPARING": return "Preparing";
      case "READY": return "Ready for Pickup";
      case "COMPLETED": return "Completed";
      case "CANCELLED": return "Cancelled";
      default: return status;
    }
  };

  const activeOrders = data?.orders.filter(o => !["COMPLETED", "CANCELLED"].includes(o.status)) || [];
  const pastOrders = data?.orders.filter(o => ["COMPLETED", "CANCELLED"].includes(o.status)) || [];

  return (
    <div className="min-h-screen bg-gray-50 pb-24 pt-8">
      <div className="container mx-auto max-w-3xl px-4">
        <h1 className="text-3xl font-display font-bold mb-8">Your Orders</h1>

        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6 h-12">
            <TabsTrigger value="active" className="text-base rounded-md">Active Orders ({activeOrders.length})</TabsTrigger>
            <TabsTrigger value="past" className="text-base rounded-md">Past Orders</TabsTrigger>
          </TabsList>
          
          <TabsContent value="active" className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2].map(i => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)}
              </div>
            ) : activeOrders.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold mb-2">No active orders</h3>
                <p className="text-muted-foreground mb-6">You don't have any orders in progress.</p>
                <Link href="/explore">
                  <Button>Order Now</Button>
                </Link>
              </div>
            ) : (
              activeOrders.map(order => (
                <OrderCard key={order.id} order={order} getStatusColor={getStatusColor} getStatusLabel={getStatusLabel} />
              ))
            )}
          </TabsContent>
          
          <TabsContent value="past" className="space-y-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)}
              </div>
            ) : pastOrders.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold mb-2">No past orders</h3>
                <p className="text-muted-foreground mb-6">Your completed orders will appear here.</p>
                <Link href="/explore">
                  <Button>Explore Vendors</Button>
                </Link>
              </div>
            ) : (
              pastOrders.map(order => (
                <OrderCard key={order.id} order={order} getStatusColor={getStatusColor} getStatusLabel={getStatusLabel} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function OrderCard({ order, getStatusColor, getStatusLabel }: any) {
  const itemCount = order.items?.reduce((acc: number, item: any) => acc + item.quantity, 0) || 0;
  
  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow border-gray-200">
      <CardContent className="p-0">
        <div className="p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
          <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden border flex-shrink-0">
            <img src={order.vendor?.logoUrl} alt="" className="w-full h-full object-cover" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4 mb-1">
              <h3 className="font-bold text-lg truncate">{order.vendor?.name}</h3>
              <Badge variant="outline" className={`${getStatusColor(order.status)}`}>
                {getStatusLabel(order.status)}
              </Badge>
            </div>
            
            <p className="text-sm text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 mb-3">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {order.slot?.label}
              </span>
              <span>•</span>
              <span>{formatRelativeTime(order.createdAt)}</span>
            </p>
            
            <div className="flex flex-wrap items-center justify-between gap-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
              <div>
                <p className="font-mono font-bold text-primary tracking-widest">{order.token}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{itemCount} items • {formatINR(order.total)}</p>
              </div>
              <Link href={`/orders/${order.id}`}>
                <Button variant="secondary" size="sm" className="gap-2">
                  Track <ExternalLink className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}