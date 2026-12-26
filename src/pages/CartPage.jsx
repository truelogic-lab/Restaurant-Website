import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMinus, faPlus, faXmark, faTruckFast, faStore, faCheck
} from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../context/CartContext';
import { apiPost } from '../lib/api';
import './CartPage.css';

const formatPrice = value =>
  `KES ${Number(value).toLocaleString('en-KE')}`;

export default function CartPage() {
  const {
    cartLines, totalItems, totalCost,
    setLineQuantity, removeLine, clearCart
  } = useCart();

  const [fulfilment, setFulfilment] = useState('collection');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [deliveryEnabled, setDeliveryEnabled] = useState(true);
  const [collectionEnabled, setCollectionEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState(null);

  // Load the current delivery configuration from the public settings API.
  useEffect(() => {
    fetch('/api/public/settings')
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        const settings = data?.settings || {};
        setDeliveryFee(Number(settings.delivery_fee || 0));
        setDeliveryEnabled(settings.delivery_enabled !== 'false');
        setCollectionEnabled(settings.collection_enabled !== 'false');
      })
      .catch(() => {});
  }, []);

  const fee = fulfilment === 'delivery' ? deliveryFee : 0;
  const grandTotal = totalCost + fee;

  const placeOrder = async event => {
    event.preventDefault();
    setError('');

    if (!cartLines.length) {
      setError('Your cart is empty.');
      return;
    }

    if (!name.trim() || !phone.trim()) {
      setError('Enter your name and phone number.');
      return;
    }

    if (fulfilment === 'delivery' && !address.trim()) {
      setError('Enter your delivery address.');
      return;
    }

    const items = cartLines.map(line => ({
      ...(line.productType === 'plant'
        ? { plantProductId: line.productId }
        : { menuItemId: line.productId }),
      quantity: line.quantity,
      instructions: line.instructions || ''
    }));

    setLoading(true);
    try {
      const data = await apiPost('/api/orders', {
        guestName: name.trim(),
        guestPhone: phone.trim(),
        ...(email.trim() ? { guestEmail: email.trim() } : {}),
        fulfilment,
        ...(fulfilment === 'delivery' ? { addressText: address.trim() } : {}),
        note: note.trim(),
        items
      });

      if (!data?.order?.reference) {
        throw new Error('The server did not confirm the order.');
      }

      setOrder(data.order);
      clearCart();
    } catch (err) {
      setError(err.message || 'Could not place your order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (order) {
    return (
      <section className="cart">
        <div className="cart-inner">
          <div className="cart-confirm">
            <p className="cart-confirm-mark" aria-hidden="true">
              <FontAwesomeIcon icon={faCheck} />
            </p>
            <h1 className="cart-title">Order <span>Received</span></h1>
            <p className="cart-lead">
              Your order has been saved. The restaurant will contact you to confirm it.
            </p>
            <p><strong>Order reference:</strong> {order.reference}</p>
            <p><strong>Total:</strong> {formatPrice(order.total)}</p>
            <p><strong>Payment:</strong> Unpaid — no payment has been taken.</p>
            <div className="cart-confirm-actions">
              <Link to="/menu" className="cart-secondary">Order more</Link>
              <Link to="/" className="cart-primary">Back to home</Link>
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
            <h1 className="cart-title">Your <span>Cart</span></h1>
            <p className="cart-lead">
              {totalItems === 0
                ? 'Your cart is empty. Add something from the menu or plant shop.'
                : `${totalItems} ${totalItems === 1 ? 'item' : 'items'} in your cart.`}
            </p>
          </div>
          <Link to="/menu" className="cart-back">Continue shopping</Link>
        </div>

        {cartLines.length === 0 ? (
          <div className="cart-empty">
            <p>Nothing in the cart yet.</p>
            <Link to="/menu" className="cart-primary">Browse menu</Link>
            {' '}
            <Link to="/plantshop" className="cart-secondary">Visit plant shop</Link>
          </div>
        ) : (
          <form className="cart-body" onSubmit={placeOrder}>
            <div className="cart-lines">
              {cartLines.map(line => (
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
                    {line.productType === 'plant' && (
                      <p className="cart-line-unit">Plant shop</p>
                    )}
                    {line.instructions && (
                      <p className="cart-line-note">Note: {line.instructions}</p>
                    )}
                    <div className="cart-line-actions">
                      <div className="cart-quantity">
                        <button type="button"
                          onClick={() => setLineQuantity(line.id, line.quantity - 1)}
                          aria-label={`Reduce ${line.name}`}>
                          <FontAwesomeIcon icon={faMinus} />
                        </button>
                        <span>{line.quantity}</span>
                        <button type="button"
                          onClick={() => setLineQuantity(line.id, line.quantity + 1)}
                          aria-label={`Increase ${line.name}`}>
                          <FontAwesomeIcon icon={faPlus} />
                        </button>
                      </div>
                      <button type="button" className="cart-remove"
                        onClick={() => removeLine(line.id)}>
                        <FontAwesomeIcon icon={faXmark} /> Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="cart-summary">
              <h2 className="cart-summary-title">Customer details</h2>

              <label className="cart-note-field">
                Full name *
                <input required value={name} onChange={e => setName(e.target.value)}
                  autoComplete="name" maxLength={120} />
              </label>

              <label className="cart-note-field">
                Phone number *
                <input required type="tel" value={phone}
                  onChange={e => setPhone(e.target.value)}
                  autoComplete="tel" maxLength={20} />
              </label>

              <label className="cart-note-field">
                Email (optional)
                <input type="email" value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email" maxLength={200} />
              </label>

              <h2 className="cart-summary-title">Fulfilment</h2>
              <div className="cart-fulfil" role="group" aria-label="Fulfilment option">
                <button type="button"
                  disabled={!collectionEnabled}
                  className={`cart-fulfil-option${fulfilment === 'collection' ? ' is-active' : ''}`}
                  onClick={() => setFulfilment('collection')}>
                  <FontAwesomeIcon icon={faStore} />
                  <span><strong>Collection</strong><em>Pick up</em></span>
                </button>
                <button type="button"
                  disabled={!deliveryEnabled}
                  className={`cart-fulfil-option${fulfilment === 'delivery' ? ' is-active' : ''}`}
                  onClick={() => setFulfilment('delivery')}>
                  <FontAwesomeIcon icon={faTruckFast} />
                  <span><strong>Delivery</strong><em>Local delivery</em></span>
                </button>
              </div>

              {fulfilment === 'delivery' && (
                <label className="cart-note-field">
                  Delivery address *
                  <textarea required rows={2} value={address}
                    onChange={e => setAddress(e.target.value)}
                    maxLength={400} placeholder="Estate, street, building and directions" />
                </label>
              )}

              <label className="cart-note-field">
                Order note (optional)
                <textarea rows={2} value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder="Allergies or other instructions" maxLength={1000} />
              </label>

              <dl className="cart-summary-list">
                <div><dt>Items</dt><dd>{totalItems}</dd></div>
                <div><dt>Subtotal</dt><dd>{formatPrice(totalCost)}</dd></div>
                <div>
                  <dt>{fulfilment === 'delivery' ? 'Delivery' : 'Collection'}</dt>
                  <dd>{fulfilment === 'delivery' ? formatPrice(fee) : 'Free'}</dd>
                </div>
                <div className="cart-summary-total">
                  <dt>Total</dt><dd>{formatPrice(grandTotal)}</dd>
                </div>
              </dl>

              {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}

              <button type="submit" className="cart-primary cart-checkout"
                disabled={loading || (fulfilment === 'delivery' && !deliveryEnabled)}>
                {loading ? 'Submitting order…' : 'Place order'}
              </button>
              <p className="cart-line-unit" style={{ marginTop: 12 }}>
                No online payment is collected. Payment will be arranged with the restaurant.
              </p>
              <button type="button" className="cart-clear" onClick={clearCart}>
                Clear cart
              </button>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}
