"use client"

import React from "react";
import { useCart } from "@/context/CartContext";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, clearCart } = useCart();
  const router = useRouter();
  
  // Calculate subtotal safely handling both formats
  const subtotal = cart.reduce((sum, item) => {
    const price = item.product?.price ?? item.price ?? 0;
    const quantity = item.quantity ?? 0;
    return sum + (parseFloat(price) * quantity);
  }, 0);

  const getItemId = (item) => item.cartItemId || item.product?.id || item.id;
  const getItemName = (item) => item.product?.name || item.name || "Unknown Product";
  const getItemPrice = (item) => item.product?.price || item.price || 0;
  const getItemImage = (item) => item.product?.imageUrl || item.imageUrl || item.image_url || "/images/placeholder.png";
  const getItemDesc = (item) => item.product?.description || item.description || "";

  return (
    <div style={{ maxWidth: 800, margin: "80px auto", padding: "24px 16px", position: 'relative' }}>
      <button 
        onClick={() => router.back()}
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 8, 
          background: 'none', 
          border: '1px solid #e1e4e8', 
          borderRadius: 8, 
          padding: '8px 16px', 
          cursor: 'pointer',
          color: '#111827',
          fontWeight: 600,
          marginBottom: 24,
          transition: 'all 0.2s'
        }}
        onMouseOver={(e) => e.currentTarget.style.background = '#f9fafb'}
        onMouseOut={(e) => e.currentTarget.style.background = 'none'}
      >
        ← Back
      </button>

      <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 24, textAlign: 'center' }}>Your Cart</h1>
      {cart.length === 0 ? (
        <div style={{ textAlign: "center", color: "#6b7280", margin: "64px 0", padding: "40px", backgroundColor: "#f9fafb", borderRadius: 12 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🛒</div>
          <p style={{ fontSize: 18, fontWeight: 500 }}>Your cart is empty.</p>
          <Link href="/" style={{ color: "#3b82f6", display: "inline-block", marginTop: 12, textDecoration: "underline" }}>Continue Shopping</Link>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {cart.map((item, index) => {
              const id = getItemId(item);
              const key = item.cartItemId || `${id}-${index}`;
              const price = getItemPrice(item);
              const quantity = item.quantity;

              return (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: 16, background: "#fff", borderRadius: 12, boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)", padding: 16, border: "1px solid #f3f4f6" }}>
                  <img src={getItemImage(item)} alt={getItemName(item)} style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 8, background: "#f3f4f6" }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 18, color: "#111827" }}>{getItemName(item)}</div>
                    <div style={{ color: "#6b7280", fontSize: 14, marginTop: 4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{getItemDesc(item)}</div>
                    <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ display: "flex", alignItems: "center", border: "1px solid #d1d5db", borderRadius: 6, overflow: "hidden" }}>
                        <button onClick={() => updateQuantity(id, Math.max(1, quantity - 1))} style={{ padding: "4px 12px", background: "#f9fafb", border: "none", cursor: "pointer", fontSize: 16, fontWeight: 600 }}>-</button>
                        <span style={{ minWidth: 32, display: "inline-block", textAlign: "center", fontSize: 14, fontWeight: 600 }}>{quantity}</span>
                        <button onClick={() => updateQuantity(id, quantity + 1)} style={{ padding: "4px 12px", background: "#f9fafb", border: "none", cursor: "pointer", fontSize: 16, fontWeight: 600 }}>+</button>
                      </div>
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 18, color: "#3b82f6", minWidth: 100, textAlign: "right" }}>
                    ₹{(parseFloat(price) * quantity).toLocaleString()}
                  </div>
                  <button onClick={() => removeFromCart(id)} style={{ color: "#ef4444", background: "#fee2e2", border: "none", borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 18, marginLeft: 8, cursor: "pointer", transition: "all 0.2s" }} title="Remove item">×</button>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 32, padding: 24, background: "#f9fafb", borderRadius: 12, border: "1px solid #f3f4f6" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 18, color: "#4b5563", fontWeight: 500 }}>Subtotal</span>
              <span style={{ fontSize: 24, fontWeight: 800, color: "#111827" }}>₹{subtotal.toLocaleString()}</span>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24, gap: 16 }}>
            <button onClick={clearCart} style={{ background: "#fff", color: "#ef4444", border: "1px solid #ef4444", borderRadius: 8, padding: "12px 24px", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>Clear Cart</button>
            <Link href="/estimate" style={{ background: "#3b82f6", color: "#fff", borderRadius: 8, padding: "12px 32px", fontWeight: 700, textDecoration: "none", textAlign: "center", boxShadow: "0 4px 6px -1px rgba(59, 130, 246, 0.5)", transition: "all 0.2s" }}>Proceed to Checkout</Link>
          </div>
        </>
      )}
    </div>
  );
} 