const COL_OFFSET_X = [0, -18, -36, -54];

const ROW_OFFSET_Y_BY_ATLAS = [
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [6, 10, 16, 10],
  [4, 8, 14, 8],
];

function getExtraOffsetY(avatar) {
  if (avatar.atlas === 2 && avatar.row === 3) {
    return 8;
  }

  return 0;
}

export function computeSpriteGeometry(avatar, size = 170) {
  const insetX = avatar.occhiali ? 0 : 4;
  const insetY = 4;

  const cellW = avatar.width / 4;
  const cellH = avatar.height / 4;

  const cropW = cellW - insetX * 2;
  const cropH = cellH - insetY * 2;

  const zoomX = size / cropW;
  const zoomY = size / cropH;

  const colOffsetX = COL_OFFSET_X[avatar.col] ?? 0;
  const rowOffsetY = ROW_OFFSET_Y_BY_ATLAS[avatar.atlas]?.[avatar.row] ?? 0;
  const extraOffsetY = getExtraOffsetY(avatar);

  const x = avatar.col * cellW + insetX + colOffsetX + avatar.offsetX;
  const y = avatar.row * cellH + insetY + rowOffsetY + extraOffsetY + avatar.offsetY;

  return {
    width: size,
    height: size,
    border: "2px solid #d6d6d6",
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#f4f4f4",
    backgroundImage: `url(${avatar.image})`,
    backgroundRepeat: "no-repeat",
    backgroundSize: `${avatar.width * zoomX}px ${avatar.height * zoomY}px`,
    backgroundPosition: `${-x * zoomX}px ${-y * zoomY}px`,
  };
}
