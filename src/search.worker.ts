import { analyze, type Setup } from './engine'
self.onmessage = ({ data }: { data: Setup }) => {
  const main = analyze(data)
  self.postMessage({ main })
  if (data.depth > 1) {
    const compare = analyze({ ...data, prune: !data.prune })
    self.postMessage({ main, other: compare.nodes })
  }
}
