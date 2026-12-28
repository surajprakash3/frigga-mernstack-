import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="loading-page">
          <div>
            <h1>CloudOps encountered an unexpected error</h1>
            <button className="button button-primary" type="button" onClick={() => window.location.reload()}>
              Reload application
            </button>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}
