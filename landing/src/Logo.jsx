// Brand mark + wordmark. public/favicon.svg is the same solid-shape mark as images/logo.svg (no thin strokes),
// so it stays crisp from 16px up. The mark is decorative here because the wordmark text names the brand.
export default function Logo({ href = '/', size = 24 }) {
  return (
    <a className="logo" href={href}>
      <img src="/favicon.svg" alt="" width={size} height={size} />
      Echo Spaces
    </a>
  );
}
