'use client';
import { useState } from 'react';
import {
  ShoppingBag, Loader2, Package, History, Check, Clock, X, Truck,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Display, FoilBadge } from '@/components/design';
import { CoinAmount } from '@/components/shared/coin-amount';
import { storeApi, gamificationApi } from '@/lib/api';

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  category: string | null;
  images: string[];
}

interface Order {
  id: string;
  quantity: number;
  totalCoins: number;
  status: 'NEW' | 'CONFIRMED' | 'DELIVERED' | 'CANCELLED';
  deliveredAt: string | null;
  cancelledAt: string | null;
  cancelNote: string | null;
  createdAt: string;
  product: { id: string; name: string; images: string[]; category: string | null };
}

const CATEGORIES = [
  { key: '',       label: 'Hammasi' },
  { key: 'DAFTAR', label: 'Daftar'  },
  { key: 'RUCHKA', label: 'Ruchka'  },
  { key: 'STIKER', label: 'Stiker'  },
  { key: 'KITOB',  label: 'Kitob'   },
  { key: 'OTHER',  label: 'Boshqa'  },
];

const ORDER_STATUS_CFG: Record<Order['status'], { label: string; variant: 'info' | 'warning' | 'success' | 'danger'; icon: React.ReactNode }> = {
  NEW:       { label: 'Yangi',         variant: 'info',    icon: <Clock className="size-3" /> },
  CONFIRMED: { label: 'Tasdiqlangan',  variant: 'warning', icon: <Check className="size-3" /> },
  DELIVERED: { label: 'Topshirildi',   variant: 'success', icon: <Truck className="size-3" /> },
  CANCELLED: { label: 'Bekor qilindi', variant: 'danger',  icon: <X className="size-3" /> },
};

