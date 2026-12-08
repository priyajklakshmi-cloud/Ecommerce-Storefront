
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingCart, Star, ArrowLeft } from "lucide-react";

function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`https://fakestoreapi.com/products/${id}`)
      .then((res) => res.json())
      .then((data) => setProduct(data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    alert("Product added to cart!");
  };

  if (loading) return <div className="message">Loading product...</div>;
  if (!product) return <div className="message">Product not found!</div>;

  return (
    <div className="products-section">
      <Link to="/" className="hero-button">
        <ArrowLeft size={18} /> Back to Products
      </Link>

      <div className="details-container">
        <img src={product.image} alt={product.title} />

        <div className="details-info">
          <span className="product-category">{product.category}</span>
          <h1>{product.title}</h1>
          <h2>₹{(product.price * 85).toFixed(2)}</h2>

          <div className="rating">
            <Star size={18} fill="currentColor" />
            {product.rating?.rate} ({product.rating?.count} reviews)
          </div>

          <p>{product.description}</p>

          <button className="add-cart-button" onClick={addToCart}>
            <ShoppingCart size={18} /> Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
