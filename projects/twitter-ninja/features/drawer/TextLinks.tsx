import React from 'react';

const tokens = /(https?:\/\/[^\s]+|@[A-Za-z0-9_]{1,20}|#[^\s#]+)/g;

function linkFor(part: string) {
   if (part.startsWith('@')) return '/' + part.slice(1);
   if (part.startsWith('#')) return '/hashtag/' + encodeURIComponent(part.slice(1));
   return part;
}

export function TextLinks({ text, truncated = false }: { text: string; truncated?: boolean }) {
   const parts = text.split(tokens);
   return <>{parts.map((part, index) => {
      // A preview may end in the middle of a URL, handle or hashtag.
      const incomplete = truncated && index === parts.length - 2 && !parts[index + 1];
      if (index % 2 === 0 || incomplete) return part;
      return <a key={index} href={linkFor(part)} target="_blank" rel="noopener noreferrer">{part}</a>;
   })}{truncated && '…'}</>;
}
