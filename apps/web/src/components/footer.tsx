export function Footer() {
  return (
    <footer className="border-t pt-6 pb-8 text-sm text-muted-foreground">
      Since {new Date().getFullYear()} · built by{" "}
      <a
        href="https://x.com/nicotourne"
        target="_blank"
        rel="noopener noreferrer"
        className="hover:text-foreground transition-colors"
      >
        @nicotourne
      </a>
    </footer>
  );
}
