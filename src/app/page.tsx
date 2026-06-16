'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { dbAdapter } from '@/lib/dbAdapter';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Check authentication status
    const currentUser = dbAdapter.auth.getCurrentUser();
    if (currentUser) {
      router.replace('/dashboard');
    } else {
      router.replace('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-background-gray flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 border-4 border-primary border-t-accent rounded-full animate-spin"></div>
        <p className="font-urdu-sans text-sm text-gray-500">لوڈ ہو رہا ہے...</p>
      </div>
    </div>
  );
}
