export function ConcentricCirclesBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[200, 350, 500, 650, 800].map((size, i) => (
        <div
          key={i}
          className="absolute rounded-full border border-teal/10"
          style={{
            width: size,
            height: size,
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: 0.15 - i * 0.02,
          }}
        />
      ))}
    </div>
  );
}
