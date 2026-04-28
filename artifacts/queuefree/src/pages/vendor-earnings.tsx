import { Link } from "wouter";
import { ArrowLeft, TrendingUp, DollarSign, Wallet } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGetVendorEarnings, useListFeaturedVendors } from "@workspace/api-client-react";
import { formatINR } from "@/lib/format";

export default function VendorEarningsPage() {
  const { data: featured } = useListFeaturedVendors();
  const demoVendorId = featured?.vendors[0]?.id;

  const { data, isLoading } = useGetVendorEarnings(demoVendorId || "");

  if (isLoading || !demoVendorId) {
    return (
      <div className="min-h-screen bg-gray-50 pb-24 pt-8">
        <div className="container mx-auto px-4 max-w-5xl space-y-6">
          <Skeleton className="h-10 w-48 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
          </div>
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  const chartData = data.daily.map(d => ({
    ...d,
    displayDate: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
  }));

  return (
    <div className="min-h-screen bg-gray-50 pb-24 pt-8">
      <div className="container mx-auto px-4 max-w-5xl">
        
        <div className="mb-8">
          <Link href="/vendor-portal" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
          </Link>
          <h1 className="text-3xl font-display font-bold">Earnings & Payouts</h1>
          <p className="text-muted-foreground mt-1">Track your revenue and queuefree commissions.</p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="border-none shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Gross Revenue</p>
                <h3 className="text-2xl font-bold">{formatINR(data.totalGross)}</h3>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Platform Commission (10%)</p>
                <h3 className="text-2xl font-bold">{formatINR(data.totalCommission)}</h3>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm bg-primary/5 border-primary/10">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                <Wallet className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-primary">Net Payout</p>
                <h3 className="text-2xl font-bold text-primary">{formatINR(data.totalNet)}</h3>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-none shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-bold mb-6">Net Earnings (Last 7 Days)</h3>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                      <XAxis dataKey="displayDate" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} tickFormatter={(value) => `₹${value}`} />
                      <Tooltip 
                        cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        formatter={(value: number) => [formatINR(value), "Net Earnings"]}
                      />
                      <Bar dataKey="net" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={50} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardContent className="p-0">
                <div className="p-6 border-b">
                  <h3 className="font-bold">Daily Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[120px]">Date</TableHead>
                        <TableHead className="text-right">Orders</TableHead>
                        <TableHead className="text-right">Gross</TableHead>
                        <TableHead className="text-right">Commission</TableHead>
                        <TableHead className="text-right text-primary font-bold">Net</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {chartData.map((day) => (
                        <TableRow key={day.date}>
                          <TableCell className="font-medium">{day.displayDate}</TableCell>
                          <TableCell className="text-right">{day.orders}</TableCell>
                          <TableCell className="text-right">{formatINR(day.gross)}</TableCell>
                          <TableCell className="text-right text-red-500">-{formatINR(day.commission)}</TableCell>
                          <TableCell className="text-right font-bold text-primary">{formatINR(day.net)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div>
            <Card className="border-none shadow-sm mb-6 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-2">Next Payout</h3>
                <p className="text-sm text-gray-300 mb-6">Your earnings are transferred every Monday for the previous week.</p>
                <div className="text-4xl font-display font-bold text-white mb-2">
                  {formatINR(data.totalNet)}
                </div>
                <p className="text-sm text-green-400 font-medium">Processing on Mon 28th</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-bold mb-4">Payout Settings</h3>
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Bank Account</p>
                    <p className="font-bold text-sm">HDFC Bank •••• 4589</p>
                    <p className="text-xs text-muted-foreground mt-1">Raju's Canteen Pvt Ltd</p>
                  </div>
                  <Button variant="outline" className="w-full">Update Bank Details</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}