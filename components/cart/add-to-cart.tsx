'use client';
import {useState} from 'react';
import {useCart} from './cart-provider';
type Props={product:{id:string;name:string;department:'paranormal'|'ufologico'|'holistico';price_uyu:number|null;price_usd:number|null;stock_quantity:number}};
export function AddToCart({product}:Props){const {add}=useCart();const [added,setAdded]=useState(false);const disabled=product.stock_quantity<1||(product.price_uyu==null&&product.price_usd==null);return <button className="add-button" disabled={disabled} onClick={()=>{add(product);setAdded(true);window.setTimeout(()=>setAdded(false),1500)}}>{disabled?'No disponible':added?'Agregado ✓':'Agregar al carrito +'}</button>}
