import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMinus,
  faPlus,
  faXmark,
  faTruckFast,
  faStore,
  faCheck
} from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../context/CartContext';
import foodOne from '../assets/food-1.jpg';
import foodTwo from '../assets/food-2.jpg';
import foodThree from '../assets/food-3.jpg';
import './CartPage.css';

const formatPrice = (value) => `$${value.toFixed(1)}`;

const sampleFoods = [
  { id: 'breakfast', name: 'Breakfast food', price: '$120.4', priceValue: 120.4, image: foodOne },
  { id: 'lunch', name: 'Lunch food', price: '$220.4', priceValue: 220.4, image: foodTwo },
  { id: 'dinner', name: 'Dinner food', price: '$220.4', priceValue: 220.4, image: foodThree }
];

export default function CartPage() {
  const {
    cartLines,
    totalItems,
    totalCost,
    setLineQuantity,
    removeLine,
    clearCart,
    addToCart
  } = useCart();

  const [fulfilment, setFulfilment] = useState('collection');
  const [note, setNote] = useState('');
  const [placed, setPlaced] = useState(false);

  const deliveryFee = fulfilment === 'delivery' && cartLines.length > 0 ? 2.5 : 0;
  const grandTotal = totalCost + deliveryFee;

  const placeOrder = () => {
    if (cartLines.length === 0) return;
    setPlaced(true);
    clearCart();
    setNote('');
  };

  if (placed) {
    return (
      <section className="cart">
        <div className="cart-inner">
          <div className="cart-confirm">
            <p className="cart-confirm-mark" aria-hidden="true">
              <FontAwesomeIcon icon={faCheck} />
            </p>
            <h1 className="cart-title">
              Order <span>Confirmed</span>
            </h1>
            <p className="cart-lead">
              Thank you for ordering with Botanico Kitchen. Your meal is being
              prepared and will be ready shortly.
            </p>
            <div className="cart-confirm-actions">
              <Link to="/menu" className="cart-secondary">
                Order more
              </Link>
              <Link to="/" className="cart-primary">
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cart">
      <div className="cart-inner">
        <div className="cart-header">
          <div>
            <p className="cart-eyebrow">Review order</p>
            <h1 className="cart-title">
              Your <span>Cart</span>
            </h1>
            <p className="cart-lead">
              {totalItems === 0
                ? 'Your cart is empty. Add something delicious from the menu.'
                : `${totalItems} ${totalItems === 1 ? 'item' : 'items'} ready to order.`}
            </p>
          </div>
          <Link to="/" className="cart-back">
            Back to menu
          </Link>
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
                    {line.instructions && (
                      <p className="cart-line-note">
                        Note: {line.instructions}
                      </p>
                    )}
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

              <div className="cart-fulfil" role="group" aria-label="Fulfilment option">
                <button
                  type="button"
                  className={`cart-fulfil-option${fulfilment === 'collection' ? ' is-active' : ''}`}
                  onClick={() => setFulfilment('collection')}
                >
                  <FontAwesomeIcon icon={faStore} />
                  <span>
                    <strong>Collection</strong>
                    <em>Pick up at Ilulla</em>
                  </span>
                </button>
                <button
                  type="button"
                  className={`cart-fulfil-option${fulfilment === 'delivery' ? ' is-active' : ''}`}
                  onClick={() => setFulfilment('delivery')}
                >
                  <FontAwesomeIcon icon={faTruckFast} />
                  <span>
                    <strong>Delivery</strong>
                    <em>Within Eldoret</em>
                  </span>
                </button>
              </div>

              <label className="cart-note-field">
                Order note (optional)
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Allergies, cutlery, timing."
                  maxLength={160}
                />
              </label>

              <dl className="cart-summary-list">
                <div>
                  <dt>Items</dt>
                  <dd>{totalItems}</dd>
                </div>
                <div>
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(totalCost)}</dd>
                </div>
                <div>
                  <dt>{fulfilment === 'delivery' ? 'Delivery' : 'Collection'}</dt>
                  <dd>
                    {fulfilment === 'delivery'
                      ? formatPrice(deliveryFee)
                      : 'Free'}
                  </dd>
                </div>
                <div className="cart-summary-total">
                  <dt>Total</dt>
                  <dd>{formatPrice(grandTotal)}</dd>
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
