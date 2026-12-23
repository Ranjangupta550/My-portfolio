/* The Vaayu logo: four curling arms of wind, one drawn and turned four times. Redrawn as a
   vector from the desktop app's own 98-pixel file. It always stands next to the name, as on
   the team's stand: alone, a small hooked cross can be taken for something it is not. */
export default function Mark({ className = '' }) {
  return (
    <svg viewBox="-47 -47 94 94" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="4.7" strokeLinecap="round" strokeLinejoin="round">
      {[0, 90, 180, 270].map((turn) => <path key={turn} transform={`rotate(${turn})`} d="M10.9 0V-43.800H-10.700V-26H-5.500" />)}
      <path d="M-13.250-13.250h26.500v26.500h-26.500z" fill="currentColor" stroke="none" />
    </svg>
  )
}
