import { useState } from 'react';
import type { EntryArtwork } from '../content/artwork';

type EntryArtworkProps = {
  artwork: EntryArtwork;
  placement?: 'list' | 'reading' | 'profile';
};

function commonsFileHref(sourceTitle: string) {
  return (
    'https://commons.wikimedia.org/wiki/File:' +
    encodeURIComponent(sourceTitle.replaceAll(' ', '_'))
  );
}

export default function EntryArtwork({ artwork, placement = 'list' }: EntryArtworkProps) {
  const [failed, setFailed] = useState(false);
  const classes = [
    'entry-artwork',
    'entry-artwork--' + artwork.kind,
    'entry-artwork--' + placement,
  ];

  return (
    <figure className={classes.join(' ')}>
      {failed ? (
        <div className="entry-artwork__placeholder" role="img" aria-label={'Artwork unavailable: ' + artwork.alt}>
          <span>Artwork unavailable</span>
        </div>
      ) : (
        <img
          src={artwork.src}
          alt={artwork.alt}
          width="640"
          height="800"
          loading={placement === 'profile' ? 'eager' : 'lazy'}
          fetchPriority={placement === 'profile' ? 'high' : undefined}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      )}
      <figcaption className="entry-artwork__credit">
        {artwork.kind === 'portrait' ? (
          <>
            <span>{artwork.creator}</span>
            {placement === 'profile' && <span>{artwork.sourceTitle}</span>}
            <span aria-hidden="true">·</span>
            <a
              href={commonsFileHref(artwork.sourceTitle)}
              target="_blank"
              rel="noopener noreferrer"
            >
              View source
            </a>
            <span aria-hidden="true">·</span>
            <a
              className="entry-artwork__license"
              href={artwork.licenseHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              {artwork.license}
            </a>
          </>
        ) : artwork.kind === 'cover' ? (
          <span>{artwork.credit}</span>
        ) : (
          <span>{artwork.credit}</span>
        )}
      </figcaption>
    </figure>
  );
}
