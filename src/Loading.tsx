import { Component, Suspense, type ReactNode } from 'react'

type LoadingProps = {
  layout: 'reader' | 'page' | 'panel' | 'figure' | 'signal' | 'review' | 'hint'
  label: string
}

export function Skeleton({ layout, label }: LoadingProps) {
  const page = layout === 'reader' || layout === 'page'
  return (
    <div className={`skeleton skeleton-${layout}`} role="status">
      <span className="srOnly">{label}</span>
      {page && (
        <div className="skeletonCopy" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
      {layout === 'signal' ? (
        <div className="signal" aria-hidden="true">
          <div className="signalStage" />
        </div>
      ) : layout === 'review' ? (
        <div className="skeletonChoices" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      ) : (
        <div className="skeletonDiagram" aria-hidden="true" />
      )}
    </div>
  )
}

// A failed dynamic import stays cached by React.lazy. Keep navigation usable
// and offer a fresh load of the current URL, including its chapter hash.
export class LoadPanel extends Component<LoadingProps & { children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    const { layout, label, children } = this.props
    if (this.state.failed)
      return (
        <div role="alert" className="loadError">
          <strong>This section couldn’t open.</strong>
          <button className="link" onClick={() => location.reload()}>
            Reload page
          </button>
        </div>
      )
    return <Suspense fallback={<Skeleton layout={layout} label={label} />}>{children}</Suspense>
  }
}