export default function MyStore() {
  const qc = useQueryClient();
  const [tab, setTab] = useState('shop');
  const [category, setCategory] = useState('');

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['store', 'products', category],
    queryFn: () => storeApi.products(category || undefined) as Promise<Product[]>,
  });
  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ['store', 'my-orders'],
    queryFn: () => storeApi.myOrders() as Promise<Order[]>,
  });
  const { data: profile } = useQuery({
    queryKey: ['gamification', 'my'],
    queryFn: () => gamificationApi.myProfile() as Promise<{ coinBalance: number }>,
  });

  const purchase = useMutation({
    mutationFn: (productId: string) => storeApi.purchase(productId),
    onSuccess: () => {
      toast.success('Sotib olindi!', { description: 'Markazga borib oling' });
      void qc.invalidateQueries({ queryKey: ['store'] });
      void qc.invalidateQueries({ queryKey: ['gamification'] });
      void qc.invalidateQueries({ queryKey: ['coins'] });
      void qc.invalidateQueries({ queryKey: ['portfolio'] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const balance = profile?.coinBalance ?? 0;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="ep-eyebrow text-text-3">Coin do&apos;koni</div>
            <Display size="page" voice="serious" className="mt-1">
              <span className="font-light">Coin</span>{' '}
              <span className="ep-headline-soft">bozori</span>
            </Display>
            <p className="mt-2 text-sm text-text-3">
              Yig&apos;ilgan coinlaringizni mahsulotlarga almashtiring
            </p>
          </div>
          <FoilBadge variant="filled" icon={ShoppingBag} className="!text-base !px-4 !py-2">
            Balans: {balance} coin
          </FoilBadge>
        </header>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="mb-5">
            <TabsTrigger value="shop">
              <ShoppingBag className="size-3.5 mr-1" />
              Do&apos;kon
            </TabsTrigger>
            <TabsTrigger value="history">
              <History className="size-3.5 mr-1" />
              Mening buyurtmalarim
              {orders.length > 0 && (
                <Badge variant="neutral" size="sm" className="ml-1.5">{orders.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* SHOP */}
          <TabsContent value="shop">
            {/* Category filter */}
            <div className="mb-5 flex flex-wrap gap-1 rounded-md border border-border bg-surface-2 p-1 w-fit">
              {CATEGORIES.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategory(key)}
                  aria-pressed={category === key}
                  className={[
                    'inline-flex h-7 items-center whitespace-nowrap rounded-sm px-3 text-sm font-medium transition-all',
                    category === key
                      ? 'bg-surface text-text shadow-xs'
                      : 'text-text-2 hover:text-text',
                  ].join(' ')}
                >
                  {label}
                </button>
              ))}
            </div>

            {productsLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <Card key={i} className="overflow-hidden p-0">
                    <Skeleton className="aspect-[4/3] w-full" />
                    <div className="p-4 space-y-2">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  </Card>
                ))}
              </div>
            ) : products.length === 0 ? (
              <Card className="flex flex-col items-center gap-3 p-12 text-center">
                <ShoppingBag className="size-12 text-text-3/40" />
                <div className="font-semibold">
                  {category
                    ? "Bu kategoriyada mahsulot yo'q"
                    : "Hozircha mahsulotlar yo'q"}
                </div>
                <div className="max-w-sm text-sm text-text-3">
                  Admin yangi mahsulot qo&apos;shganda bu yerda ko&apos;rinadi
                </div>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {products.map((p) => {
                  const canBuy = balance >= p.price && p.stock > 0;
                  const isPending = purchase.isPending && purchase.variables === p.id;
                  return (
                    <Card
                      key={p.id}
                      className="group overflow-hidden p-0 transition-all hover:shadow-md"
                    >
                      <div className="relative aspect-[4/3] bg-gradient-to-br from-primary/5 to-coin/10">
                        {p.images[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Package className="size-12 text-text-3/40" />
                          </div>
                        )}
                        {p.stock <= 5 && p.stock > 0 && (
                          <span className="absolute right-2 top-2 rounded-full bg-warning/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                            {p.stock} ta qoldi
                          </span>
                        )}
                        {p.stock === 0 && (
                          <div className="absolute inset-0 grid place-items-center bg-foreground/40 backdrop-blur-[2px]">
                            <span className="rounded-full bg-destructive/90 px-3 py-1 text-xs font-semibold text-white">
                              Tugagan
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        {p.category && (
                          <Badge variant="neutral" size="sm" className="mb-2">{p.category}</Badge>
                        )}
                        <div className="text-[14px] font-semibold leading-tight">{p.name}</div>
                        {p.description && (
                          <p className="mt-1 text-xs text-text-3 leading-snug line-clamp-2">
                            {p.description}
                          </p>
                        )}
                        <div className="mt-3 flex items-center justify-between">
                          <CoinAmount value={p.price} size={15} fontWeight={700} color="var(--gold-hex, #c89018)" />
                          {balance < p.price && p.stock > 0 && (
                            <span className="text-[10px] text-destructive">
                              {p.price - balance} kam
                            </span>
                          )}
                        </div>
                        <Button
                          variant="coin"
                          size="sm"
                          className="mt-3 w-full"
                          disabled={!canBuy || isPending}
                          onClick={() => purchase.mutate(p.id)}
                        >
                          {isPending ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <ShoppingBag className="size-3.5" />
                          )}
                          {p.stock === 0
                            ? 'Tugagan'
                            : balance < p.price
                            ? "Coin yetarli emas"
                            : 'Sotib olish'}
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* HISTORY */}
          <TabsContent value="history">
            {ordersLoading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <Card key={i} className="p-4">
                    <Skeleton className="h-16 w-full" />
                  </Card>
                ))}
              </div>
            ) : orders.length === 0 ? (
              <Card className="flex flex-col items-center gap-3 p-12 text-center">
                <History className="size-10 text-text-3/40" />
                <div className="font-semibold">Sotib olish tarixi bo&apos;sh</div>
                <div className="max-w-sm text-sm text-text-3">
                  Birinchi xaridingiz shu yerda ko&apos;rinadi
                </div>
              </Card>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => {
                  const cfg = ORDER_STATUS_CFG[order.status];
                  const date = new Date(order.createdAt);
                  return (
                    <Card key={order.id} className="flex items-center gap-4 p-4">
                      <div className="grid size-14 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary/5 to-coin/10">
                        {order.product.images[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={order.product.images[0]}
                            alt={order.product.name}
                            className="h-full w-full rounded-lg object-cover"
                          />
                        ) : (
                          <Package className="size-6 text-text-3/40" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="text-[14px] font-semibold truncate">{order.product.name}</div>
                          <Badge variant={cfg.variant} size="sm" className="gap-1">
                            {cfg.icon}
                            {cfg.label}
                          </Badge>
                        </div>
                        <div className="mt-0.5 text-[11.5px] text-text-3">
                          {date.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })}
                          {order.quantity > 1 && ` · ${order.quantity} ta`}
                        </div>
                        {order.cancelNote && order.status === 'CANCELLED' && (
                          <div className="mt-1 text-[11px] text-destructive">
                            Sabab: {order.cancelNote}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className={`font-mono text-sm font-semibold tabular-nums ${
                          order.status === 'CANCELLED' ? 'text-text-3 line-through' : 'text-destructive'
                        }`}>
                          −{order.totalCoins}
                        </div>
                        <div className="text-[10px] text-text-3">coin</div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
