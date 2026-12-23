import { Component } from 'react'

/* If 3D can't run, the page carries on without it. */
export default class SceneGuard extends Component {
  state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  componentDidCatch(error) {
    console.error('3D scene failed', error)
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}
