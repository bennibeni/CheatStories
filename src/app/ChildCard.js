import AvatarSprite from "../R22/AvatarSprite";

export default function ChildCard({ child, onRevealFather }) {
  const isSecret = child.fatherLabel === "misterioso";
  const cardStyle = isSecret
    ? child.compatibleWithBob
      ? styles.compatibleSecretCard
      : styles.incompatibleSecretCard
    : styles.card;

  return (
    <article style={cardStyle}>
      {child.avatar ? (
        <AvatarSprite avatar={child.avatar} size={120} />
      ) : (
        <div style={styles.missingAvatarPlaceholder}>?</div>
      )}

      <strong>
        Figlio #{child.birthIndex}
        {isSecret ? " 🕵️" : ""}
      </strong>

      <p style={styles.childText}>
        Avatar #{child.avatar?.id ?? "?"}
        <br />
        {child.phenotype.capelli} · pelle {child.phenotype.pelle}
        <br />
        occhi {child.phenotype.occhi}
        {" · "}
        {child.phenotype.cultura}
        {child.phenotype.vista === "daltonismo" ? " · daltonismo" : ""}
        <br />
        {isSecret ? (
          <button
            type="button"
            onClick={() => onRevealFather(child.father)}
            style={styles.linkButton}
          >
            🕵️ Padre misterioso
          </button>
        ) : (
          "♂ Bob"
        )}
      </p>

      {isSecret && (
        <div style={styles.compatibilityBadge}>
          {child.compatibleWithBob
            ? "🟡 Compatibile con Bob"
            : "🔴 Incompatibile con Bob"}
        </div>
      )}
    </article>
  );
}

const base = {
  borderRadius: 12,
  padding: 12,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
};

const styles = {
  card: { ...base, border: "1px solid #ddd", background: "#fff" },
  compatibleSecretCard: { ...base, border: "1px solid #d4b106", background: "#fff7cc" },
  incompatibleSecretCard: { ...base, border: "1px solid #d88", background: "#ffe5e5" },
  childText: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 1.4,
  },
  compatibilityBadge: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: 700,
  },
  linkButton: {
    border: 0,
    background: "transparent",
    color: "#7a3a00",
    textDecoration: "underline",
    cursor: "pointer",
    font: "inherit",
    padding: 0,
  },
  missingAvatarPlaceholder: {
    width: 120,
    height: 120,
    background: "#eee",
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 32,
    color: "#aaa",
  },
};
