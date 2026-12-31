'use client';

import React from 'react';
import { ThemeProvider } from 'next-themes';
import { AppProvider } from '@/contexts/AppContext';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AppProvider>{children}</AppProvider>
    </ThemeProvider>
  );
}
