// Re-mounts on every navigation, so each page slides/fades in like a screen
// in an app instead of snapping in.
export default function Template({ children }) {
  return <div className="page-enter">{children}</div>;
}
