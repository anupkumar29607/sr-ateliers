import React,{createContext,useContext,useEffect,useMemo,useState} from 'react';
import catalog from '../data/products.json';
import {api,clearSession,saveSession} from '../services/api';
const Ctx=createContext(null);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};

export function StoreProvider({children}){
 const [products,setProducts]=useState(catalog);
 const [cart,setCart]=useState(()=>read('srCart',[]));
 const [wishlist,setWishlist]=useState(()=>read('srWishlist',[]).map(String));
 const [user,setUser]=useState(()=>read('srUser',null));
 const [loading,setLoading]=useState(true);

 useEffect(()=>{localStorage.setItem('srCart',JSON.stringify(cart))},[cart]);
 useEffect(()=>{localStorage.removeItem('srProducts')},[]);
 useEffect(()=>{localStorage.setItem('srWishlist',JSON.stringify(wishlist))},[wishlist]);
 useEffect(()=>{if(user)localStorage.setItem('srUser',JSON.stringify(user));else localStorage.removeItem('srUser')},[user]);

 useEffect(()=>{
   let alive=true;
   (async()=>{
     try {
       const data=await api('/api/products');
       if(alive&&Array.isArray(data))setProducts(data);
       if(localStorage.getItem('srToken')) {
         try { const me=await api('/api/me'); if(alive)setUser(me); }
         catch { clearSession(); if(alive)setUser(null); }
       }
     } catch {
       // Keep the bundled catalog available during local development/offline startup.
     } finally { if(alive)setLoading(false); }
   })();
   return()=>{alive=false};
 },[]);

 const addToCart=(product,size=product.sizes?.[0]||'M',qty=1)=>setCart(c=>{const key=`${product.id}-${size}`;const found=c.find(x=>x.key===key);return found?c.map(x=>x.key===key?{...x,qty:x.qty+qty}:x):[...c,{key,productId:product.id,size,qty}]});
 const updateQty=(key,qty)=>setCart(c=>qty<1?c.filter(x=>x.key!==key):c.map(x=>x.key===key?{...x,qty}:x));
 const remove=(key)=>setCart(c=>c.filter(x=>x.key!==key));
 const toggleWishlist=(id)=>setWishlist(w=>{const key=String(id);return w.includes(key)?w.filter(x=>x!==key):[...w,key]});
 const login=(session)=>{saveSession(session.token,session.user);setUser(session.user)};
 const logout=()=>{clearSession();setUser(null)};
 const totals=useMemo(()=>{const items=cart.map(i=>({...i,product:products.find(p=>String(p.id)===String(i.productId))})).filter(i=>i.product);const subtotal=items.reduce((s,i)=>s+i.product.price*i.qty,0);const shipping=subtotal===0?0:subtotal>=2499?0:99;return {items,subtotal,shipping,total:subtotal+shipping,count:items.reduce((s,i)=>s+i.qty,0)}},[cart,products]);
 const value={products,setProducts,cart,setCart,wishlist,toggleWishlist,user,setUser,addToCart,updateQty,remove,totals,login,logout,loading};
 return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useStore=()=>useContext(Ctx);
