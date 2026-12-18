import React, { useEffect, useState } from 'react';

interface ThemeAdaptiveMediaProps {
  /** Primary / Dark Mode image source */
  darkImage?: string;
  /** Optional dedicated Light Mode image — automatically crossfades when provided */
  lightImage?: string;
  /** Backwards-compatible fallback image source (used as dark/default image) */
  fallbackImage?: string;
  alt: string;
  /** Visual framing preset matching where the photo appears */
  variant?: 'spotlight' | 'card' | 'detail';
  /** Enables subtle scale-up on parent .group hover */
  hoverZoom?: boolean;
  /** Optional bottom gradient scrim for card covers */
  withBottomScrim?: boolean;
  className?: string;
  onClick?: () => void;
  fallbackContent: React.ReactNode;
}

export const ThemeAdaptiveMedia: React.FC<ThemeAdaptiveMediaProps> = ({
  darkImage,
  lightImage,
  fallbackImage,
  alt,
  variant = 'spotlight',
  hoverZoom = false,
  withBottomScrim = false,
  className = '',
  onClick,
  fallbackContent,
}) => {
  const resolvedDarkSrc = darkImage || fallbackImage;
  const resolvedLightSrc = lightImage;

  const [darkFailed, setDarkFailed] = useState(false);
  const [lightFailed, setLightFailed] = useState(false);

  useEffect(() => {
    setDarkFailed(false);
    setLightFailed(false);
  }, [resolvedDarkSrc, resolvedLightSrc]);

  const hasDark = Boolean(resolvedDarkSrc) && !darkFailed;
  const hasLight = Boolean(resolvedLightSrc) && !lightFailed;
  const hasAnyImage = hasDark || hasLight;
  const isDualMode = hasDark && hasLight;

  if (!hasAnyImage) {
    return (
      <div className={className} onClick={onClick}>
        {fallbackContent}
      </div>
    );
  }

  const zoomClass = hoverZoom
    ? 'transition-transform duration-700 ease-out group-hover:scale-105'
    : '';

  return (
    <div
      className={`theme-media-frame theme-media-frame--${variant} ${
        isDualMode ? 'theme-media-dual' : ''
      } ${className}`}
      onClick={onClick}
    >
      <div className={`theme-media-stage ${zoomClass}`}>
        {hasDark && (
          <img
            src={resolvedDarkSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setDarkFailed(true)}
            className={`theme-media-img ${
              isDualMode
                ? 'theme-media-img--dark-layer'
                : 'theme-media-img--adaptive'
            }`}
          />
        )}

        {hasLight && (
          <img
            src={resolvedLightSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setLightFailed(true)}
            className={`theme-media-img ${
              isDualMode
                ? 'theme-media-img--light-layer'
                : 'theme-media-img--light-only'
            }`}
          />
        )}
      </div>

      {/* Subtle warm golden sunlight wash in Light Mode */}
      <div className="theme-media-sunlight-overlay" aria-hidden="true" />

      {/* Subtle cosmic indigo rim sheen in Dark Mode */}
      <div className="theme-media-cosmic-overlay" aria-hidden="true" />

      {/* Adaptive bottom edge blend for catalog card covers */}
      {withBottomScrim && (
        <div className="theme-media-scrim" aria-hidden="true" />
      )}
    </div>
  );
};
