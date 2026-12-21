import { toasts } from './feedback';

export function Toasts() {
  return (
    <div id="toast" role="status" aria-live="polite">
      {toasts.value.map((x) => (
        <div key={x.id}>{x.text}</div>
      ))}
    </div>
  );
}
