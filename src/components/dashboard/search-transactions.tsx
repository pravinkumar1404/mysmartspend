'use client';

import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { useDebounce } from 'use-debounce';

export function SearchTransactions() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [text, setText] = useState(searchParams.get('q') || '');
  const [query] = useDebounce(text, 300);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (query) {
      if (pathname !== '/dashboard/transactions') {
        router.push(`/dashboard/transactions?q=${query}`);
      } else {
        startTransition(() => {
          params.set('q', query);
          router.replace(`${pathname}?${params.toString()}`);
        });
      }
    } else if (pathname === '/dashboard/transactions') {
        startTransition(() => {
            params.delete('q');
            router.replace(`${pathname}?${params.toString()}`);
        });
    }
  }, [query, router, pathname]);

  return (
    <div className="relative">
      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        value={text}
        spellCheck={false}
        onChange={(e) => setText(e.target.value)}
        type="search"
        placeholder="Search transactions..."
        className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
      />
    </div>
  );
}
