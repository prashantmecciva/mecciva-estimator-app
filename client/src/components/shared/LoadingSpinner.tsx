export function LoadingSpinner({ size = 24 }: { size?: number }) {
  return (
    <div
      className="border-2 border-dgray border-t-teal rounded-full animate-spin"
      style={{ width: size, height: size }}
    />
  );
}
