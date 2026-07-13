import { useI18n } from "../../i18n/i18n.jsx";
import { getSyncStatusMetadata } from "../../utils/sync-status.js";

export function SyncStatus({ freshness }) {
  const { locale, t } = useI18n();
  const status = getSyncStatusMetadata(freshness, locale);
  const label = t(`dashboard.topbar.sync.${status.labelKey}`, status.values);
  const title = status.timestamp
    ? t("dashboard.topbar.sync.details", { date: status.fullDateTime })
    : label;

  return (
    <span
      className={`status-pill pill pill--status ${status.isStale ? "is-stale pill--stale" : ""}`.trim()}
      title={title}
      aria-label={title}
    >
      {label}
    </span>
  );
}
