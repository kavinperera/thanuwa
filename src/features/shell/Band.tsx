import type { ComponentChildren } from 'preact';

/** The plain page header: title and a short lead. */
export function Band({ title, lead, art }: { title: string; lead: ComponentChildren; art?: ComponentChildren }) {
  return (
    <div class="band">
      <div class="wrap">
        <div>
          <h2>{title}</h2>
          {lead}
        </div>
        {art}
      </div>
    </div>
  );
}
