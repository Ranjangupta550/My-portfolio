import { lazy } from 'react'
import cover from './cover.webp'

export default {
  id: 'skynet',
  name: 'Skynet GCS',
  tag: 'Zero to beta in one year',
  line: 'One click. It flies.',
  part: 'Drone control software, made in India. I built its desktop app: UI, architecture, code.',
  cover,
  stack: 'Qt 6, QML, C++17, ArcGIS Maps SDK, MAVLink',
  logos: ['qt', 'cplusplus', 'gis'],
  note: 'Company project. The code is private.',
  Scene: lazy(() => import('./Flight.jsx')),
  steps: [
    { title: 'Plan the flight', text: 'Tap the map. That is the route.' },
    { title: 'Check the ground', text: 'Hill too close? It flies higher.' },
    { title: 'One click to fly', text: 'Map, live video and height. One screen.' },
    { title: 'Land', text: 'Checks the spot. Then lands.' },
    { title: 'Now in beta', text: 'From scratch, in one year. Live map, telemetry and video together, in around 300 MB.' },
  ],
}
