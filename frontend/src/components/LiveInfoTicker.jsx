import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const MESSAGES = [
  '42+ verified restaurants across 15 cities',
  'Local delivery in 20–35 mins near you',
  'Free delivery on products ₹499+ & food ₹399+',
  '100% Cash on Delivery & Pay Later available',
  'Fresh dishes prepared straight by each kitchen',
];

export default function LiveInfoTicker() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % MESSAGES.length);
    }, 5200);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 9,
        padding: '7px 15px',
        borderRadius: 999,
        background: 'rgba(255,255,255,0.09)',
        border: '1px solid rgba(255,255,255,0.16)',
        marginBottom: 18,
        minHeight: 34,
        maxWidth: '100%',
      }}
    >
      <motion.span
        animate={{ scale: [1, 1.25, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: '#22c55e',
          flexShrink: 0,
        }}
      />
      <Sparkles size={13} color="#fb923c" style={{ flexShrink: 0 }} />
      <div style={{ overflow: 'hidden', lineHeight: '20px' }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={idx}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{
              display: 'inline-block',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: 'rgba(255,255,255,0.92)',
              whiteSpace: 'nowrap',
            }}
          >
            {MESSAGES[idx]}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
