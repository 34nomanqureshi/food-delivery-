import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-zinc-900 text-zinc-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 text-white">
            <div className="w-8 h-8 rounded-xl bg-orange-500 flex items-center justify-center">
              <Flame className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-extrabold font-display">
              Crave<span className="text-orange-500">Dash</span>
            </span>
          </div>
          <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
            Discover top restaurants near you, order fresh meals, and track every delivery live to your doorstep.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="hover:text-orange-400 transition-colors">About Us</Link></li>
            <li><Link to="/restaurants" className="hover:text-orange-400 transition-colors">Browse Restaurants</Link></li>
            <li><Link to="/contact" className="hover:text-orange-400 transition-colors">Contact Support</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-orange-400 transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms-and-conditions" className="hover:text-orange-400 transition-colors">Terms & Conditions</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Partner Portals</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/restaurant/login" className="hover:text-orange-400 transition-colors">Restaurant Login</Link></li>
            <li><Link to="/restaurant/register" className="hover:text-orange-400 transition-colors">Partner With Us</Link></li>
            <li><Link to="/delivery/login" className="hover:text-orange-400 transition-colors">Delivery Partner Login</Link></li>
            <li><Link to="/delivery/register" className="hover:text-orange-400 transition-colors">Ride With CraveDash</Link></li>
            <li><Link to="/admin/login" className="hover:text-orange-400 transition-colors">Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Contact</h4>
          <ul className="space-y-2.5 text-sm text-zinc-400">
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-orange-500" /> Bengaluru, India</li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-orange-500" /> support@cravedash.in</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-orange-500" /> +91 80 4567 8900</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-zinc-800 py-5 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} CraveDash Technologies Pvt. Ltd. All rights reserved.
      </div>
    </footer>
  );
}
