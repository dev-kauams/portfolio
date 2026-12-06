import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

const SCRAMBLE_CHARS = '#@$%&*';

interface ScrambleTextProps {
  text: string;
  className?: string;
}

export function ScrambleText({ text, className = '' }: ScrambleTextProps) {
  const [displayText, setDisplayText] = useState(text);
  const reducedMotion = useReducedMotion();
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    setDisplayText(text);
  }, [text]);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  const triggerScramble = () => {
    if (reducedMotion) return;

    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
    }

    let iteration = 0;
    const totalLength = text.length;

    const tick = () => {
      const next = text
        .split('')
        .map((char, index) => {
          if (char === ' ') return ' ';
          if (index < iteration) return text[index];
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        })
        .join('');

      setDisplayText(next);
      iteration += 0.65;

      if (iteration < totalLength) {
        frameRef.current = window.requestAnimationFrame(tick);
      } else {
        setDisplayText(text);
        frameRef.current = null;
      }
    };

    frameRef.current = window.requestAnimationFrame(tick);
  };

  return (
    <span className={className} onMouseEnter={triggerScramble} onFocus={triggerScramble}>
      {displayText}
    </span>
  );
}
