// Main application component handling products, cart, and checkout flow


import { useState } from "react";
import axios from "axios";
import { Routes, Route, useNavigate } from "react-router-dom";
import Success from "./pages/Success";
import Cancel from "./pages/Cancel";
import ProductCard from "./components/ProductCard";
import CartHeader from "./components/CartHeader";

function App() {
  const navigate = useNavigate();

  const products = [
    { id: 1, name: "Headphones", price: 1999 },
    { id: 2, name: "Smart Watch", price: 2999 },
    { id: 3, name: "Wireless Mouse", price: 999 }
  ];

  const [cart, setCart] = useState([]);
  const [email, setEmail] = useState("");

  // Add product to cart
  const addToCart = (product) => {
    setCart([...cart, { ...product, quantity: 1 }]);
  };

  // Handle checkout
  const handleCheckout = async () => {
    if (!email) {
      alert("Email is required");
      return;
    }

    if (cart.length === 0) {
      alert("Cart is empty");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/create-checkout-session",
        {
          email,
          items: cart
        }
      );

      // Redirect to Stripe Checkout
      window.location.href = res.data.url;
    } catch (error) {
      console.error(error);
      alert("Checkout failed");
    }
  };

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <Routes>
      {/* HOME / PRODUCTS PAGE */}
      <Route
        path="/"
        element={
          <div style={{ padding: "20px" }}>
            {/* HEADER */}
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <h2>Checkout System</h2>

              {/* 🛒 CART HEADER COMPONENT */}
              <CartHeader
                cartCount={cart.length}
                onCartClick={() => navigate("/cart")}
              />
            </div>

            {/* PRODUCTS LIST */}
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={addToCart}
              />
            ))}
          </div>
        }
      />

      {/* 🛒 CART PAGE */}
      <Route
        path="/cart"
        element={
          <div style={{ padding: "20px" }}>
            <h2>Your Cart</h2>

            {cart.length === 0 ? (
              <p>No items in cart</p>
            ) : (
              <>
                {cart.map((item, index) => (
                  <div key={index}>
                    {item.name} - ₹{item.price}
                  </div>
                ))}

                <p>
                  <strong>Total: ₹{totalAmount}</strong>
                </p>

                <div style={{ marginTop: "15px" }}>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <button
                  style={{ marginTop: "15px" }}
                  onClick={handleCheckout}
                >
                  Proceed to Checkout
                </button>
              </>
            )}
          </div>
        }
      />

      {/* PAYMENT STATUS PAGES */}
      <Route path="/success" element={<Success />} />
      <Route path="/cancel" element={<Cancel />} />
    </Routes>
  );
}

export default App;





