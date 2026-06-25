import AvatarSprite from "../R22/AvatarSprite";

export default function ParentCard({ title, individual, female = false, heart = "❤️" }) {
  const { avatar, genotype } = individual;

  return (
    <article style={styles.card}>
      <div style={styles.parentContent}>
        <div style={styles.avatarColumn}>
          <div style={styles.avatarWrapper}>
            <AvatarSprite avatar={avatar} size={220} />
            <span style={styles.heartBadge}>{heart}</span>
          </div>

          <h2 style={styles.parentTitle}>
            <span>{title}</span>
            <span style={female ? styles.femaleSymbol : styles.maleSymbol}>
              {female ? "♀" : "♂"}
            </span>
          </h2>

          <p>
            Avatar #{avatar.id}
            {" · "}
            {avatar.capelli}, pelle {avatar.pelle}, occhi {avatar.occhi},{" "}
            {avatar.cacciatore
              ? female
                ? "cacciatrice"
                : "cacciatore"
              : female
                ? "allevatrice"
                : "allevatore"}
            {avatar.occhiali ? (female ? ", daltonica" : ", daltonico") : ""}
          </p>
        </div>

        <div style={styles.genotypeSideBox}>
          <strong>Genotipo nascosto</strong>
          <div>Capelli: {genotype.capelli}</div>
          <div>Pelle: {genotype.pelle}</div>
          <div>Occhi: {genotype.occhi}</div>
          <div>Cultura: {genotype.cultura}</div>
          <div>Vista: {genotype.vista}</div>
        </div>
      </div>
    </article>
  );
}

const styles = {
  card: {
    width: 520,
    padding: 20,
    border: "1px solid #ddd",
    borderRadius: 18,
    textAlign: "center",
    background: "#fff",
  },
  parentContent: {
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    gap: 20,
  },
  avatarColumn: {
    width: 240,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  genotypeSideBox: {
    minWidth: 170,
    padding: 12,
    borderRadius: 12,
    background: "#f7f7f7",
    fontFamily: "monospace",
    fontSize: 14,
    lineHeight: 1.7,
    textAlign: "left",
  },
  parentTitle: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  maleSymbol: {
    color: "#2060c0",
    fontWeight: 800,
    fontSize: 28,
  },
  femaleSymbol: {
    color: "#c04080",
    fontWeight: 800,
    fontSize: 28,
  },
  avatarWrapper: {
    position: "relative",
    display: "inline-block",
  },
  heartBadge: {
    position: "absolute",
    bottom: 4,
    right: 4,
    fontSize: 28,
    lineHeight: 1,
    filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.3))",
  },
};
