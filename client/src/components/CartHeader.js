function CartHeader({ cartCount, onCartClick }) {
  return (
    <div
      style={{ cursor: "pointer", fontSize: "18px" }}
      onClick={onCartClick}
    >
      🛒 Cart ({cartCount})
    </div>
  );
}

export default CartHeader;
