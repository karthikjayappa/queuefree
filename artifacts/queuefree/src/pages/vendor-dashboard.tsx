import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Store, TrendingUp, Clock, AlertCircle, Maximize, CheckCircle2, Search, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useGetVendorDashboard, useUpdateVendorOrderStatus, useListFeaturedVendors, getGetVendorDashboardQueryKey, type Order, type OrderStatus } from "@workspace/api-client-react";
import { formatINR, formatRelativeTime } from "@/lib/format";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function VendorDashboard() {
  // Use first featured vendor as demo
  const { data: featured } = useListFeaturedVendors();
  const demoVendorId = featured?.vendors[0]?.id;

  const { data, isLoading } = useGetVendorDashboard(demoVendorId || "", {
    query: {
      queryKey: getGetVendorDashboardQueryKey(demoVendorId || ""),
      refetchInterval: 5000,
    }
  });

  const updateStatus = useUpdateVendorOrderStatus();
  const queryClient = useQueryClient();

  const [scanToken, setScanToken] = useState("");
  const [scanDialogOpen, setScanDialogOpen] = useState(false);

  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    try {
      await updateStatus.mutateAsync({
        orderId,
        data: { status }
      });
      queryClient.invalidateQueries({ queryKey: getGetVendorDashboardQueryKey(demoVendorId || "") });
      toast.success(`Order marked as ${status.toLowerCase()}`);
    } catch (e) {
      toast.error("Failed to update status");
    }
  };

  const handleScan = () => {
    if (!scanToken || !data) return;

    const token = scanToken.toUpperCase();
    const order = data.orders.find(o => o.pickupToken === token);

    if (order) {
      if (order.status === 'READY') {
        handleUpdateStatus(order.id, 'COMPLETED');
      } else if (order.status === 'PREPARING') {
        handleUpdateStatus(order.id, 'READY');
      } else if (order.status === 'ACCEPTED') {
        handleUpdateStatus(order.id, 'PREPARING');
      } else if (order.status === 'PENDING') {
        handleUpdateStatus(order.id, 'ACCEPTED');
      }
      setScanDialogOpen(false);
      setScanToken("");
    } else {
      toast.error("Order not found with this token");
    }
  };

  const pendingOrders = data?.orders.filter(o => o.status === 'PENDING') ?? [];
  const acceptedOrders = data?.orders.filter(o => o.status === 'ACCEPTED') ?? [];
  const preparingOrders = data?.orders.filter(o => o.status === 'PREPARING') ?? [];
  const readyOrders = data?.orders.filter(o => o.status === 'READY') ?? [];

  if (isLoading || !demoVendorId) {
    return (
      <div className="min-h-screen bg-gray-50 pb-24 pt-8">
        <div className="container mx-auto px-4 space-y-6">
          <Skeleton className="h-16 w-full max-w-sm rounded-xl mb-8" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-[500px] rounded-xl" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-gray-50 pb-24 pt-8">
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden border">
              <img src={featured?.vendors[0]?.logoUrl} alt="" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-display">{data.vendor.storeName} Console</h1>
              <p className="text-sm text-muted-foreground">Live orders dashboard</p>
            </div>
          </div>
          <Link href="/vendor-portal/earnings">
            <Button variant="outline" className="gap-2">
              View Earnings <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="border-none shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today's Orders</p>
                <h3 className="text-2xl font-bold">{data.todayOrders}</h3>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today's Revenue</p>
                <h3 className="text-2xl font-bold">{formatINR(data.todayRevenue)}</h3>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm ring-1 ring-orange-200 bg-orange-50/30">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Orders</p>
                <h3 className="text-2xl font-bold text-orange-600">{data.pendingCount}</h3>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Prep Time</p>
                <h3 className="text-2xl font-bold">{data.avgPrepTimeMins}m</h3>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chart */}
        <Card className="border-none shadow-sm mb-8">
          <CardContent className="p-6">
            <h3 className="font-bold mb-6">Orders Today</h3>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.hourlyOrders} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="orders" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorOrders)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <KanbanColumn 
            title="Incoming" 
            count={pendingOrders.length} 
            color="bg-red-50 text-red-700 border-red-200"
          >
            <AnimatePresence>
              {pendingOrders.map(order => (
                <KanbanCard 
                  key={order.id} 
                  order={order} 
                  actionLabel="Accept Order" 
                  onAction={() => handleUpdateStatus(order.id, 'ACCEPTED')} 
                  actionColor="bg-blue-600 hover:bg-blue-700"
                />
              ))}
            </AnimatePresence>
          </KanbanColumn>

          <KanbanColumn 
            title="Accepted" 
            count={acceptedOrders.length} 
            color="bg-blue-50 text-blue-700 border-blue-200"
          >
            <AnimatePresence>
              {acceptedOrders.map(order => (
                <KanbanCard 
                  key={order.id} 
                  order={order} 
                  actionLabel="Start Preparing" 
                  onAction={() => handleUpdateStatus(order.id, 'PREPARING')} 
                  actionColor="bg-purple-600 hover:bg-purple-700"
                />
              ))}
            </AnimatePresence>
          </KanbanColumn>

          <KanbanColumn 
            title="Preparing" 
            count={preparingOrders.length} 
            color="bg-purple-50 text-purple-700 border-purple-200"
          >
            <AnimatePresence>
              {preparingOrders.map(order => (
                <KanbanCard 
                  key={order.id} 
                  order={order} 
                  actionLabel="Mark Ready" 
                  onAction={() => handleUpdateStatus(order.id, 'READY')} 
                  actionColor="bg-green-600 hover:bg-green-700"
                />
              ))}
            </AnimatePresence>
          </KanbanColumn>

          <KanbanColumn 
            title="Ready for Pickup" 
            count={readyOrders.length} 
            color="bg-green-50 text-green-700 border-green-200"
          >
            <AnimatePresence>
              {readyOrders.map(order => (
                <KanbanCard 
                  key={order.id} 
                  order={order} 
                  actionLabel="Mark Picked Up" 
                  onAction={() => handleUpdateStatus(order.id, 'COMPLETED')} 
                  actionColor="bg-gray-800 hover:bg-gray-900"
                />
              ))}
            </AnimatePresence>
          </KanbanColumn>
        </div>

        {/* Floating Scan Button */}
        <Dialog open={scanDialogOpen} onOpenChange={setScanDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              size="lg" 
              className="fixed bottom-6 right-6 h-16 rounded-full shadow-2xl px-6 gap-3 bg-primary hover:bg-primary/90"
            >
              <Maximize className="w-5 h-5" />
              Scan QR / Token
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Enter Pickup Token</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-4">
              <Input 
                placeholder="e.g. AF3K9Z" 
                value={scanToken}
                onChange={(e) => setScanToken(e.target.value)}
                className="text-center font-mono text-2xl uppercase h-16"
                autoFocus
              />
              <Button size="lg" onClick={handleScan} className="w-full">
                Verify & Complete Order
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function KanbanColumn({ title, count, color, children }: any) {
  return (
    <div className="bg-gray-100 rounded-2xl p-3 flex flex-col h-full min-h-[500px]">
      <div className="flex items-center justify-between mb-4 px-1">
        <h3 className="font-bold text-sm text-gray-700 uppercase tracking-wider">{title}</h3>
        <div className={`px-2 py-0.5 rounded-full text-xs font-bold border ${color}`}>
          {count}
        </div>
      </div>
      <div className="space-y-3 flex-1">
        {children}
        {count === 0 && (
          <div className="h-full flex items-center justify-center text-muted-foreground text-sm py-10 border-2 border-dashed border-gray-200 rounded-xl">
            No orders
          </div>
        )}
      </div>
    </div>
  );
}

function KanbanCard({ order, actionLabel, onAction, actionColor }: any) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      className="bg-white p-4 rounded-xl shadow-sm border border-gray-200"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="text-2xl font-mono font-bold text-primary tracking-widest leading-none">
          {order.pickupToken}
        </div>
        <div className="text-xs text-muted-foreground bg-gray-50 px-2 py-1 rounded border">
          {formatRelativeTime(order.createdAt)}
        </div>
      </div>
      
      <div className="mb-3">
        <p className="font-bold text-sm">{order.customerName}</p>
        <p className="text-xs font-medium text-orange-600 bg-orange-50 inline-block px-1.5 rounded mt-1">
          {order.slotLabel}
        </p>
      </div>
      
      <div className="space-y-1 mb-4 border-t pt-3">
        {order.items?.map((item: any, i: number) => (
          <div key={i} className="flex justify-between text-xs">
            <span className="truncate pr-2">{item.quantity} x {item.itemNameSnapshot}</span>
          </div>
        ))}
      </div>
      
      {order.notes && (
        <div className="bg-yellow-50 text-yellow-800 text-xs p-2 rounded mb-4 border border-yellow-100">
          <span className="font-bold block mb-0.5">Notes:</span>
          {order.notes}
        </div>
      )}
      
      <Button 
        size="sm" 
        className={`w-full text-white ${actionColor}`} 
        onClick={onAction}
      >
        {actionLabel}
      </Button>
    </motion.div>
  );
}