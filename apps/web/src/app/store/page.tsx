'use client';
import { useState } from 'react';
import { ShoppingBag, ShoppingCart, Plus, Pencil, Trash2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/shared/page-header';
import { CoinAmount } from '@/components/shared/coin-amount';
import { EmptyState } from '@/components/shared/empty-state';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { storeApi, gamificationApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-store';
import { CreateProductModal } from '@/components/modals/create-product-modal';

interface StoreProduct {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  category?: string | null;
  imageUrl?: string | null;
}

interface GamificationProfile {
  coinBalance?: number;
  totalCoinsEarned?: number;
  currentLevel?: number;
  todayCoins?: number;
}

const CATEGORIES = [
  { key: '',       label: 'Hammasi'  },
  { key: 'DAFTAR', label: 'Daftar'  },
  { key: 'RUCHKA', label: 'Ruchka'  },
  { key: 'STIKER', label: 'Stiker'  },
  { key: 'KITOB',  label: 'Kitob'   },
  { key: 'OTHER',  label: 'Boshqa'  },
];

function StockPill({ stock }: { stock: number }) {
  if (stock === 0) return <Badge variant="danger" size="sm">Tugagan</Badge>;
  if (stock <= 5)  return <Badge variant="warning" size="sm">{stock} ta qoldi</Badge>;
  return <Badge variant="success" size="sm">Mavjud</Badge>;
}

function ProductCardSkeleton() {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <Skeleton className="mb-3 aspect-square w-full rounded-md" />
      <Skeleton className="mb-1.5 h-4 w-3/4" />
      <Skeleton className="mb-4 h-3 w-full" />
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-16" />
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>
    </div>
  );
}

interface ProductCardProps {
  product: StoreProduct;
  isAdmin: boolean;
  balance: number;
  onPurchase: (id: string) => void;
  onEdit: (p: StoreProduct) => void;
  onDelete: (id: string) => void;
  isPending: boolean;
}

function ProductCard({ product, isAdmin, balance, onPurchase, onEdit, onDelete, isPending }: ProductCardProps) {
  const canAfford = balance >= product.price && product.stock > 0;

  return (
    <Card className="group flex flex-col gap-3 p-4 transition-[transform,box-shadow] duration-150 hover:shadow-sm">
      <div className="relative aspect-square overflow-hidden rounded-md bg-surface-3">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ShoppingBag className="size-10 text-text-3/40" aria-hidden="true" />
          </div>
        )}
        {isAdmin && (
          <div className="absolute right-1 top-1 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              type="button"
              onClick={() => onEdit(product)}
              className="grid size-7 place-items-center rounded-md bg-surface/95 text-text-2 shadow-sm hover:text-primary"
              title="Tahrirlash"
            >
              <Pencil className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(product.id)}
              className="grid size-7 place-items-center rounded-md bg-surface/95 text-text-2 shadow-sm hover:text-destructive"
              title="O'chirish"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      <div className="flex-1">
        <h3 className="text-sm font-semibold leading-snug text-text">{product.name}</h3>
        {product.description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-text-3">{product.description}</p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <CoinAmount value={product.price} size={14} color="var(--gold-hex, #c89018)" fontWeight={600} />
          <StockPill stock={product.stock} />
        </div>
        {!isAdmin && (
          <Button
            variant="primary"
            size="sm"
            className="w-full text-xs"
            disabled={!canAfford || isPending}
            onClick={() => onPurchase(product.id)}
          >
            <ShoppingCart className="size-3.5" />
            {product.stock === 0
              ? 'Tugagan'
              : balance < product.price
              ? "Yetarli coin yo'q"
              : 'Sotib olish'}
          </Button>
        )}
      </div>
    </Card>
  );
}

export default function StorePage() {
  const user = useAuth((s) => s.user);
  const isAdmin = user?.role === 'CENTER_ADMIN' || user?.role === 'SUPERADMIN';
  const isStudent = user?.role === 'STUDENT';
  const [category, setCategory] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StoreProduct | null>(null);

  const queryClient = useQueryClient();

  const { data: rawProducts = [], isLoading: productsLoading } = useQuery({
    queryKey: ['store', 'products', category],
    queryFn: () => storeApi.products(category || undefined) as Promise<StoreProduct[]>,
  });

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['gamification', 'my'],
    queryFn: () => gamificationApi.myProfile() as Promise<GamificationProfile>,
    enabled: isStudent,
  });

  const purchaseMutation = useMutation({
    mutationFn: (productId: string) => storeApi.purchase(productId, 1),
    onSuccess: () => {
      toast.success('Sotib olindi!');
      void queryClient.invalidateQueries({ queryKey: ['store'] });
      void queryClient.invalidateQueries({ queryKey: ['gamification'] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => storeApi.deleteProduct(id),
    onSuccess: () => {
      toast.success("Mahsulot o'chirildi");
      void queryClient.invalidateQueries({ queryKey: ['store'] });
    },
    onError: (e: unknown) => toast.error(e instanceof Error ? e.message : 'Xato'),
  });

  const isLoading  = productsLoading || (isStudent && profileLoading);
  const balance    = profile?.coinBalance ?? 0;
  const totalEarned = profile?.totalCoinsEarned ?? 0;
  const todayCoins = profile?.todayCoins ?? 0;

  const COINS_PER_LEVEL = 1000;
  const level = Math.floor(totalEarned / COINS_PER_LEVEL) + 1;
  const levelProgress = ((totalEarned % COINS_PER_LEVEL) / COINS_PER_LEVEL) * 100;

  const handleDelete = (id: string) => {
    const product = rawProducts.find((p) => p.id === id);
    const ok = window.confirm(`"${product?.name ?? 'Mahsulot'}" o'chirilsinmi?`);
    if (ok) deleteMutation.mutate(id);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-5 lg:p-7">
        <PageHeader
          title="Coin do'koni"
          description={
            isAdmin
              ? "Mahsulotlarni boshqaring — qo'shing, tahrirlang, o'chiring"
              : "Yig'ilgan coinlaringizni mahsulotlarga almashtiring"
          }
          actions={
            isAdmin ? (
              <Button
                size="sm"
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                <Plus className="size-3.5" /> Mahsulot qo&apos;shish
              </Button>
            ) : null
          }
        />

        {/* Hero balance card — only for students */}
        {isStudent && !isLoading && (
          <div className="relative overflow-hidden rounded-xl border border-primary/20 bg-primary-ink p-6 text-white">
            <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute bottom-0 right-20 h-40 w-40 rounded-full bg-white/5 blur-2xl" />

            <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <p className="mb-1.5 text-xs font-medium text-white/60">Joriy balans</p>
                <CoinAmount value={balance} size={32} color="#fff" fontWeight={600} />
                {todayCoins > 0 && (
                  <p className="mt-1.5 text-xs font-medium text-accent-bright">
                    +{todayCoins} coin bugun
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <div className="mb-1.5 flex justify-between text-xs text-white/60">
                  <span>Level {level}</span>
                  <span>Level {level + 1}</span>
                </div>
                <div className="relative h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{
                      width: `${levelProgress}%`,
                      background: 'linear-gradient(90deg, #9af0c4 0%, #fff 100%)',
                    }}
                  />
                </div>
                <p className="mt-2 text-sm text-white/80">
                  Yana{' '}
                  <span className="font-semibold tabular-nums text-white">
                    {COINS_PER_LEVEL - (totalEarned % COINS_PER_LEVEL)}
                  </span>{' '}
                  coin → Level {level + 1}
                </p>
                <p className="mt-0.5 text-xs text-white/50">
                  Jami yig&apos;gan:{' '}
                  <span className="font-medium text-white/80 tabular-nums">
                    {totalEarned.toLocaleString('en-US').replace(/,/g, ' ')}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-1 rounded-md border border-border bg-surface-2 p-1 w-fit">
          {CATEGORIES.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              aria-pressed={category === key}
              className={[
                'inline-flex h-7 items-center whitespace-nowrap rounded-sm px-3 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
                category === key ? 'bg-surface text-text shadow-xs' : 'text-text-2 hover:text-text',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : rawProducts.length === 0 ? (
          <Card className="p-0">
            <EmptyState
              icon={ShoppingBag}
              title="Mahsulotlar yo'q"
              description={
                isAdmin
                  ? "Hali mahsulot qo'shilmagan. Yuqoridagi tugma orqali birinchi mahsulotni qo'shing."
                  : category
                    ? "Bu kategoriyada hozircha mahsulot qo'shilmagan."
                    : "Do'konda hali mahsulot yo'q. Admin mahsulot qo'shganda bu yerda ko'rinadi."
              }
              action={
                isAdmin ? (
                  <Button
                    onClick={() => {
                      setEditing(null);
                      setModalOpen(true);
                    }}
                  >
                    <Plus className="size-3.5" /> Birinchi mahsulot
                  </Button>
                ) : undefined
              }
            />
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {rawProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isAdmin={isAdmin}
                balance={balance}
                isPending={purchaseMutation.isPending}
                onPurchase={(id) => purchaseMutation.mutate(id)}
                onEdit={(p) => {
                  setEditing(p);
                  setModalOpen(true);
                }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        <CreateProductModal
          open={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          editing={editing}
        />
      </div>
    </AppShell>
  );
}
