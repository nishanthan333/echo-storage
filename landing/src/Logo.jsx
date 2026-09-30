// Brand mark + wordmark. Uses the bold small-size variant (public/favicon.svg) so all three layers stay
// visible at nav and footer sizes; images/logo.svg is the master for large uses.
// The mark is decorative here because the wordmark text names the brand.
export default function Logo({ href = '/', size = 24 }) {
  return (
    <a className="logo" href={href}>
      <img src="/favicon.svg" alt="" width={size} height={size} />
      Echo Spaces
    </a>
  );
}
