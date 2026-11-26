import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  SlidersHorizontal,
  Star,
  CheckCircle2,
  Zap,
  Truck,
  ShieldCheck,
  Plus,
  Minus,
  ShoppingCart,
  X,
  CreditCard,
  MapPin,
  Clock,
  ChevronRight,
  Heart,
  Eye,
  ArrowRight,
  Sparkles,
  BadgePercent,
  Check,
  RotateCcw,
  Package,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useSystemState } from '../../context/SystemStateContext';

export function CustomerStoreView({ onOrderSuccess, onGoToOrders }) {
  const {
    products,
    customerProfile,
    placeOrder,
    showToast,
    logCrossDashboardActivity,
  } = useSystemState();

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Products');
  const [sortBy, setSortBy] = useState('featured');

  // Quantities for each product in the catalog: { [sku]: number }
  const [itemQuantities, setItemQuantities] = useState({});

  // Cart State: Array of { product, qty }
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Quick View Modal
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // 1-Click Instant Buy Modal Product
  const [instantBuyProduct, setInstantBuyProduct] = useState(null);
  const [instantBuyQty, setInstantBuyQty] = useState(1);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('UPI AutoPay (Google Pay / PhonePe)');
  const [selectedSpeed, setSelectedSpeed] = useState('Express Direct (Same-Day Green Corridor)');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Categories list
  const categories = [
    'All Products',
    'Electronics & Computing',
    'Audio & Wearables',
    'Home & Smart Living',
    'Health & Pharmaceuticals',
    'Logistics & Packaging',
  ];

  // Get current quantity for a product
  const getQty = (sku) => itemQuantities[sku] || 1;

  // Modify quantity
  const handleQtyChange = (sku, delta) => {
    setItemQuantities((prev) => ({
      ...prev,
      [sku]: Math.max(1, Math.min(25, (prev[sku] || 1) + delta)),
    }));
  };

  // Add to Cart
  const handleAddToCart = (product) => {
    const qty = getQty(product.sku);
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.sku === product.sku);
      if (existing) {
        return prev.map((item) =>
          item.product.sku === product.sku
            ? { ...item, qty: item.qty + qty }
            : item
        );
      }
      return [...prev, { product, qty }];
    });

    showToast(`Added ${qty}x ${product.name} to cart!`, 'success');
  };

  // Cart Quantity Modifier
  const handleUpdateCartQty = (sku, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.product.sku === sku) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  // Remove from cart
  const handleRemoveFromCart = (sku) => {
    setCartItems((prev) => prev.filter((item) => item.product.sku !== sku));
    showToast('Item removed from cart', 'info');
  };

  // Filter & Sort Products
  const filteredProducts = products.filter((prod) => {
    const matchesCategory =
      selectedCategory === 'All Products' || prod.category === selectedCategory;
    const matchesSearch =
      (prod.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (prod.subtitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (prod.sku || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return (a.price || 0) - (b.price || 0);
    if (sortBy === 'price-high') return (b.price || 0) - (a.price || 0);
    if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
    return 0; // 'featured'
  });

  // Cart Calculations
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + (item.product.price || 0) * item.qty,
    0
  );
  const cartGst = Math.round(cartSubtotal * 0.18);
  const cartDelivery = cartSubtotal > 500 ? 0 : 50;
  const cartGrandTotal = cartSubtotal + cartGst + cartDelivery;
  const cartItemsCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  // Execute Order Placement (Real E-Commerce Order - Zero Mock)
  const handleExecutePurchase = async (productsToBuy, paymentMethodUsed, deliveryType) => {
    setIsSubmittingOrder(true);
    try {
      const placedOrders = [];

      for (const item of productsToBuy) {
        const order = await placeOrder({
          product: item.product,
          qty: item.qty,
          priority: item.product.defaultPriority || 'P2 High-Value',
          deliverySpeed: deliveryType || 'Express Direct',
          customerName: customerProfile?.name || 'Praveen',
          address: customerProfile?.deliveryAddress || 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014',
          paymentMethod: paymentMethodUsed,
        });
        placedOrders.push(order);
      }

      if (logCrossDashboardActivity) {
        logCrossDashboardActivity(
          'E-Commerce Store (Client Portal)',
          `Customer ${customerProfile?.name || 'Praveen'} ordered ${productsToBuy.length} item(s) for ₹${cartGrandTotal.toLocaleString('en-IN')}. FastLogix green corridor scheduled.`
        );
      }

      // Confetti celebration
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6'],
        });
      } catch {}

      showToast(`Purchase Confirmed! ${productsToBuy.length} order(s) placed and routed to warehouse picking dock.`, 'success');

      // Clear cart or instant modal
      setCartItems([]);
      setIsCartOpen(false);
      setInstantBuyProduct(null);

      if (onOrderSuccess) onOrderSuccess(placedOrders);
      if (onGoToOrders) onGoToOrders();
    } catch {
      showToast('Error processing order. Please try again.', 'error');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-150 font-sans">
      {/* ========================================================= */}
      {/* 1. STORE HEADER BANNER WITH SEARCH & CART BUTTON          */}
      {/* ========================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <ShoppingBag className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2 flex-wrap">
                <span>Verified E-Commerce Store</span>
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Tamper-Evident Packaging Guaranteed
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Real-time inventory from Pune & Chakan Mega Hubs. Direct dispatched with cryptographic weighing and temperature-controlled cold-chain transit.
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls: Search & Cart Floating Pill */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products, specs, SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-800 placeholder-slate-400"
            />
          </div>

          {/* Cart Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer relative"
          >
            <ShoppingCart className="w-4 h-4 text-blue-400" />
            <span>Cart</span>
            {cartItemsCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-blue-600 text-white font-mono text-[10px] font-bold">
                {cartItemsCount}
              </span>
            )}
            {cartSubtotal > 0 && (
              <span className="font-mono text-emerald-400 border-l border-slate-700 pl-2">
                ₹{cartSubtotal.toLocaleString('en-IN')}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. CATEGORIES FILTER BAR & SORTING CONTROLS               */}
      {/* ========================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none text-xs">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 text-xs flex-shrink-0">
          <span className="text-slate-500 font-medium">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 font-semibold text-slate-700 cursor-pointer focus:outline-none"
          >
            <option value="featured">Featured & Recommended</option>
            <option value="rating">Customer Rating: High to Low</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. PRODUCT CARDS GRID (REAL E-COMMERCE CARDS)             */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {sortedProducts.map((prod) => {
          const qty = getQty(prod.sku);
          const hasDiscount = prod.originalPrice && prod.originalPrice > prod.price;
          const discountPct = hasDiscount
            ? Math.round(((prod.originalPrice - prod.price) / prod.originalPrice) * 100)
            : 0;

          return (
            <div
              key={prod.sku}
              className="bg-white rounded-3xl border border-slate-200 shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between overflow-hidden group"
            >
              {/* Product Image Stage */}
              <div className="relative aspect-4/3 bg-slate-100 overflow-hidden cursor-pointer" onClick={() => setQuickViewProduct(prod)}>
                <img
                  src={prod.image}
                  alt={prod.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Badges on Image */}
                <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start">
                  {prod.tag && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white shadow-xs">
                      {prod.tag}
                    </span>
                  )}
                  {hasDiscount && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white shadow-xs">
                      {discountPct}% OFF
                    </span>
                  )}
                </div>

                {/* Quick View Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setQuickViewProduct(prod);
                  }}
                  className="absolute bottom-2.5 right-2.5 p-2 rounded-xl bg-white/90 hover:bg-white text-slate-800 shadow-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  title="Quick View Specifications"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>

              {/* Product Content Body */}
              <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between text-xs">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span className="font-mono">{prod.sku}</span>
                    <div className="flex items-center gap-1 font-bold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{prod.rating || 4.8}</span>
                      <span className="text-slate-400 font-normal">({prod.reviewsCount || 120})</span>
                    </div>
                  </div>

                  <h3
                    onClick={() => setQuickViewProduct(prod)}
                    className="font-extrabold text-sm text-slate-900 group-hover:text-blue-600 transition-colors leading-snug cursor-pointer line-clamp-1"
                  >
                    {prod.name}
                  </h3>

                  <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                    {prod.subtitle}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {/* Price Row */}
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-black text-slate-900 font-mono">
                      ₹{(prod.price || 0).toLocaleString('en-IN')}
                    </span>
                    {hasDiscount && (
                      <span className="text-xs text-slate-400 line-through font-mono">
                        ₹{(prod.originalPrice || 0).toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  {/* Stock & Delivery Info */}
                  <div className="space-y-1 text-[11px]">
                    <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      <span>In Stock ({prod.availableQty || 30} available at Pune Hub)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Truck className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                      <span className="truncate">{prod.leadTime || 'Same-day delivery in Pune'}</span>
                    </div>
                  </div>

                  {/* Quantity and Action Buttons Row */}
                  <div className="pt-2 flex items-center gap-2">
                    {/* Qty Modifier */}
                    <div className="inline-flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200">
                      <button
                        onClick={() => handleQtyChange(prod.sku, -1)}
                        className="w-7 h-7 flex items-center justify-center text-slate-700 hover:bg-white rounded-lg transition-colors cursor-pointer text-xs font-bold"
                      >
                        -
                      </button>
                      <span className="w-7 text-center font-bold font-mono text-xs text-slate-900">
                        {qty}
                      </span>
                      <button
                        onClick={() => handleQtyChange(prod.sku, 1)}
                        className="w-7 h-7 flex items-center justify-center text-slate-700 hover:bg-white rounded-lg transition-colors cursor-pointer text-xs font-bold"
                      >
                        +
                      </button>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      onClick={() => handleAddToCart(prod)}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors flex items-center justify-center gap-1 cursor-pointer"
                      title="Add to Shopping Cart"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 text-slate-600" />
                      <span>Cart</span>
                    </button>

                    {/* Buy Now Button (Instant Purchase) */}
                    <button
                      onClick={() => {
                        setInstantBuyProduct(prod);
                        setInstantBuyQty(qty);
                      }}
                      className="py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Buy</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* 4. SLIDE-OVER SHOPPING CART DRAWER                        */}
      {/* ========================================================= */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-200 p-5 space-y-4">
            {/* Cart Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-blue-600" />
                <h2 className="font-bold text-base text-slate-900">
                  Your Shopping Cart ({cartItemsCount})
                </h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {cartItems.length > 0 ? (
                cartItems.map((item) => (
                  <div
                    key={item.product.sku}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3 text-xs"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-14 h-14 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-slate-900 truncate">
                        {item.product.name}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {item.product.sku} • ₹{(item.product.price || 0).toLocaleString('en-IN')}
                      </div>

                      {/* Qty modifier inside cart */}
                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center bg-white rounded-lg border border-slate-200">
                          <button
                            onClick={() => handleUpdateCartQty(item.product.sku, -1)}
                            className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-l cursor-pointer font-bold"
                          >
                            -
                          </button>
                          <span className="w-6 text-center font-mono font-bold text-slate-800 text-[11px]">
                            {item.qty}
                          </span>
                          <button
                            onClick={() => handleUpdateCartQty(item.product.sku, 1)}
                            className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-r cursor-pointer font-bold"
                          >
                            +
                          </button>
                        </div>

                        <div className="font-mono font-extrabold text-slate-900">
                          ₹{((item.product.price || 0) * item.qty).toLocaleString('en-IN')}
                        </div>

                        <button
                          onClick={() => handleRemoveFromCart(item.product.sku)}
                          className="text-slate-400 hover:text-rose-600 text-[11px] font-medium transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-16 space-y-3">
                  <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <div className="text-sm font-bold text-slate-800">Your cart is empty</div>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Browse our authenticated products and add items to your cart for instant same-day delivery.
                  </p>
                </div>
              )}
            </div>

            {/* Cart Footer & Checkout */}
            {cartItems.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-3 text-xs">
                {/* Delivery Destination */}
                <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200 flex items-start gap-2 text-[11px]">
                  <MapPin className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                  <div className="text-slate-700 truncate">
                    <span className="font-bold text-slate-900 block truncate">
                      Deliver to: {customerProfile?.name || 'Praveen'}
                    </span>
                    <span className="text-slate-500 truncate block">
                      {customerProfile?.deliveryAddress || 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014'}
                    </span>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal ({cartItemsCount} items):</span>
                    <span className="font-mono">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST (18% Included):</span>
                    <span className="font-mono">₹{cartGst.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Fee:</span>
                    <span className="font-bold text-emerald-600 font-mono">
                      {cartDelivery === 0 ? 'FREE (Member SLA)' : `₹${cartDelivery}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-slate-900 pt-1.5 border-t border-slate-100">
                    <span>Total Amount:</span>
                    <span className="font-mono text-blue-700">₹{cartGrandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={() => handleExecutePurchase(cartItems, selectedPaymentMethod, selectedSpeed)}
                  disabled={isSubmittingOrder}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Zap className="w-4 h-4" />
                  <span>
                    {isSubmittingOrder
                      ? 'Confirming Order & Reserving Stock...'
                      : `Place Order • ₹${cartGrandTotal.toLocaleString('en-IN')}`}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 5. QUICK VIEW / PRODUCT DETAILS MODAL                     */}
      {/* ========================================================= */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between pb-2 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold font-mono text-blue-600 uppercase tracking-wider">
                  {quickViewProduct.category} • {quickViewProduct.sku}
                </span>
                <h2 className="font-extrabold text-lg text-slate-900 mt-0.5">
                  {quickViewProduct.name}
                </h2>
              </div>
              <button
                onClick={() => setQuickViewProduct(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
              <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-4/3 bg-slate-100">
                <img
                  src={quickViewProduct.image}
                  alt={quickViewProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="text-xl font-black text-slate-900 font-mono">
                    ₹{(quickViewProduct.price || 0).toLocaleString('en-IN')}
                    {quickViewProduct.originalPrice && (
                      <span className="text-xs text-slate-400 line-through font-normal ml-2">
                        ₹{(quickViewProduct.originalPrice || 0).toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  <p className="text-slate-600 text-xs leading-relaxed">
                    {quickViewProduct.subtitle}
                  </p>

                  {/* Specifications List */}
                  {quickViewProduct.specs && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <div className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                        Key Specifications:
                      </div>
                      <ul className="space-y-1 text-slate-600 text-[11px]">
                        {quickViewProduct.specs.map((spec, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    onClick={() => {
                      handleAddToCart(quickViewProduct);
                      setQuickViewProduct(null);
                    }}
                    className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                  >
                    <ShoppingCart className="w-4 h-4 text-slate-600" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    onClick={() => {
                      setInstantBuyProduct(quickViewProduct);
                      setInstantBuyQty(1);
                      setQuickViewProduct(null);
                    }}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Buy Now</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 6. INSTANT 1-CLICK BUY CHECKOUT MODAL                     */}
      {/* ========================================================= */}
      {instantBuyProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    Instant 1-Click Checkout
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Direct stock reservation & green corridor priority dispatch
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInstantBuyProduct(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Item Preview */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-xs">
              <img
                src={instantBuyProduct.image}
                alt={instantBuyProduct.name}
                className="w-16 h-16 rounded-xl object-cover border border-slate-200 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-slate-900 truncate">
                  {instantBuyProduct.name}
                </div>
                <div className="text-[11px] font-mono text-slate-500">
                  {instantBuyProduct.sku} • ₹{(instantBuyProduct.price || 0).toLocaleString('en-IN')}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="inline-flex items-center bg-white rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setInstantBuyQty((q) => Math.max(1, q - 1))}
                      className="w-6 h-6 flex items-center justify-center text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-bold font-mono text-xs">
                      {instantBuyQty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setInstantBuyQty((q) => q + 1)}
                      className="w-6 h-6 flex items-center justify-center text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <span className="font-black font-mono text-slate-900 text-sm">
                    ₹{((instantBuyProduct.price || 0) * instantBuyQty).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            {/* Delivery Destination */}
            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Delivery Address
              </label>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2 text-slate-700">
                <MapPin className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                <span className="leading-snug">
                  {customerProfile?.deliveryAddress || 'Flat 402, Rohan Heights, Viman Nagar, Pune, MH - 411014'}
                </span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                Payment Method
              </label>
              <select
                value={selectedPaymentMethod}
                onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="UPI AutoPay (Google Pay / PhonePe)">UPI AutoPay (Google Pay / PhonePe)</option>
                <option value="Credit / Debit Card (Visa / Mastercard / RuPay)">Credit / Debit Card (Visa / Mastercard / RuPay)</option>
                <option value="Net Banking (HDFC / ICICI / SBI / Axis)">Net Banking (HDFC / ICICI / SBI / Axis)</option>
                <option value="Cash on Delivery (Pay upon Verified Weighing)">Cash on Delivery (Pay upon Verified Weighing)</option>
              </select>
            </div>

            {/* Total & Action */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Payable</span>
                <span className="text-xl font-black text-blue-700 font-mono">
                  ₹{((instantBuyProduct.price || 0) * instantBuyQty).toLocaleString('en-IN')}
                </span>
              </div>

              <button
                onClick={() =>
                  handleExecutePurchase(
                    [{ product: instantBuyProduct, qty: instantBuyQty }],
                    selectedPaymentMethod,
                    selectedSpeed
                  )
                }
                disabled={isSubmittingOrder}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Zap className="w-4 h-4" />
                <span>{isSubmittingOrder ? 'Processing...' : 'Confirm & Place Order'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

