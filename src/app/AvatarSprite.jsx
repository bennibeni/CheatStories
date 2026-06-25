import { computeSpriteGeometry } from "./avatarAtlas";

export default function AvatarSprite({ avatar, size = 170 }) {
  return <div title={`Avatar ${avatar.id}`} style={computeSpriteGeometry(avatar, size)} />;
}
