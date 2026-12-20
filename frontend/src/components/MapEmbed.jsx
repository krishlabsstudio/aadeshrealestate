export default function MapEmbed({ lat, lng, query, src, className = "h-72" }) {
  const url = src || (lat && lng ? `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed` : `https://maps.google.com/maps?q=${encodeURIComponent(query || "Alangulam, Tirunelveli")}&z=13&output=embed`);
  return <iframe title="map" src={url} loading="lazy" className={`w-full rounded-xl border-0 ${className}`} referrerPolicy="no-referrer-when-downgrade" />;
}
