import { lazy } from 'react'
import cover from './cover.webp'

export default {
  id: 'skynet',
  name: 'Skynet GCS',
  tag: 'In beta. Already flying.',
  line: 'One click. It flies.',
  part: 'Drone control software, made in India. I lead its HMI, the pilot’s screen.',
  cover,
  stack: 'Qt 6, QML, C++17, MAVLink',
  logos: ['qt', 'cplusplus'],
  Scene: lazy(() => import('./Flight.jsx')),
  steps: [
    { title: 'Plan the flight', text: 'Tap the map. That is the route.' },
    { title: 'Check the ground', text: 'Hill too close? It flies higher.' },
    { title: 'One click to fly', text: 'Map, live video and height. One screen.' },
    { title: 'Land', text: 'Checks the spot. Then lands.' },
    { title: 'In use', text: 'At DronesTechLab, by RCHobbyTech. Real flights, in the field.' },
  ],
}
