import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, Bike, Tag } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export default function RestaurantCard({ restaurant, basePath = '/restaurants' }) {
  const {
    id,
    slug,
    name,
    image,
    rating = 0,
    total_reviews = 0,
    cuisines = [],
    delivery_time_mins = 30,
    delivery_fee = 0,
    discount_text,
    is_open = true,
  } = restaurant;

  const target = `${basePath}/${slug || id}`;

  return (
    <Link
      to={target}
      className="group bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
    >
      <div className="relative h-48 overflow-hidden bg-zinc-100">
        <img
          src={
            image ||
            'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'
          }
          alt={name}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
            !is_open ? 'grayscale opacity-75' : ''
          }`}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        {discount_text && (
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500 text-white text-xs font-bold shadow">
            <Tag className="h-3 w-3" />
            {discount_text}
          </div>
        )}
        {!is_open && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-zinc-900/90 text-white text-xs font-semibold">
            Closed
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-zinc-900 group-hover:text-orange-600 transition-colors line-clamp-1">
              {name}
            </h3>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-xs font-bold shrink-0">
              <Star className="h-3 w-3 fill-current" />
              {Number(rating).toFixed(1)}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-1 line-clamp-1">
            {Array.isArray(cuisines) ? cuisines.join(', ') : cuisines || 'Multi-cuisine'}
            {total_reviews > 0 ? ` • ${total_reviews}+ reviews` : ''}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-600 font-medium">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-orange-500" />
            {delivery_time_mins} mins
          </span>
          <span className="inline-flex items-center gap-1">
            <Bike className="h-3.5 w-3.5 text-zinc-500" />
            {Number(delivery_fee) === 0 ? 'Free Delivery' : `${formatCurrency(delivery_fee)} delivery`}
          </span>
        </div>
      </div>
    </Link>
  );
}
