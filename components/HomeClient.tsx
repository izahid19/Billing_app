"use client";

import { useState, useCallback } from "react";
import toast, { Toaster } from "react-hot-toast";
import ScannerModal from "@/components/ScannerModal";
import CartItemRow  from "@/components/CartItem";
import BillingSummary from "@/components/BillingSummary";
import { useCartStore } from "@/store/cartStore";

type View = "home" | "cart";

export default function HomeClient() {
  const [view,        setView]        = useState<View>("home");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [loading,     setLoading]     = useState(false);
  const { items, addItem, totalItems, getSavedPrice, savePrice } = useCartStore();

  const [scannedProduct, setScannedProduct] = useState<any>(null);
  const [priceInput,     setPriceInput]     = useState<string>("");

  const handleScanSuccess = useCallback(async (barcode: string) => {
    // For this flow: Scan -> API -> Check Memory -> Add immediately OR ask price
    setScannerOpen(false);
    setLoading(true);
    try {
      const res = await fetch(`/api/products?barcode=${encodeURIComponent(barcode)}`);
      if (!res.ok) {
        toast.error(res.status === 404
          ? `Product not found: ${barcode}`
          : "Failed to fetch product.");
        return;
      }
      const product = await res.json();
      
      // Check price memory
      const savedAmount = getSavedPrice(barcode);
      if (savedAmount !== null && savedAmount > 0) {
        // We know the price! Add directly bypassing the modal.
        addItem({ ...product, price: savedAmount });
        toast.success(`${product.name} added! (₹${savedAmount})`);
      } else {
        // We don't know the price. Show modal.
        setScannedProduct(product);
        setPriceInput(""); 
      }
    } catch {
      toast.error("Network error. Check your connection.");
    } finally {
      setLoading(false);
    }
  }, [addItem, getSavedPrice]);

  const handleAddToCart = () => {
    if (!scannedProduct) return;
    const price = parseFloat(priceInput);
    if (isNaN(price) || price < 0) {
      toast.error("Please enter a valid price");
      return;
    }
    
    // Save to price memory
    savePrice(scannedProduct.barcode, price);
    
    addItem({ ...scannedProduct, price });
    toast.success(`${scannedProduct.name} added to cart!`);
    setScannedProduct(null);
  };

  const cartCount = totalItems();

  return (
    <>
      <Toaster position="top-center" />

      {/* ── NAV ──────────────────────────────────────────────────────── */}
      <nav className="nav">
        <div className="nav-brand">
          <div className="nav-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>
            </svg>
          </div>
          <div>
            <p className="nav-title">BillEasy</p>
            <p className="nav-sub">Indian Billing System</p>
          </div>
        </div>

        <button
          className="icon-btn"
          onClick={() => setView(view === "cart" ? "home" : "cart")}
          aria-label="Toggle cart"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9"  cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          {cartCount > 0 && (
            <span className="badge">{cartCount > 9 ? "9+" : cartCount}</span>
          )}
        </button>
      </nav>

      {/* ── MAIN ─────────────────────────────────────────────────────── */}
      <main style={{ flex: 1, overflow: "auto" }}>
        {view === "home" ? (
          /* ── HOME ─────────────────────────────────────────────────── */
          <div className="home-view">
            <div className="hero-glow" />

            <div className="store-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
            </div>

            <h1 className="home-title">BillEasy</h1>
            <p className="home-tagline">Smart Indian Billing System</p>
            <p className="home-sub">Scan barcodes · Manage cart · Download GST Invoice</p>

            <button
              id="open-scanner-btn"
              className="btn-primary"
              onClick={() => setScannerOpen(true)}
              disabled={loading}
            >
              <span className="shimmer" />
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/>
                <path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/>
                <rect x="7" y="7" width="3" height="3"/><rect x="14" y="7" width="3" height="3"/>
                <rect x="7" y="14" width="3" height="3"/><rect x="14" y="14" width="3" height="3"/>
              </svg>
              {loading ? "Fetching..." : "Open Scanner"}
            </button>

            {cartCount > 0 && (
              <button className="view-cart-pill" onClick={() => setView("cart")}>
                <span>🛒</span>
                <span>{cartCount} item{cartCount !== 1 ? "s" : ""} in cart — View Cart</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </button>
            )}

            <div className="features-row">
              {[
                { icon: "📷", label: "Scan EAN-13" },
                { icon: "🛒", label: "Smart Cart"  },
                { icon: "📄", label: "GST Invoice" },
              ].map(f => (
                <div key={f.label} className="feature-chip">
                  <span>{f.icon}</span>
                  <span>{f.label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ── CART ─────────────────────────────────────────────────── */
          <div className="cart-view">
            <div className="cart-header">
              <button className="back-btn" onClick={() => setView("home")} aria-label="Back">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <polyline points="15 18 9 12 15 6"/>
                </svg>
              </button>
              <div>
                <h2 className="cart-title">Your Cart</h2>
                <p className="cart-count">
                  {cartCount === 0 ? "No items yet" : `${cartCount} item${cartCount !== 1 ? "s" : ""}`}
                </p>
              </div>
              <button className="add-item-btn" disabled={loading} onClick={() => setScannerOpen(true)}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Add Item
              </button>
            </div>

            <div className="cart-items">
              {items.length === 0 ? (
                <div className="empty-cart">
                  <div className="empty-icon">🛒</div>
                  <p>Cart is empty.<br/>Scan a product to get started.</p>
                  <button className="empty-scan-btn" onClick={() => setScannerOpen(true)}>
                    Open Scanner
                  </button>
                </div>
              ) : (
                items.map(item => (
                  <CartItemRow key={item.id} item={item} />
                ))
              )}
            </div>

            <BillingSummary />
          </div>
        )}
      </main>

      <ScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />

      {/* ── PRODUCT DETAILS MODAL ──────────────────────────────────────── */}
      {scannedProduct && (
        <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setScannedProduct(null)}>
          <div className="modal-box product-details-box">
            <div className="modal-header">
              <span className="modal-title">Product Details</span>
              <button className="close-btn" onClick={() => setScannedProduct(null)}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <line x1="1" y1="1" x2="13" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <line x1="13" y1="1" x2="1"  y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            
            <div className="product-details-content">
              {scannedProduct.imageUrl && (
                <img src={scannedProduct.imageUrl} alt={scannedProduct.name} className="product-image" />
              )}
              <h3 className="product-name">{scannedProduct.name}</h3>
              <p className="product-category">{scannedProduct.category}</p>
              
              <div className="product-meta">
                {scannedProduct.quantityStr && <span>🏷️ {scannedProduct.quantityStr}</span>}
                <span>📄 GST: {scannedProduct.gstRate}%</span>
                <span>📦 HSN: {scannedProduct.hsnCode}</span>
              </div>

              <div className="price-input-group">
                <label>Retail Price (₹)</label>
                <div className="price-input-wrapper">
                  <span className="rupee-symbol">₹</span>
                  <input 
                    type="number" 
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder="Enter selling price"
                    autoFocus
                    className="price-input"
                  />
                </div>
              </div>

              <button className="btn-add-to-cart" onClick={handleAddToCart}>
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
