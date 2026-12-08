
import { useEffect, useState } from "react";
import {
  Search,
  ShoppingCart,
  Star,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
} from "lucide-react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";

import ProductDetails from "./pages/ProductDetails.jsx";
import "./index.css";

const API_URL = "https://fakestoreapi.com/products";

// HOME PAGE
function Home() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("");

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  const [categories, setCategories] = useState(["all"]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to fetch products");
        }

        const data = await response.json();

        setProducts(data);
        setCategories([
          "all",
          ...new Set(data.map((product) => product.category)),
        ]);
      } catch (err) {
        console.error(err);
        setError("Products could not be loaded. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    let result = [...products];

    if (search.trim()) {
      result = result.filter((product) =>
        product.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category !== "all") {
      result = result.filter(
        (product) => product.category === category
      );
    }

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    }

    setFilteredProducts(result);
  }, [products, search, category, sort]);

  const addToCart = (product) => {
    setCart((previous) => {
      const existing = previous.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return previous.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previous, { ...product, quantity: 1 }];
    });
  };

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <div className="app">
      <header className="navbar">
        <Link to="/" className="logo">
          Shop<span>Ease.</span>
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <a href="#products">Products</a>
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="cart-button">
            <ShoppingCart size={21} />
            <span>Cart</span>
            <b>{cartCount}</b>
          </Link>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="hero-label">
              DISCOVER YOUR STYLE
            </span>

            <h1>
              Find Your Next
              <br />
              Favorite <span>Thing.</span>
            </h1>

            <p>
              Explore our collection of products and discover
              something special for every moment.
            </p>

            <a href="#products" className="hero-button">
              Explore Products →
            </a>
          </div>

          <div className="hero-decoration">
            <div className="hero-circle">
              <ShoppingCart size={105} strokeWidth={1} />
            </div>
          </div>
        </section>

        <section className="products-section" id="products">
          <div className="section-heading">
            <div>
              <span className="section-label">
                OUR COLLECTION
              </span>

              <h2>Explore Products</h2>

              <p>
                Find products that match your lifestyle.
              </p>
            </div>

            <span className="product-count">
              {filteredProducts.length} Products
            </span>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "all" ? "All Categories" : item}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="">Sort By</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>

          {loading ? (
            <div className="message">Loading products...</div>
          ) : error ? (
            <div className="message error">{error}</div>
          ) : filteredProducts.length === 0 ? (
            <div className="message">No products found.</div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <Link
                    to={`/product/${product.id}`}
                    className="product-image"
                  >
                    <img src={product.image} alt={product.title} />
                  </Link>

                  <div className="product-info">
                    <span className="product-category">
                      {product.category}
                    </span>

                    <Link
                      to={`/product/${product.id}`}
                      className="product-title-link"
                    >
                      <h3>{product.title}</h3>
                    </Link>

                    <div className="rating">
                      <Star size={15} fill="currentColor" />
                      <span>{product.rating?.rate ?? "N/A"}</span>
                      <span className="rating-count">
                        ({product.rating?.count ?? 0})
                      </span>
                    </div>

                    <div className="product-bottom">
                      <strong>
                        ₹{(product.price * 85).toFixed(2)}
                      </strong>

                      <button onClick={() => addToCart(product)}>
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>
        <Link to="/" className="logo">
          Shop<span>Ease.</span>
        </Link>

        <p>© 2026 ShopEase. All rights reserved.</p>
      </footer>
    </div>
  );
}

// CART PAGE
function Cart() {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const increaseQuantity = (id) => {
    setCart((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  const decreaseQuantity = (id) => {
    setCart((previous) =>
      previous
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const total = cart.reduce(
    (sum, item) => sum + item.price * 85 * item.quantity,
    0
  );

  return (
    <div className="app">
      <header className="navbar">
        <Link to="/" className="logo">
          Shop<span>Ease.</span>
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/cart">Cart</Link>
        </nav>
      </header>

      <main className="products-section cart-page">
        <Link to="/" className="hero-button">
          <ArrowLeft size={18} /> Continue Shopping
        </Link>

        <div className="section-heading" style={{ marginTop: "30px" }}>
          <div>
            <span className="section-label">YOUR SHOPPING</span>
            <h2>Shopping Cart</h2>
            <p>Review your selected products.</p>
          </div>
        </div>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <ShoppingCart size={65} />
            <h2>Your cart is empty!</h2>
            <p>Looks like you haven't added anything yet.</p>
            <Link to="/" className="hero-button">
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.title} />

                  <div className="cart-item-info">
                    <h3>{item.title}</h3>
                    <p>₹{(item.price * 85).toFixed(2)}</p>

                    <div className="quantity-controls">
                      <button onClick={() => decreaseQuantity(item.id)}>
                        <Minus size={15} />
                      </button>

                      <span>{item.quantity}</span>

                      <button onClick={() => increaseQuantity(item.id)}>
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-actions">
                    <strong>
                      ₹{(item.price * 85 * item.quantity).toFixed(2)}
                    </strong>

                    <button
                      className="remove-button"
                      onClick={() => removeItem(item.id)}
                      aria-label="Remove product"
                    >
                      <Trash2 size={19} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <h3>Order Summary</h3>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>₹{total.toFixed(2)}</strong>
              </div>

              <div className="summary-row">
                <span>Shipping</span>
                <strong>FREE</strong>
              </div>

              <div className="summary-total">
                <span>Total</span>
                <strong>₹{total.toFixed(2)}</strong>
              </div>

              <button
                className="checkout-button"
                onClick={() => alert("Checkout feature coming soon!")}
              >
                Proceed to Checkout →
              </button>
            </div>
          </>
        )}
      </main>

      <footer>
        <Link to="/" className="logo">
          Shop<span>Ease.</span>
        </Link>
        <p>© 2026 ShopEase. All rights reserved.</p>
      </footer>
    </div>
  );
}

// 404 PAGE
function NotFound() {
  return (
    <div className="message">
      <h2>404 - Page Not Found</h2>
      <Link to="/">Back to Home</Link>
    </div>
  );
}

// MAIN APP
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/product/:id"
          element={<ProductDetails />}
        />
        <Route path="/cart" element={<Cart />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
