'use client';
import Link from 'next/link';
import {useCart} from './cart-provider';
export function CartLink(){const {count}=useCart();return <Link className="cart-link" href="/carrito">Carrito <span>{count}</span></Link>}
