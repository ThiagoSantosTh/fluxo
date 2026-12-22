import { Avatar } from '../../components/Avatar';
import { getUser } from '../../data';
import { timeAgo } from '../../lib/dates';
import { useApp } from '../../store';

export function Notifications() {
  const { s, setOpenTask } = useApp();
  return (
    <div className="card inbox">
      <ul className="acts big">
        {s.activity.map(a => (
          <li key={a.id}>
            <Avatar id={a.who} size={34} />
            <span>
              <b>{getUser(a.who).name}</b> {a.text}
              <small>{timeAgo(a.at)}</small>
            </span>
            {a.taskId && (
              <button className="btn ghost sm" onClick={() => setOpenTask(a.taskId!)}>
                Abrir
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
