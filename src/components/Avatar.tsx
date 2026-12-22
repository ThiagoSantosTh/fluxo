import { getUser } from '../data';

const initials = (name: string) =>
  name
    .split(' ')
    .map(t => t[0])
    .slice(0, 2)
    .join('');
export function Avatar({
  id,
  size = 28,
  ring,
  presence,
}: {
  id: string;
  size?: number;
  ring?: boolean;
  presence?: boolean;
}) {
  const user = getUser(id);
  return (
    <span
      className={`av ${ring ? 'ring' : ''}`}
      title={user.name}
      style={{ width: size, height: size, background: user.color, fontSize: size * 0.38 }}
    >
      {initials(user.name)}
      {presence && <i className={`dot ${user.online ? 'on' : ''}`} />}
    </span>
  );
}

export function AvatarStack({
  ids,
  max = 3,
  size = 26,
}: {
  ids: string[];
  max?: number;
  size?: number;
}) {
  const extra = ids.length - max;
  return (
    <span className="avs">
      {ids.slice(0, max).map(l => (
        <Avatar key={l} id={l} size={size} ring />
      ))}
      {extra > 0 && (
        <span className="av more ring" style={{ width: size, height: size, fontSize: size * 0.36 }}>
          +{extra}
        </span>
      )}
    </span>
  );
}
