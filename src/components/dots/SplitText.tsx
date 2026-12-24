'use client';

interface SplitTextProps {
  text: string;
}

/** Split-word rising mask animation matching andreysol.in */
export function SplitText({ text }: SplitTextProps) {
  const words = text.split(' ');

  return (
    <span data-rise="">
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span style={{ animationDelay: `${0.08 + index * 0.055}s` }}>
            {word}
          </span>
        </span>
      ))}
    </span>
  );
}
