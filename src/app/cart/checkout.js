"use client"

import React, { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const [form, setForm] = useState({ name: "", email: "", address: "" });
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const handleSubmit = e => {
    e.preventDefault();
    setSuccess(true);
    clearCart();
    setTimeout(() => router.push("/"), 2000);
  };

  if (success) {
    return (
      <div style={{ maxWidth: 500, margin: "0 auto", padding: 16, textAlign: "center" }}>
        <h2 style={{ color: "#22c55e", fontWeight: 700, margin: 24 }}>Payment Successful!</h2>
        <p>Thank you for your order.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 500, margin: "0 auto", padding: 16 }}>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 16 }}>Checkout</h1>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }} />
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} required type="email" style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }} />
        <textarea name="address" placeholder="Address" value={form.address} onChange={handleChange} required rows={3} style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }} />
        <div style={{ background: "#f8f9fa", borderRadius: 8, padding: 12, marginTop: 10 }}>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>Order Summary</div>
          {cart.length === 0 ? <div style={{ color: "#888" }}>Cart is empty.</div> : (
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {cart.map(item => (
                <li key={item.product.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span>{item.product.name} × {item.quantity}</span>
                  <span>₹{item.product.price * item.quantity}</span>
                </li>
              ))}
            </ul>
          )}
          <div style={{ borderTop: "1px solid #eee", marginTop: 8, paddingTop: 8, textAlign: "right", fontWeight: 600 }}>
            Total: ₹{subtotal}
          </div>
        </div>
        <button type="submit" style={{ background: "#22c55e", color: "#fff", border: "none", borderRadius: 6, padding: "12px 0", fontWeight: 700, fontSize: 18, marginTop: 16, cursor: "pointer" }}>Pay Now (Dummy)</button>
      </form>
    </div>
  );
} 