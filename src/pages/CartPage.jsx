import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMinus,
  faPlus,
  faXmark,
  faArrowLeft
} from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../context/CartContext';
import './CartPage.css';

const formatPrice = (value) => `$${value.toFixed(1)}`;

const sampleFoods = [
  {
    id: 'breakfast',
    name: 'Breakfast food',
    price: '$120.4',
    priceValue: 120.4,
    image: new URL('../assets/food-1.jpg', import.meta.url).href
  },
  {
    id: 'lunch',
    name: 'Lunch food',
    price: '$220.4',
    priceValue: 220.4,
    image: new URL('../assets/food-2.jpg', import.meta.url).href
  },
  {
    id: 'dinner',
    name: 'Dinner food',
    price: '$220.4',
    priceValue: 220.4,
    image: new URL('../assets/food-3.jpg', import.meta.url).href
  }
];

export default function CartPage() {
  const { cartLines, totalItems, totalCost, setLineQuantity, removeLine, clearCart, addToCart } = useCart();
  const [placed, setPlaced] = useState(false);

  const placeOrder = () => {
    if (cartLines.length === 0) return;
    setPlaced(true);
    clearCart();
  };

  if (placed) {
    return (
      <section className="cart">
        <div className="cart-inner">
          <h1 className="cart-title">
            Order <span>Confirmed</span>
          </h1>
          <p className="cart-lead">
            Thank you for ordering with Botanico Kitchen. Your meal is being
            prepared and will be ready shortly.
          </p>
          <a href="/" className="cart-primary">
            Back to home
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className="cart">
      <div className="cart-inner">
        <div className="cart-header">
          <div>
            <h1 className="cart-title">
              Your <span>Cart</span>
            </h1>
            <p className="cart-lead">
              {totalItems === 0
                ? 'Your cart is empty. Add something delicious from the menu.'
                : `${totalItems} ${totalItems === 1 ? 'item' : 'items'} ready to order.`}
            </p>
          </div>
          <a href="/" className="cart-back">
            <FontAwesomeIcon icon={faArrowLeft} />
            Back to menu
          </a>
        </div>

        {cartLines.length === 0 ? (
          <div className="cart-empty">
            <p>Nothing in the cart yet.</p>
            <div className="cart-quick-add">
              {sampleFoods.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="cart-quick-btn"
                  onClick={() => addToCart(item, 1)}
                >
                  Add {item.name} ({item.price})
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="cart-body">
            <div className="cart-lines">
              {cartLines.map((line) => (
                <article key={line.id} className="cart-line">
                  <div className="cart-line-image-wrap">
                    <img src={line.image} alt={line.name} />
                  </div>
                  <div className="cart-line-body">
                    <div className="cart-line-top">
                      <h2>{line.name}</h2>
                      <span className="cart-line-price">
                        {formatPrice(line.priceValue * line.quantity)}
                      </span>
                    </div>
                    <p className="cart-line-unit">
                      {formatPrice(line.priceValue)} each
                    </p>
                    <div className="cart-line-actions">
                      <div className="cart-quantity">
                        <button
                          type="button"
                          onClick={() => setLineQuantity(line.id, line.quantity - 1)}
                          aria-label={`Reduce ${line.name}`}
                        >
                          <FontAwesomeIcon icon={faMinus} />
                        </button>
                        <span>{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => setLineQuantity(line.id, line.quantity + 1)}
                          aria-label={`Increase ${line.name}`}
                        >
                          <FontAwesomeIcon icon={faPlus} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="cart-remove"
                        onClick={() => removeLine(line.id)}
                      >
                        <FontAwesomeIcon icon={faXmark} />
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="cart-summary">
              <h2 className="cart-summary-title">Order Summary</h2>
              <dl className="cart-summary-list">
                <div>
                  <dt>Items</dt>
                  <dd>{totalItems}</dd>
                </div>
                <div>
                  <dt>Delivery</dt>
                  <dd>Free</dd>
                </div>
                <div className="cart-summary-total">
                  <dt>Total</dt>
                  <dd>{formatPrice(totalCost)}</dd>
                </div>
              </dl>

              <button
                type="button"
                className="cart-primary cart-checkout"
                onClick={placeOrder}
              >
                Place Order
              </button>
              <button
                type="button"
                className="cart-clear"
                onClick={clearCart}
              >
                Clear cart
              </button>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
