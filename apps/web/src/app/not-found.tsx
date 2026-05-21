import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="text-7xl">🔍</div>
      <h1 className="text-3xl font-semibold tracking-tight">Sahifa topilmadi</h1>
      <p className="max-w-sm text-sm text-text-3">
        Siz qidirgan sahifa mavjud emas yoki ko'chirilgan bo'lishi mumkin.
      </p>
      <Button asChild className="mt-4">
        <Link href="/">Bosh sahifaga qaytish</Link>
      </Button>
    </div>
  );
}
