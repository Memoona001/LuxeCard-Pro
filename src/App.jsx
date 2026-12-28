import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  ShoppingBag,
  Search,
  X,
  Star,
  Plus,
  Minus,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { LOCAL_PRODUCTS, CATEGORIES } from './data/products';

function ProductCard3D({ product, onSelect, onAdd }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -y * 12, y: x * 12 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      className="card-3d"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onSelect(product)}
      style={{
        transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
      }}
    >
      <div className="card-img-wrap">
        <img src={product.thumbnail} alt={product.title} loading="lazy" />
        <span className="card-badge">{product.badge}</span>
        <span className="card-rating">
          <Star size={12} fill="#fbbf24" color="#fbbf24" /> {product.rating}
        </span>
      </div>
      <div className="card-brand">{product.brand}</div>
      <h3 className="card-title">{product.title}</h3>
      <p className="card-desc">{product.description}</p>
      <div className="card-footer">
        <span className="price">${product.price.toLocaleString()}</span>
        <button
          className="add-btn"
          onClick={(e) => {
            e.stopPropagation();
            onAdd(product);
          }}
        >
          <Plus size={15} /> Add
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [products] = useState(LOCAL_PRODUCTS);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [checkedOut, setCheckedOut] = useState(false);

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('luxecart_pro_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('luxecart_pro_v2', JSON.stringify(cart));
  }, [cart]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`Added ${product.title} to bag`);
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (activeCategory !== 'all') {
      list = list.filter((p) => p.category === activeCategory);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [products, activeCategory, search, sortBy]);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      setCart([]);
      setCheckedOut(false);
      setCartOpen(false);
      showToast('Order placed successfully!');
    }, 1800);
  };

  return (
    <>
      <div className="aurora-bg">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <header className="navbar">
        <div className="navbar-inner">
          <div className="brand" onClick={() => setActiveCategory('all')}>
            <div className="brand-icon">
              <Sparkles size={20} color="#fff" />
            </div>
            <span>LuxeCart Pro</span>
          </div>

          <button className="cart-btn" onClick={() => setCartOpen(true)}>
            <ShoppingBag size={18} />
            Bag
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </button>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero-pill">
            <Sparkles size={14} /> Instant Load • Zero API Errors
          </div>
          <h1>
            Discover Tech in <span className="gradient-text">3D Glassmorphism</span>
          </h1>
          <p>
            A curated collection of flagship audio, cameras, laptops, and everyday
            essentials designed with silky 3D tilt physics and instant local state.
          </p>
        </section>

        <section className="controls">
          <div className="search-box">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search products, brands, or categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="clear-search" onClick={() => setSearch('')}>
                <X size={16} />
              </button>
            )}
          </div>

          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </section>

        <div className="categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`cat-chip ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <section className="grid">
          {filteredProducts.map((product) => (
            <ProductCard3D
              key={product.id}
              product={product}
              onSelect={setSelectedProduct}
              onAdd={addToCart}
            />
          ))}
        </section>
      </main>

      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setSelectedProduct(null)}
            >
              <X size={18} />
            </button>
            <img
              src={selectedProduct.thumbnail}
              alt={selectedProduct.title}
              className="modal-img"
            />
            <div className="modal-body">
              <div className="card-brand">{selectedProduct.brand}</div>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
                {selectedProduct.title}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#fbbf24', fontWeight: 700 }}>
                  <Star size={16} fill="#fbbf24" /> {selectedProduct.rating}
                </span>
                <span style={{ color: '#94a3b8', fontSize: '0.88rem' }}>
                  • {selectedProduct.stock} in stock
                </span>
              </div>
              <p style={{ color: '#cbd5e1', lineHeight: 1.6, fontSize: '0.94rem' }}>
                {selectedProduct.description}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
                <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>
                  ${selectedProduct.price.toLocaleString()}
                </span>
                <button
                  className="add-btn"
                  style={{ padding: '12px 24px', fontSize: '0.95rem' }}
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                >
                  <Plus size={18} /> Add to Bag
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="drawer-overlay" onClick={() => setCartOpen(false)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                Your Bag ({totalItems})
              </h2>
              <button
                className="modal-close"
                style={{ position: 'static' }}
                onClick={() => setCartOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            {checkedOut ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <CheckCircle2 size={56} color="#10b981" />
                <h3>Order Confirmed!</h3>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                  Thank you for shopping with LuxeCart Pro.
                </p>
              </div>
            ) : cart.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8' }}>
                Your bag is empty. Add something sleek!
              </div>
            ) : (
              <>
                <div className="drawer-items">
                  {cart.map((item) => (
                    <div key={item.id} className="cart-item">
                      <img src={item.thumbnail} alt={item.title} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                          {item.title}
                        </div>
                        <div style={{ color: '#a78bfa', fontWeight: 700, fontSize: '0.88rem' }}>
                          ${(item.price * item.qty).toLocaleString()}
                        </div>
                        <div className="qty-controls">
                          <button className="qty-btn" onClick={() => updateQty(item.id, -1)}>
                            <Minus size={12} />
                          </button>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                            {item.qty}
                          </span>
                          <button className="qty-btn" onClick={() => updateQty(item.id, 1)}>
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                      <button
                        className="qty-btn"
                        style={{ color: '#f43f5e' }}
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="drawer-footer">
                  <div className="total-row">
                    <span>Subtotal</span>
                    <span>${totalPrice.toLocaleString()}</span>
                  </div>
                  <button className="checkout-btn" onClick={handleCheckout}>
                    Checkout Now
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
