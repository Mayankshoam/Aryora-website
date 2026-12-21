export default function DiamondComparisonTable({
  compact = false,
}: {
  compact?: boolean;
}) {
  const rows = [
    {
      property: "Chemical Composition",
      labGrown: "100% Pure Carbon (C)",
      mined: "100% Pure Carbon (C)",
      highlight: true,
    },
    {
      property: "Mohs Hardness Scale",
      labGrown: "10 / 10 (Hardest Known)",
      mined: "10 / 10",
      highlight: false,
    },
    {
      property: "Refractive Index & Fire",
      labGrown: "2.42 (Identical Optical Brilliance)",
      mined: "2.42",
      highlight: false,
    },
    {
      property: "Independent Certification",
      labGrown: "IGI Dossier & Laser Girdle Inscription",
      mined: "GIA / IGI",
      highlight: false,
    },
    {
      property: "Ecological & Ethical Impact",
      labGrown: "Zero Earth Mining Displacement",
      mined: "Significant Land Excavation",
      highlight: true,
    },
    {
      property: "Type IIa Purity",
      labGrown: "Over 95% (Rare Optical Purity)",
      mined: "Under 2% of Mined Stones",
      highlight: false,
    },
  ];

  return (
    <div
      className={`border border-border-subtle bg-ivory-pure ${
        compact ? "p-5 md:p-7 rounded-2xl" : "p-8 md:p-12 shadow-sm"
      }`}
    >
      <div className="max-w-2xl mx-auto text-center mb-6 space-y-1.5">
        <p className="eyebrow">Scientific Equivalence</p>
        <h2 className="font-serif text-2xl md:text-3xl text-ink">
          Lab-Grown vs. Mined Diamonds
        </h2>
        <p className="text-xs text-ink-muted">
          The Federal Trade Commission (FTC) recognizes lab-grown diamonds as real diamonds in every chemical, physical, and optical dimension.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs md:text-sm">
          <thead className="bg-ivory-muted uppercase tracking-wider text-ink-muted border-b border-border-subtle">
            <tr>
              <th className="py-3 px-4 font-medium">Property</th>
              <th className="py-3 px-4 font-medium text-ink">Ayor Lab-Grown</th>
              <th className="py-3 px-4 font-medium">Traditional Mined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {rows.map((row) => (
              <tr key={row.property}>
                <td className="py-3 px-4 font-medium text-ink">{row.property}</td>
                <td
                  className={`py-3 px-4 font-semibold ${
                    row.highlight ? "text-[#0E382B]" : "text-ink"
                  }`}
                >
                  {row.labGrown}
                </td>
                <td className="py-3 px-4 text-ink-muted">{row.mined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
