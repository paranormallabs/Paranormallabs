'use client';
import {createContext,useContext,useEffect,useMemo,useState,type ReactNode} from 'react';
export type CartProduct={id:string;name:string;department:'paranormal'|'ufologico'|'holistico';price_uyu:number|null;price_usd:number|null;stock_quantity:number;quantity:number;currency?:'UYU'|'USD';discount_active?:boolean;discount_price_uyu?:number|null;discount_price_usd?:number|null};
type CartContextValue={items:CartProduct[];count:number;add:(p:Omit<CartProduct,'quantity'>)=>void;setQuantity:(id:string,n:number)=>void;remove:(id:string)=>void;clear:()=>void};
const CartContext=createContext<CartContextValue|null>(null);
const STORAGE_KEY='paranormal-labs-cart-v1';
export function CartProvider({children}:{children:ReactNode}){const [items,setItems]=useState<CartProduct[]>([]);const [ready,setReady]=useState(false);
useEffect(()=>{try{const raw=localStorage.getItem(STORAGE_KEY);if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed))setItems(parsed.filter(x=>x&&typeof x.id==='string'&&typeof x.quantity==='number'));}}catch{}setReady(true);},[]);
useEffect(()=>{if(ready)localStorage.setItem(STORAGE_KEY,JSON.stringify(items));},[items,ready]);
const value=useMemo<CartContextValue>(()=>({items,count:items.reduce((s,p)=>s+p.quantity,0),add:(p)=>setItems(old=>{const found=old.find(x=>x.id===p.id);if(found)return old.map(x=>x.id===p.id?{...x,quantity:Math.min(x.quantity+1,p.stock_quantity),...p}:x);return [...old,{...p,quantity:1}];}),setQuantity:(id,n)=>setItems(old=>old.map(x=>x.id===id?{...x,quantity:Math.max(1,Math.min(Math.floor(n)||1,x.stock_quantity))}:x)),remove:(id)=>setItems(old=>old.filter(x=>x.id!==id)),clear:()=>setItems([])}),[items]);
return <CartContext.Provider value={value}>{children}</CartContext.Provider>}
export function useCart(){const value=useContext(CartContext);if(!value)throw new Error('useCart debe usarse dentro de CartProvider');return value;}