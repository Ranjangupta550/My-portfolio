const files = import.meta.glob('../assets/logos/*.svg', { eager: true, query: '?url', import: 'default' })

/* A tool's logo in its own colours, straight on the page. Brand colours too dark for a
   black page are a shade lighter in the file itself. */
export default function Logo({ name, className = '' }) {
  return <img data-logo src={files[`../assets/logos/${name}.svg`]} alt="" width={32} height={32} loading="lazy" decoding="async" draggable="false" className={`inline-block shrink-0 object-contain ${className}`} />
}
