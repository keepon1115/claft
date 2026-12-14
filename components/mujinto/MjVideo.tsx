type Props = {
  src: string;
  poster: string;
  /** 動画の内容（読み上げ用）。aria-label に入る */
  label: string;
  caption?: string;
  width: number;
  height: number;
};

/**
 * 当日の雰囲気を伝える短い動画。MjFigure と同じ角丸・幅に合わせる。
 * 自動再生はせず、押したら音あり再生（子どもの声も記録の一部）。
 * 縦長動画はそのままだと画面を占領するので、高さを最大 70vh に抑える。
 */
export function MjVideo({ src, poster, label, caption, width, height }: Props) {
  const portrait = height > width;
  return (
    <figure style={{ margin: 0 }}>
      <video
        src={src}
        poster={poster}
        controls
        playsInline
        preload="none"
        aria-label={label}
        width={width}
        height={height}
        style={{
          display: 'block',
          width: portrait ? 'auto' : '100%',
          maxWidth: '100%',
          height: 'auto',
          maxHeight: portrait ? '70vh' : undefined,
          margin: '0 auto',
          borderRadius: '12px',
          background: '#000',
        }}
      />
      {caption && (
        <figcaption
          style={{
            marginTop: '8px',
            fontSize: '12px',
            color: 'var(--ink-500)',
            textAlign: 'center',
            fontStyle: 'italic',
          }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
