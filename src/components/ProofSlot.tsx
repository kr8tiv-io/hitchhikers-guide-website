export function ProofSlot() {
  return (
    <section id="showcase" className="proof-slot" tabIndex={-1}>
      <h2>Approved design and built page</h2>
      <p>
        This slot is reserved for a real matched pair from the builder: the approved Mostly Towels design next to the
        page it became. No matched pair is in this repository yet, so the comparison is not shown.
      </p>
      <div className="proof-frames" role="group" aria-label="Proof slot, pair not yet available">
        <figure>
          <figcaption>Approved design</figcaption>
          <div className="proof-empty">Pair not available</div>
        </figure>
        <figure>
          <figcaption>Built page</figcaption>
          <div className="proof-empty">Pair not available</div>
        </figure>
      </div>
    </section>
  )
}
