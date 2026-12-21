import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Heart, ShoppingCart, Plus } from 'lucide-react';
import VegBadge from './VegBadge';
import { formatCurrency, getDiscountPercent } from '../../utils/formatters';

export default function FoodCard({
  item,
  onAddToCart,
  onToggleFavorite,
  isFavorite = false,
  detailBasePath = '/foods',
}) {
  const {
    id,
    name,
    restaurant_name,
    image,
    price,
    discounted_price,
    food_type = 'veg',
    rating = 0,
    is_available = true,
  } = item;

  const hasDiscount = discounted_price && Number(discounted_price) < Number(price);
  const effectivePrice = hasDiscount ? discounted_price : price;
  const discountPct = getDiscountPercent(price, discounted_price);

  return (
    <div className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col">
      <div className="relative h-44 bg-zinc-100 overflow-hidden">
        <Link to={`${detailBasePath}/${id}`}>
          <img
            src={
              image ||
              'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'
            }
            alt={name}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </Link>
        {discountPct > 0 && (
          <span className="absolute top-3 left-3 px-2 py-0.5 rounded-lg bg-orange-500 text-white text-xs font-bold">
            {discountPct}% OFF
          </span>
        )}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(item)}
            className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-xs transition-colors cursor-pointer ${
              isFavorite ? 'bg-red-500 text-white' : 'bg-white/90 text-zinc-600 hover:text-red-500'
            }`}
            aria-label="Toggle favorite"
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <VegBadge type={food_type} />
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
              <Star className="h-3 w-3 fill-current" />
              {Number(rating).toFixed(1)}
            </span>
          </div>
          <Link to={`${detailBasePath}/${id}`}>
            <h3 className="mt-2 text-base font-bold text-zinc-900 hover:text-orange-600 line-clamp-1">{name}</h3>
          </Link>
          {restaurant_name && <p className="text-xs text-zinc-500 line-clamp-1 mt-0.5">{restaurant_name}</p>}
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-extrabold text-zinc-900">{formatCurrency(effectivePrice)}</span>
            {hasDiscount && <span className="text-xs text-zinc-400 line-through">{formatCurrency(price)}</span>}
          </div>
          <button
            type="button"
            disabled={!is_available}
            onClick={() => onAddToCart?.(item)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 disabled:bg-zinc-200 disabled:text-zinc-500 text-white text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {is_available ? (
              <>
                <ShoppingCart className="h-3.5 w-3.5" />
                Add
                <Plus className="h-3 w-3" />
              </>
            ) : (
              'Unavailable'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
