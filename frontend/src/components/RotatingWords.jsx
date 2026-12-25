import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export default function RotatingWords({ words = ['crave.', 'love.', 'discover.', 'order.'], interval = 4500 }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % words.length);
    }, interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  return (
    <span
      style={{
        display: 'inline-grid',
        overflow: 'hidden',
        verticalAlign: 'bottom',
        color: 'var(--accent)',
        minWidth: '3.6em',
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={words[index]}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ display: 'inline-block', gridArea: '1 / 1' }}
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
