import { useState } from "react";

const terms = [
  ["Qubit", "A unit of quantum information. Physical qubits hold the code; a logical qubit holds the protected information."],
  ["qLDPC", "Quantum low-density parity-check code. Each check acts on a small number of qubits."],
  ["CSS", "Calderbank-Shor-Steane code. Separate check groups detect the X and Z parts of errors."],
  ["Pauli errors", "X is a bit flip, Z is a phase flip, and Y has both parts. I means no error."],
  ["Syndrome", "The list of check results. A 1 marks a signal; a 0 means that check is quiet."],
  ["Parity", "Whether the number of relevant error parts in a check is odd or even. Odd gives 1; even gives 0."],
  ["Decoder", "A method that uses the syndrome to choose a correction."],
  ["BP+OSD", "Belief propagation with ordered statistics decoding. It estimates likely errors and uses a search if the estimates do not give a valid correction."],
  ["Residual", "What remains after combining the original error and the correction."],
  ["Stabilizer", "An operation that preserves the encoded information. A nonempty residual can be a stabilizer and still mean success."],
  ["Logical failure", "The encoded information changed even though all checks can be quiet."],
  ["Wilson interval", "A range showing uncertainty in a failure rate from a finite number of trials. Zero observed failures does not prove zero risk."],
  ["Seed", "A number used to repeat the same random error samples with the same settings."],
];

export function LearningHelp() {
  const [query, setQuery] = useState("");
  const matches = terms.filter(([term, definition]) => `${term} ${definition}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <details className="panel learning-help">
      <summary>Help: terms and guided examples</summary>
      <label className="batch-field">
        <span>Search terms</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <p className="term-count" aria-live="polite">{matches.length} terms found</p>
      <dl className="learning-glossary">
        {matches.map(([term, definition]) => <div key={term}><dt>{term}</dt><dd>{definition}</dd></div>)}
      </dl>
      <h3>Try these guided examples</h3>
      <p>Save a setup using Choose errors by hand. In Inject, choose an example, then save the error selection. Examples use the exact decoder for this 13-qubit code.</p>
      <ol>
        <li><strong>Predict a check:</strong> Choose Single error (X on Q1). Predict Z1, which checks Q1, Q2, and Q10. Open Observe and trace Z1. One relevant error gives a signal. Continue to Decode to see exact cancellation.</li>
        <li><strong>Explain success:</strong> Choose Stabilizer success (X on Q1 and Q4). In Decode, compare the correction on Q10 with the residual. The three-qubit residual is a stabilizer and preserves the information.</li>
        <li><strong>Explain failure:</strong> Choose Logical failure (X on Q1 and Q2). In Decode, the correction is on Q3. The residual has no syndrome signals but changes the logical information. Explain why quiet checks alone do not prove success.</li>
      </ol>
      <p>Use Change errors to try another example. Undo error edit restores an earlier pattern while editing. Undo setup changes restores the last saved setup and its saved workflow before you save a replacement.</p>
    </details>
  );
}
