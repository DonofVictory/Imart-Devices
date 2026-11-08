'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ContactPage as ContactPageComponent } from '@/views/ContactPage';

export function ContactPageClient() {
  const router = useRouter();

  return (
    <ContactPageComponent
      onBackToHome={() => {
        router.push('/');
      }}
    />
  );
}
