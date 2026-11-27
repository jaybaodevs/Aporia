import type { EntryArtwork } from '../content/artwork';

type EntryArtworkProps = {
  artwork: EntryArtwork;
  placement?: 'list' | 'reading';
};

function commonsFileHref(sourceTitle: string) {
  return (
    'https://commons.wikimedia.org/wiki/File:' +
    encodeURIComponent(sourceTitle.replaceAll(' ', '_'))
  );
}

export default function EntryArtwork({ artwork, placement = 'list' }: EntryArtworkProps) {
  const classes = [
    'entry-artwork',
    'entry-artwork--' + artwork.kind,
    'entry-artwork--' + placement,
  ];

  return (
    <figure className={classes.join(' ')}>
      <img
        src={artwork.src}
        alt={artwork.alt}
        width="640"
        height="800"
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
      />
      <figcaption className="entry-artwork__credit">
        {artwork.kind === 'portrait' ? (
          <>
            <span>{artwork.creator}</span>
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
