import { motion } from 'framer-motion';
import { prefersReducedMotion } from '../../utils/celebration';

/**
 * TextReveal - Editorial typography reveal supporting:
 * 'words' | 'chars' | 'lines' | 'blur' | 'clip'
 */
export function TextReveal({
  text = '',
  mode = 'words',
  as: Tag = 'p',
  className = '',
  delay = 0,
  stagger = 0.045,
}) {
  const reduced = prefersReducedMotion();
  if (reduced || !text) {
    return <Tag className={className}>{text}</Tag>;
  }

  if (mode === 'blur') {
    return (
      <motion.div
        initial={{ opacity: 0, filter: 'blur(8px)', y: 12 }}
        whileInView={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        <Tag className={className}>{text}</Tag>
      </motion.div>
    );
  }

  if (mode === 'clip') {
    return (
      <span className="inline-block overflow-hidden align-bottom">
        <motion.span
          initial={{ y: '105%', opacity: 0 }}
          whileInView={{ y: '0%', opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
          className={`inline-block ${className}`}
        >
          {text}
        </motion.span>
      </span>
    );
  }

  const units =
    mode === 'chars'
      ? Array.from(text)
      : mode === 'lines'
        ? text.split('\n')
        : text.split(' ');

  return (
    <Tag className={className} aria-label={text}>
      {units.map((unit, idx) => (
        <span
          key={`${unit}-${idx}`}
          className={mode === 'lines' ? 'block overflow-hidden' : 'inline-block overflow-hidden'}
        >
          <motion.span
            initial={{ opacity: 0, y: '100%' }}
            whileInView={{ opacity: 1, y: '0%' }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.65,
              delay: delay + idx * stagger,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block"
          >
            {unit === ' ' ? '\u00A0' : unit}
            {mode === 'words' && idx < units.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
