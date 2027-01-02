'use client';
import {createContext,useContext,useEffect,useMemo,useState,type ReactNode} from 'react';
import {createClient} from '@/lib/supabase/client';
export type CartProduct={id:string;name:string;department:'paranormal'|'ufologico'|'holistico';price_uyu:number|null;price_usd:number|null;stock_quantity:number;quantity:number;currency?:'UYU'|'USD';discount_active?:boolean;discount_price_uyu?:number|null;discount_price_usd?:number|null;availability_status?:string};
type CartContextValue={items:CartProduct[];count:number;signedIn:boolean;add:(p:Omit<CartProduct,'quantity'>)=>boolean;setQuantity:(id:string,n:number)=>void;remove:(id:string)=>void;clear:()=>void};
const CartContext=createContext<CartContextValue|null>(null);
const LEGACY_STORAGE_KEY='paranormal-labs-cart-v1';
const storageKey=(userId:string)=>`paranormal-labs-cart-v2:${userId}`;
type StoredItem={id:string;quantity:number};
type PriceRow={product_id:string;price_uyu:number|null;price_usd:number|null;currency:'UYU'|'USD';discount_active:boolean;discount_price_uyu:number|null;discount_price_usd:number|null};
export function CartProvider({children}:{children:ReactNode}){
 const [items,setItems]=useState<CartProduct[]>([]);
 const [userId,setUserId]=useState<string|null>(null);
 const [loadedUserId,setLoadedUserId]=useState<string|null>(null);
 const [canUseCart,setCanUseCart]=useState(false);
 useEffect(()=>{
  const db=createClient();
  try{localStorage.removeItem(LEGACY_STORAGE_KEY)}catch{}
  let alive=true;
  db.auth.getUser().then(({data})=>{if(alive)setUserId(data.user?.id??null)});
  const {data:{subscription}}=db.auth.onAuthStateChange((_event,session)=>{if(alive)setUserId(session?.user?.id??null)});
  return()=>{alive=false;subscription.unsubscribe()};
 },[]);
 useEffect(()=>{
  let alive=true;
  setItems([]);
  setCanUseCart(false);
  setLoadedUserId(null);
  if(!userId){setLoadedUserId(null);return()=>{alive=false};}
  (async()=>{
   const db=createClient() as unknown as import('@supabase/supabase-js').SupabaseClient;
   const {data:allowed,error:accessError}=await db.rpc('can_view_prices');
   if(!alive)return;
   if(accessError||allowed!==true){setLoadedUserId(userId);return;}
   let stored:StoredItem[]=[];
   try{const raw=localStorage.getItem(storageKey(userId));const parsed=raw?JSON.parse(raw):[];if(Array.isArray(parsed))stored=parsed.filter((x):x is StoredItem=>!!x&&typeof x.id==='string'&&Number.isInteger(x.quantity)&&x.quantity>0);}catch{}
   if(!stored.length){setCanUseCart(true);setLoadedUserId(userId);return;}
   const ids=[...new Set(stored.map(x=>x.id))];
   const {data:products,error:productsError}=await db.from('products_storefront').select('id,name,department,stock_quantity,currency,availability_status').in('id',ids);
   if(!alive)return;
   if(productsError||!products){setCanUseCart(true);setLoadedUserId(userId);return;}
   const {data:priceRows}=await db.rpc('get_product_price_data',{p_product_ids:ids});
   if(!alive)return;
   const prices=new Map<string,PriceRow>(((priceRows||[]) as PriceRow[]).map(row=>[row.product_id,row]));
   const quantities=new Map(stored.map(x=>[x.id,x.quantity]));
   const restored=(products as Array<{id:string;name:string;department:CartProduct['department'];stock_quantity:number;currency:'UYU'|'USD';availability_status:string}>)
    .filter(p=>(quantities.get(p.id)||0)>0&&p.stock_quantity>0)
    .map(p=>{const price=prices.get(p.id);return {...p,price_uyu:price?.price_uyu??null,price_usd:price?.price_usd??null,discount_active:price?.discount_active??false,discount_price_uyu:price?.discount_price_uyu??null,discount_price_usd:price?.discount_price_usd??null,quantity:Math.min(quantities.get(p.id)||1,p.stock_quantity)} as CartProduct});
   setItems(restored);setCanUseCart(true);setLoadedUserId(userId);
  })();
  return()=>{alive=false};
 },[userId]);
 useEffect(()=>{
  if(!userId||loadedUserId!==userId)return;
  try{localStorage.setItem(storageKey(userId),JSON.stringify(items.map(({id,quantity})=>({id,quantity}))));}catch{}
 },[items,userId,loadedUserId]);
 const signedIn=!!userId&&loadedUserId===userId&&canUseCart;
 const value=useMemo<CartContextValue>(()=>({
  items:signedIn?items:[],count:signedIn?items.reduce((s,p)=>s+p.quantity,0):0,signedIn,
  add:(p)=>{if(!signedIn)return false;setItems(old=>{const found=old.find(x=>x.id===p.id);if(found)return old.map(x=>x.id===p.id?{...x,...p,quantity:Math.min(x.quantity+1,p.stock_quantity)}:x);return [...old,{...p,quantity:1}];});return true;},
  setQuantity:(id,n)=>{if(signedIn)setItems(old=>old.map(x=>x.id===id?{...x,quantity:Math.max(1,Math.min(Math.floor(n)||1,x.stock_quantity))}:x));},
  remove:(id)=>{if(signedIn)setItems(old=>old.filter(x=>x.id!==id));},
  clear:()=>{setItems([]);if(userId)try{localStorage.setItem(storageKey(userId),'[]')}catch{}}
 }),[items,signedIn,userId]);
 return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
export function useCart(){const value=useContext(CartContext);if(!value)throw new Error('useCart debe usarse dentro de CartProvider');return value;}
