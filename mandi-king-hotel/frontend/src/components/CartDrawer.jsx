import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, MessageCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useStore } from '../context/StoreContext';

export default function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    whatsappNumber,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState('');

  if (!cartOpen) return null;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!cart.length) {
      showToast('Please add at least one dish to your cart.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName,
        phone,
        address,
        notes,
        items: cart.map((it) => ({
          menuItemId: it._id,
          name: it.name,
          price: it.price,
          quantity: it.quantity,
        })),
        totalAmount: cartTotal,
      };

      const res = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const orderLines = cart
        .map((it) => `• ${it.name} x${it.quantity} = ₹${(it.price * it.quantity).toLocaleString('en-IN')}`)
        .join('\n');

      const messageText = [
        `*NEW ORDER — MANDI KING HOTEL*`,
        `Order ID: #${String(res.order._id).slice(-6).toUpperCase()}`,
        ``,
        `*Items:*`,
        orderLines,
        ``,
        `*Total Amount:* ₹${cartTotal.toLocaleString('en-IN')}`,
        `*Customer:* ${customerName}`,
        `*Phone:* ${phone}`,
        `*Delivery Address:* ${address}`,
        notes ? `*Notes / Promo:* ${notes}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      const waUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(messageText)}`;
      setLastWhatsappUrl(waUrl);
      clearCart();
      showToast('Order saved! Opening WhatsApp checkout...');
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      showToast(err.message || 'Could not place order.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        onClick={() => setCartOpen(false)}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
      />

      <div className="relative z-10 w-full max-w-md bg-espresso border-l border-gold-500/30 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gold-500/20 flex items-center justify-between bg-obsidian">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-gold-400" />
            <div>
              <h3 className="font-serif text-lg font-bold text-white">Your Order Cart</h3>
              <p className="text-[11px] text-amber-200/70">MANDI KING HOTEL • WhatsApp Checkout</p>
            </div>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="p-2 rounded-xl text-amber-200 hover:bg-umber"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {lastWhatsappUrl && cart.length === 0 && (
            <div className="p-4 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-100 space-y-2">
              <div className="flex items-center gap-2 font-bold text-emerald-300">
                <CheckCircle2 className="w-4 h-4" /> Order Recorded Successfully!
              </div>
              <p>If WhatsApp did not open automatically, click below to send your order:</p>
              <a
                href={lastWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white font-bold"
              >
                <MessageCircle className="w-4 h-4" /> Send Order on WhatsApp
              </a>
            </div>
          )}

          {cart.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="w-10 h-10 text-gold-500/50 mx-auto mb-3" />
              <p className="text-sm font-semibold text-white">Your cart is empty</p>
              <p className="text-xs text-amber-200/60 mt-1">
                Explore our Mandi, Biryani & BBQ items to start ordering.
              </p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item._id}
                    className="p-3.5 rounded-2xl bg-obsidian border border-gold-500/20 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white truncate">{item.name}</p>
                      <p className="text-xs text-gold-400 font-semibold mt-0.5">
                        ₹{item.price} × {item.quantity} = ₹
                        {(item.price * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => updateCartQuantity(item._id, -1)}
                        className="p-1.5 rounded-lg bg-umber text-gold-300 hover:bg-gold-500/20"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(item._id, 1)}
                        className="p-1.5 rounded-lg bg-umber text-gold-300 hover:bg-gold-500/20"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item._id)}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 ml-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <div className="p-4 rounded-2xl bg-obsidian border border-gold-500/30 space-y-2 text-sm">
                <div className="flex justify-between text-amber-100/80 text-xs">
                  <span>Items Subtotal</span>
                  <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-amber-100/80 text-xs">
                  <span>Packaging</span>
                  <span className="text-emerald-400">Complimentary</span>
                </div>
                <div className="pt-2 border-t border-gold-500/20 flex justify-between font-extrabold text-base text-gold-300">
                  <span>Total Payable</span>
                  <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Customer Checkout Form */}
              <form id="checkout-form" onSubmit={handleCheckout} className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gold-400">
                  Delivery Details
                </h4>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Customer Full Name *"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-gold-500/25 text-sm text-white focus:outline-none focus:border-gold-400"
                />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp Number *"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-gold-500/25 text-sm text-white focus:outline-none focus:border-gold-400"
                />
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Complete Delivery Address & Landmark *"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-gold-500/25 text-sm text-white focus:outline-none focus:border-gold-400"
                />
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Promo code or spice notes (optional)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian border border-gold-500/25 text-sm text-white focus:outline-none focus:border-gold-400"
                />
              </form>
            </>
          )}
        </div>

        {/* Footer CTA */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-gold-500/20 bg-obsidian">
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <MessageCircle className="w-4 h-4" />
              )}
              Checkout via WhatsApp (₹{cartTotal.toLocaleString('en-IN')})
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
