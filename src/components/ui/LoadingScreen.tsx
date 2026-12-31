import { motion } from 'framer-motion';

interface LoadingScreenProps {
  progress: number;
}

export function LoadingScreen({ progress }: LoadingScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#030406]"
    >
      {/* Subtle aperture ring */}
      <div className="relative flex h-24 w-24 items-center justify-center">
        <div className="h-24 w-24 rounded-full border border-white/10" />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border-t border-[#f4a950]"
        />
        <span className="timecode text-xs tracking-widest text-[#edeae4]">
          {Math.round(progress)}%
        </span>
      </div>

      <p className="mt-7 font-display text-xl font-medium tracking-[0.34em] text-[#edeae4]">
        KAIRO STUDIO
      </p>
      <p className="timecode mt-2 text-[10px] uppercase tracking-[0.26em] text-[#8d93a0]">
        Initializing 3D Soundstage &amp; Optics
      </p>

      <div className="mt-6 h-[1px] w-56 overflow-hidden bg-white/10">
        <motion.div
          className="h-full bg-[#f4a950]"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        />
      </div>
    </motion.div>
  );
}
