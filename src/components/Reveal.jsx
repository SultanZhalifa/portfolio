import { useEffect, useRef, useState } from 'react';

// Fades an element up the first time it scrolls into view. The page is prerendered, so the
// first render must show everything: only after mounting does an element that is still below
// the screen get hidden ("armed"), and it fades in when it is scrolled to. The motion lives in
// index.css (.reveal), which also turns it off for people who ask for less motion.
export default function Reveal({ as: Tag = 'div', delay = 0, className = '', style, children, ...rest }) {
  const ref = useRef(null);
  const [state, setState] = useState('idle'); // idle -> armed -> shown

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave it
    setState('armed');
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setState('shown'); io.disconnect(); }
    }, { rootMargin: '0px 0px -40px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${state === 'idle' ? '' : 'is-armed'} ${state === 'shown' ? 'is-in' : ''} ${className}`.replace(/\s+/g, ' ').trim()}
      style={delay ? { ...style, transitionDelay: `${delay}s` } : style}
      {...rest}
    >
      {children}
    </Tag>
  );
}
