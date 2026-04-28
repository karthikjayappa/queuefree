import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="bg-secondary text-secondary-foreground py-12 md:py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center">
                <span className="text-white font-display font-bold text-lg leading-none mt-[-2px]">Q</span>
              </div>
              <span className="font-display font-bold text-2xl tracking-tight">
                QueueFree
              </span>
            </Link>
            <p className="text-muted-foreground max-w-sm mb-6">
              Order ahead. Walk in. Walk out. The smartest way to eat at college, with zero delivery fees ever.
            </p>
            <div className="text-sm text-muted-foreground font-mono bg-white/5 inline-block px-3 py-1.5 rounded-lg border border-white/10">
              Made with ❤️ in India
            </div>
          </div>
          
          <div>
            <h3 className="font-bold mb-4">For Students</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/explore" className="hover:text-primary transition-colors">Explore Vendors</Link></li>
              <li><Link href="/dashboard/orders" className="hover:text-primary transition-colors">Track Order</Link></li>
              <li><a href="#" className="hover:text-primary transition-colors">Help & Support</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-bold mb-4">For Vendors</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/vendor-portal" className="hover:text-primary transition-colors">Vendor Dashboard</Link></li>
              <li><a href="#" className="hover:text-primary transition-colors">Partner with us</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Vendor App</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} QueueFree. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
