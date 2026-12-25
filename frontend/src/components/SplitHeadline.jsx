import { motion } from 'framer-motion';

export default function SplitHeadline({ text, style, className }) {
  const words = String(text).split(' ');
  return (
    <span className={className} style={{ ...style, display: 'inline-flex', flexWrap: 'wrap', columnGap: '0.26em' }}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} style={{ overflow: 'hidden', display: 'inline-block' }}>
          <motion.span
            initial={{ y: '100%', opacity: 0.15 }}
            whileInView={{ y: '0%', opacity: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{
              duration: 0.72,
              delay: Math.min(idx * 0.09, 0.5),
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ display: 'inline-block' }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
