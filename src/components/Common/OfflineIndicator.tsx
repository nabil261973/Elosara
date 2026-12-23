import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-[#113229] text-[#FAF6F0] border border-[#C5A059]/60 shadow-2xl rounded-2xl px-4 py-2.5 flex items-center gap-2 text-xs font-bold whitespace-nowrap"
    >
      <WifiOff className="w-4 h-4 text-[#D8B46C] shrink-0" />
      <span>لا يوجد اتصال بالإنترنت — يتم عرض الواجهة المخزنة مؤقتاً</span>
    </div>
  );
};
