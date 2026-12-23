import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { HomeSourceLogo } from './VeloraLogo';

interface SplashScreenProps {
  durationMs?: number;
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  durationMs = 3000,
  onComplete,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, durationMs);
    return () => clearTimeout(timer);
  }, [durationMs, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        background:
          'linear-gradient(135deg, #DED3C5 0%, #EAE1D5 42%, #DFD4C6 100%)',
      }}
    >
      {/* Subtle Sunlit Window Shadow Rays matching the logo backdrop */}
      <div
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          backgroundImage:
            'repeating-linear-gradient(118deg, rgba(255,250,242,0.48) 0px, rgba(255,250,242,0.48) 54px, rgba(168,153,136,0.18) 54px, rgba(168,153,136,0.18) 88px)',
        }}
      />

      {/* Soft Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at center, transparent 40%, rgba(120, 105, 88, 0.16) 100%)',
        }}
      />

      {/* Center Embossed HOME SOURCE Logo */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="relative z-10 flex flex-col items-center px-6"
      >
        <HomeSourceLogo
          variant="embossed"
          size="xl"
          showOrnament={true}
          showSubtitle={false}
        />

        {/* Subtle 3-second loading bar */}
        <div className="mt-8 w-40 h-1 rounded-full bg-[#24351C]/15 overflow-hidden">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: durationMs / 1000, ease: 'linear' }}
            className="h-full bg-[#24351C] rounded-full"
          />
        </div>
      </motion.div>
    </motion.div>
  );
};
