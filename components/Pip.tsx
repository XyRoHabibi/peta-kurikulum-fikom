export default function Pip({ n }: { n: number }) {
  return <span className="pip" aria-hidden>{Array.from({ length: n }, (_, i) => <i key={i} />)}</span>
}
