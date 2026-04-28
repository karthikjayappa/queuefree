import { Link } from "wouter";
import { motion } from "framer-motion";
import { ChevronRight, Clock, Coffee, QrCode, Store, TrendingUp, IndianRupee, MapPin, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGetPlatformStats, useListFeaturedVendors } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/format";

export default function Home() {
  const { data: stats } = useGetPlatformStats();
  const { data: featuredVendors } = useListFeaturedVendors();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden bg-background">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] z-0"></div>
        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 rounded-full bg-primary/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-96 h-96 rounded-full bg-accent/10 blur-3xl"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="max-w-2xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary font-medium text-sm mb-6 border border-primary/20">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                  </span>
                  Zero Delivery Fees, Ever
                </div>
                <h1 className="text-5xl md:text-7xl font-display font-bold leading-[1.1] mb-6 text-foreground">
                  Order Ahead.<br />
                  <span className="text-primary">Skip the Queue.</span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
                  The smartest way to grab food at your college canteen or local food court. Pre-order, pick a slot, scan your QR, and walk out with hot food.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/explore">
                    <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-base rounded-xl">
                      Start Ordering — It's Free
                    </Button>
                  </Link>
                  <a href="#how-it-works">
                    <Button variant="outline" size="lg" className="w-full sm:w-auto h-14 px-8 text-base rounded-xl bg-white hover:bg-gray-50 border-gray-200">
                      See How It Works
                    </Button>
                  </a>
                </div>
              </motion.div>
            </div>
            
            <div className="relative mx-auto lg:mx-0 max-w-sm lg:max-w-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                {/* Phone Mockup */}
                <div className="relative w-[300px] h-[600px] bg-[#111] rounded-[40px] border-[8px] border-[#222] shadow-2xl mx-auto overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-6 bg-[#222] rounded-b-3xl w-40 mx-auto z-20"></div>
                  
                  {/* Phone Screen Content */}
                  <div className="absolute inset-0 bg-background flex flex-col p-4 pt-10">
                    <div className="text-center mb-6">
                      <h3 className="font-display font-bold text-lg mb-1">Order #Q492</h3>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/20 text-accent-foreground text-xs font-medium">
                        <div className="w-1.5 h-1.5 rounded-full bg-accent"></div>
                        Ready to pick up
                      </div>
                    </div>
                    
                    <Card className="border-none shadow-sm mb-4">
                      <CardContent className="p-4 flex flex-col items-center">
                        <p className="text-sm text-muted-foreground mb-2">Show this token at counter</p>
                        <div className="text-4xl font-mono font-bold tracking-widest text-primary mb-4 bg-primary/5 px-4 py-2 rounded-xl w-full text-center border border-primary/10">
                          AF3K9Z
                        </div>
                        <div className="w-40 h-40 bg-white rounded-xl flex items-center justify-center border-2 border-dashed border-gray-200 mb-2">
                          <QrCode className="w-24 h-24 text-gray-400" />
                        </div>
                      </CardContent>
                    </Card>
                    
                    <div className="mt-auto bg-white rounded-xl p-3 shadow-sm border border-border flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                          <Coffee className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">Raju's Canteen</p>
                          <p className="text-xs text-muted-foreground">Masala Dosa + Filter Coffee</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Floating Elements */}
                <motion.div 
                  animate={{ y: [0, -10, 0] }} 
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  className="absolute -right-8 top-20 bg-white p-3 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Saved ₹40</p>
                    <p className="text-xs text-muted-foreground">No delivery fee</p>
                  </div>
                </motion.div>
                
                <motion.div 
                  animate={{ y: [0, 10, 0] }} 
                  transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut", delay: 1 }}
                  className="absolute -left-12 bottom-32 bg-white p-3 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-3"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Ready in 4 min</p>
                    <p className="text-xs text-muted-foreground">Walking distance</p>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="bg-primary text-white py-8 relative z-20 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-x divide-white/20">
            <div>
              <p className="text-3xl md:text-4xl font-display font-bold mb-1">{stats?.totalOrders ? (stats.totalOrders / 1000).toFixed(1) + 'k+' : '10k+'}</p>
              <p className="text-primary-foreground/80 text-sm font-medium">Orders Served</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-display font-bold mb-1">{stats?.vendorCount || '50+'}</p>
              <p className="text-primary-foreground/80 text-sm font-medium">Canteens & Cafes</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-display font-bold mb-1">{stats?.averageRating?.toFixed(1) || '4.8'}★</p>
              <p className="text-primary-foreground/80 text-sm font-medium">Average Rating</p>
            </div>
            <div>
              <p className="text-3xl md:text-4xl font-display font-bold mb-1">
                {stats?.deliveryFeeSaved ? `₹${(stats.deliveryFeeSaved / 100000).toFixed(1)}L+` : '₹5L+'}
              </p>
              <p className="text-primary-foreground/80 text-sm font-medium">Delivery Fees Saved</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">How QueueFree Works</h2>
            <p className="text-muted-foreground">Three simple steps to bypass the crowd and get your food faster.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative max-w-5xl mx-auto">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-12 left-[16.66%] right-[16.66%] h-0.5 border-t-2 border-dashed border-primary/30 z-0"></div>
            
            {[
              {
                icon: Store,
                title: "1. Order & Pick a Time",
                desc: "Browse local canteens, select your items, and choose a convenient pickup slot."
              },
              {
                icon: Clock,
                title: "2. We Prep It",
                desc: "The vendor accepts your order and prepares it fresh for your arrival time."
              },
              {
                icon: QrCode,
                title: "3. Scan & Grab",
                desc: "Walk to the counter, show your token or scan the QR, and walk out."
              }
            ].map((step, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-2xl bg-white shadow-lg border border-gray-100 flex items-center justify-center mb-6">
                  <step.icon className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-2">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Pay For Delivery? */}
      <section className="py-20 bg-[#FFF0EB] border-y border-primary/10">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-primary/10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">Why pay for delivery when you're already going there?</h2>
              <p className="text-lg text-muted-foreground mb-6">
                Most students and office workers order from places within a 5-minute walk. Stop paying 30% extra in delivery fees and packaging charges for places you can just walk to.
              </p>
              <ul className="space-y-4">
                {[
                  "₹0 Delivery Fees",
                  "No 'Small Order' surcharges",
                  "Food doesn't sit in a sweaty bag",
                  "Stretch your legs between classes/meetings"
                ].map((point, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-accent" />
                    </div>
                    <span className="font-medium">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200">
              <h3 className="font-bold text-center mb-6 text-gray-500 uppercase tracking-wider text-sm">Cost Comparison</h3>
              
              <div className="space-y-6">
                <div className="flex justify-between items-end pb-4 border-b border-gray-200">
                  <div>
                    <p className="font-bold text-lg">Other Apps</p>
                    <p className="text-sm text-muted-foreground">Delivery</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500 line-through">₹220 Item</p>
                    <p className="text-sm text-red-500">+ ₹45 Delivery</p>
                    <p className="text-sm text-red-500">+ ₹25 Taxes/Fees</p>
                    <p className="font-bold text-xl mt-1">₹290 Total</p>
                  </div>
                </div>
                
                <div className="flex justify-between items-end">
                  <div>
                    <p className="font-bold text-lg text-primary">QueueFree</p>
                    <p className="text-sm text-muted-foreground">Pickup</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">₹220 Item</p>
                    <p className="text-sm text-green-600 font-medium">Free Pickup</p>
                    <p className="text-sm text-gray-500">+ ₹11 GST</p>
                    <p className="font-bold text-2xl text-primary mt-1">₹231 Total</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Loved by Students & Vendors</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              {
                quote: "I use this every day between classes. I order from the library, walk down, grab my cold coffee and I'm back. No more waiting 15 mins in the heat.",
                name: "Priya S.",
                role: "VIT Pune Student",
                bg: "bg-blue-50"
              },
              {
                quote: "During lunch break the rush used to be unmanageable. Now 40% of orders come through the app, we prep them in batches. Much smoother operations.",
                name: "Ramesh K.",
                role: "Canteen Owner",
                bg: "bg-orange-50"
              },
              {
                quote: "Saved literally thousands of rupees this month just by walking 5 mins to the food court instead of Swiggying it to my desk.",
                name: "Arjun M.",
                role: "Software Engineer",
                bg: "bg-green-50"
              }
            ].map((testimonial, i) => (
              <Card key={i} className={`border-none shadow-md ${testimonial.bg}`}>
                <CardContent className="p-8">
                  <div className="text-primary mb-4 text-4xl font-serif">"</div>
                  <p className="text-gray-700 font-medium mb-6 leading-relaxed">
                    {testimonial.quote}
                  </p>
                  <div>
                    <p className="font-bold text-gray-900">{testimonial.name}</p>
                    <p className="text-sm text-gray-500">{testimonial.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* For Vendors CTA */}
      <section className="py-20 bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <TrendingUp className="w-16 h-16 mx-auto mb-6 text-primary" />
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">Are you a vendor?</h2>
          <p className="text-lg text-white/70 mb-10">
            Join QueueFree to streamline your peak hours, reach more students, and manage orders with a simple tablet dashboard. No complicated POS required.
          </p>
          <Link href="/vendor-portal">
            <Button size="lg" variant="default" className="h-14 px-8 text-base rounded-xl">
              Open Vendor Dashboard
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
