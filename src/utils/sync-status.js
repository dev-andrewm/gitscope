export function getSyncStatusMetadata(freshness, locale = "pt-BR", now = new Date()) {
  const timestamp = getSyncTimestamp(freshness);
  const isStale = Boolean(freshness?.is_stale);

  if (!timestamp) {
    return {
      isStale,
      labelKey: freshness?.status === "running"
        ? "running"
        : freshness?.source === "sample"
          ? "sample"
          : "unavailable",
      timestamp: null,
      fullDateTime: "",
      values: {},
    };
  }

  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return {
      isStale,
      labelKey: "unavailable",
      timestamp: null,
      fullDateTime: "",
      values: {},
    };
  }

  const isToday = isSameCalendarDay(date, now);
  const time = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
  const dateTime = new Intl.DateTimeFormat(locale, {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);

  return {
    isStale,
    labelKey: `${isStale ? "stale" : "fresh"}${isToday ? "Today" : "At"}`,
    timestamp,
    fullDateTime: new Intl.DateTimeFormat(locale, {
      dateStyle: "long",
      timeStyle: "short",
    }).format(date),
    values: isToday ? { time } : { date: dateTime },
  };
}

function getSyncTimestamp(freshness) {
  return freshness?.last_successful_sync_at
    || freshness?.last_collected_at
    || freshness?.last_attempted_sync_at
    || null;
}

function isSameCalendarDay(left, right) {
  return left.getFullYear() === right.getFullYear()
    && left.getMonth() === right.getMonth()
    && left.getDate() === right.getDate();
}
