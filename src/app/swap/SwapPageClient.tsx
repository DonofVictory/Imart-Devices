'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { SwapPage as SwapPageComponent } from '@/views/SwapPage';

export function SwapPageClient() {
  const router = useRouter();

  return (
    <SwapPageComponent
      onBackToHome={() => {
        router.push('/');
      }}
    />
  );
}
