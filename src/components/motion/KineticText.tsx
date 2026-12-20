import { motion } from 'framer-motion';

interface KineticTextProps {
  text: string;
  className?: string;
  delay?: number;
  italic?: boolean;
}

export function KineticText({
  text,
  className = '',
  delay = 0,
  italic = false,
}: KineticTextProps) {
  const words = text.split(' ').filter(Boolean);

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.26em] ${italic ? 'italic font-light' : ''} ${className}`}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden py-[0.04em]">
          <motion.span
            className="inline-block origin-bottom"
            initial={{ y: '112%', rotateX: 28, opacity: 0 }}
            animate={{ y: '0%', rotateX: 0, opacity: 1 }}
            transition={{
              duration: 0.85,
              delay: delay + idx * 0.07,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
