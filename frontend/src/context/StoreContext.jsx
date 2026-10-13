
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import catalog from '../data/products.json';
import { api, clearSession, saveSession } from '../services/api';

const Ctx = createContext(null);

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(catalog);
  const [cart, setCart] = useState(() => read('srCart', []));
  const [wishlist, setWishlist] = useState(() =>
    read('srWishlist', []).map(String)
  );
  const [user, setUser] = useState(() => read('srUser', null));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    localStorage.setItem('srCart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.removeItem('srProducts');
  }, []);

  useEffect(() => {
    localStorage.setItem('srWishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('srUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('srUser');
    }
  }, [user]);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const data = await api('/api/products');

        if (alive && Array.isArray(data)) {
          setProducts(data);
        }

        if (localStorage.getItem('srToken')) {
          try {
            const me = await api('/api/me');
            if (alive) setUser(me);
          } catch {
            clearSession();
            if (alive) setUser(null);
          }
        }
      } catch {
        // Keep the bundled catalog available if the API is offline.
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const addToCart = (
    product,
    size = product?.sizes?.[0] || 'M',
    qty = 1
  ) => {
    if (!product) return;

    setCart((currentCart) => {
      const key = `${product.id}-${size}`;
      const found = currentCart.find((item) => item.key === key);

      if (found) {
        return currentCart.map((item) =>
          item.key === key
            ? { ...item, qty: item.qty + qty }
            : item
        );
      }

      return [
        ...currentCart,
        {
          key,
          productId: product.id,
          size,
          qty,
        },
      ];
    });
  };

  const updateQty = (key, qty) => {
    setCart((currentCart) =>
      qty < 1
        ? currentCart.filter((item) => item.key !== key)
        : currentCart.map((item) =>
            item.key === key ? { ...item, qty } : item
          )
    );
  };

  const remove = (key) => {
    setCart((currentCart) =>
      currentCart.filter((item) => item.key !== key)
    );
  };

  const toggleWishlist = (id) => {
    setWishlist((currentWishlist) => {
      const key = String(id);

      return currentWishlist.includes(key)
        ? currentWishlist.filter((item) => item !== key)
        : [...currentWishlist, key];
    });
  };

  const login = (session) => {
    saveSession(session.token, session.user);
    setUser(session.user);
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  const totals = useMemo(() => {
    const items = cart
      .map((item) => ({
        ...item,
        product: products.find(
          (product) =>
            String(product.id) === String(item.productId)
        ),
      }))
      .filter((item) => item.product);

    const subtotal = items.reduce(
      (sum, item) => sum + item.product.price * item.qty,
      0
    );

    const shipping =
      subtotal === 0 ? 0 : subtotal >= 2499 ? 0 : 99;

    return {
      items,
      subtotal,
      shipping,
      total: subtotal + shipping,
      count: items.reduce((sum, item) => sum + item.qty, 0),
    };
  }, [cart, products]);

  const value = {
    products,
    setProducts,
    cart,
    setCart,
    wishlist,
    toggleWishlist,
    user,
    setUser,
    addToCart,
    updateQty,
    remove,
    totals,
    login,
    logout,
    loading,
  };

  return (
    <Ctx.Provider value={value}>
      {children}
    </Ctx.Provider>
  );
}

export const useStore = () => useContext(Ctx);
