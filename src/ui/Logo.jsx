const files = import.meta.glob('../assets/logos/*.svg', { eager: true, query: '?url', import: 'default' })

/* A tool's logo in the site's own colour. The file is used as a stencil, so blue and
   yellow brand colours cannot break the theme. */
export default function Logo({ name, className = '' }) {
  const mask = `url("${files[`../assets/logos/${name}.svg`]}") center / contain no-repeat`
  return <span aria-hidden="true" className={`inline-block shrink-0 bg-current ${className}`} style={{ mask, WebkitMask: mask }} />
}
