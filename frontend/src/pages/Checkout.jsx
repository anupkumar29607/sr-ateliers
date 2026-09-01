import React from 'react';
import { CheckCircle, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { api } from '../services/api';

export default function Checkout() {
    const { totals, user, setCart } = useStore();
    const nav = useNavigate();

    const [done, setDone] = React.useState(null);
    const [busy, setBusy] = React.useState(false);
    const [error, setError] = React.useState('');

    // User must be logged in
    if (!user) {
        return (
            <div className="empty container">
                <h2>Please sign in first</h2>

                <button
                    className="btn primary"
                    onClick={() =>
                        nav('/login', {
                            state: { from: '/checkout' },
                        })
                    }
                >
                    Sign in
                </button>
            </div>
        );
    }

    // Cart is empty
    if (!totals.items.length && !done) {
        return (
            <div className="empty container">
                <h2>Nothing to checkout</h2>

                <button
                    className="btn primary"
                    onClick={() => nav('/shop')}
                >
                    Continue shopping
                </button>
            </div>
        );
    }

    // Order successfully created
    if (done) {
        return (
            <div className="success container">
                <CheckCircle size={60} />

                <h1>Order created!</h1>

                <p>
                    Your order has been recorded. Continue in WhatsApp
                    to confirm the order and payment with SR Ateliers.
                </p>

                <b>Order ID: {done.id}</b>

                {done.whatsappUrl ? (
                    <a
                        className="btn primary"
                        href={done.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <MessageCircle />
                        Open WhatsApp
                    </a>
                ) : (
                    <div className="form-error">
                        WhatsApp link was not returned by the server.
                    </div>
                )}

                <button
                    className="btn ghost"
                    onClick={() => nav('/account')}
                >
                    View account
                </button>
            </div>
        );
    }

    const submit = async (e) => {
        e.preventDefault();

        setBusy(true);
        setError('');

        const form = new FormData(e.currentTarget);

        const payload = {
            name: form.get('name'),
            phone: form.get('phone'),
            address: form.get('address'),
            city: form.get('city'),
            pincode: form.get('pincode'),

            items: totals.items.map((item) => ({
                productId: item.product.id,
                size: item.size,
                quantity: item.qty,
            })),
        };

        console.log('ORDER PAYLOAD:', payload);

        try {
            const order = await api('/api/orders', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            console.log('ORDER RESPONSE:', order);
            console.log('WHATSAPP URL:', order.whatsappUrl);

            if (!order) {
                throw new Error('The server did not return an order.');
            }

            if (!order.whatsappUrl) {
                throw new Error(
                    'Order was created, but the WhatsApp URL was not returned by the server.'
                );
            }

            setCart([]);
            setDone(order);

            window.open(
                order.whatsappUrl,
                '_blank',
                'noopener,noreferrer'
            );

            // IMPORTANT:
            // Check exactly what the backend returns.
            console.log('ORDER RESPONSE:', order);
            console.log('WHATSAPP URL:', order?.whatsappUrl);

            if (!order) {
                throw new Error(
                    'The server did not return an order.'
                );
            }

            if (!order.id) {
                throw new Error(
                    'Order was created but no Order ID was returned.'
                );
            }

            if (!order.whatsappUrl) {
                throw new Error(
                    'Order was created, but the WhatsApp URL was not returned by the server.'
                );
            }

            // Clear cart only after successful order creation
            setCart([]);

            // Show success page
            setDone(order);

            // Open the actual WhatsApp URL
            console.log(
                'Opening WhatsApp:',
                order.whatsappUrl
            );

            window.open(
                order.whatsappUrl,
                '_blank',
                'noopener,noreferrer'
            );
        } catch (err) {
            console.error('CHECKOUT ERROR:', err);

            setError(
                err?.message ||
                'Something went wrong while creating your order.'
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <main className="checkout container">
            <div>
                <div className="breadcrumbs">
                    Cart / Checkout
                </div>

                <h1>Checkout</h1>

                {error && (
                    <div className="form-error">
                        {error}
                    </div>
                )}

                <form
                    className="checkout-form"
                    onSubmit={submit}
                >
                    <section>
                        <h2>Contact & delivery</h2>

                        <input
                            name="name"
                            defaultValue={user.name || ''}
                            placeholder="Full name"
                            required
                        />

                        <input
                            type="email"
                            value={user.email || ''}
                            readOnly
                        />

                        <input
                            name="phone"
                            type="tel"
                            placeholder="10-digit mobile number"
                            pattern="[0-9]{10}"
                            maxLength="10"
                            required
                        />

                        <textarea
                            name="address"
                            placeholder="Full delivery address"
                            rows="4"
                            required
                        />

                        <div className="two">
                            <input
                                name="city"
                                placeholder="City"
                                required
                            />

                            <input
                                name="pincode"
                                placeholder="PIN code"
                                pattern="[0-9]{6}"
                                maxLength="6"
                                required
                            />
                        </div>
                    </section>

                    <section>
                        <h2>Payment</h2>

                        <div className="payment-choice">
                            <MessageCircle />

                            <span>
                                <b>
                                    WhatsApp order & payment
                                </b>

                                <small>
                                    Your order details open in WhatsApp.
                                    SR Ateliers can confirm the order
                                    and share/accept the agreed payment
                                    method there.
                                </small>
                            </span>
                        </div>

                        <button
                            className="btn primary full"
                            disabled={busy}
                            type="submit"
                        >
                            <MessageCircle />

                            {busy
                                ? 'Creating order…'
                                : 'Place order on WhatsApp'}
                        </button>
                    </section>
                </form>
            </div>

            <aside className="summary">
                <h2>Summary</h2>

                {totals.items.map((item) => (
                    <div
                        className="mini-item"
                        key={item.key}
                    >
                        <img
                            src={item.product.images[0]}
                            alt=""
                        />

                        <span>
                            {item.product.name} × {item.qty}

                            <small>
                                Size {item.size}
                            </small>
                        </span>

                        <b>
                            ₹
                            {(
                                item.product.price *
                                item.qty
                            ).toLocaleString('en-IN')}
                        </b>
                    </div>
                ))}

                <hr />

                <div>
                    <span>Subtotal</span>

                    <b>
                        ₹
                        {totals.subtotal.toLocaleString(
                            'en-IN'
                        )}
                    </b>
                </div>

                <div>
                    <span>Delivery</span>

                    <b>
                        {totals.shipping
                            ? `₹${totals.shipping}`
                            : 'FREE'}
                    </b>
                </div>

                <div>
                    <span>Total</span>

                    <b>
                        ₹
                        {totals.total.toLocaleString(
                            'en-IN'
                        )}
                    </b>
                </div>
            </aside>
        </main>
    );
}