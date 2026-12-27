import Icon, { type IconName } from "./Icon";

/** Section title with an icon, optional subtitle and something on the right. */
export default function SectionHead({ icon, title, sub, aside }: { icon: IconName; title: string; sub?: string; aside?: React.ReactNode }) {
  return (
    <div className="panel-head">
      <div className="flex min-w-0 items-start gap-3">
        <span className="icon-chip"><Icon name={icon} size={17} /></span>
        <div className="min-w-0">
          <h2 className="panel-title text-base">{title}</h2>
          {sub && <p className="panel-sub max-w-xl">{sub}</p>}
        </div>
      </div>
      {aside}
    </div>
  );
}
