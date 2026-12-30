import { useState } from 'react';
import '../styles/profile.css';

function getInitials(name) {
  const words = name.trim().split(/\s+/);
  const picked = words.length > 1 ? [words[0], words.at(-1)] : words;

  return picked.map((word) => [...word][0] ?? '').join('').toUpperCase();
}

export default function Avatar({ name, imageUrl, className = '' }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const showImage = imageUrl && imageUrl !== failedUrl;

  return (
    <span className={`avatar ${className}`} aria-hidden="true">
      {showImage ? (
        <img
          src={imageUrl}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(imageUrl)}
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
