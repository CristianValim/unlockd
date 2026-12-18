import { Fragment } from "react";
import { dayKey, dayLabel } from "@/lib/format";

/** Renders chat items in order with a "Today" / "Yesterday" / "Mon 14 Dec" divider wherever the day changes. */
export function DaySeparated<T>({
  items,
  at,
  keyOf,
  render,
}: {
  items: T[];
  at: (item: T) => string;
  keyOf: (item: T) => string;
  render: (item: T) => React.ReactNode;
}) {
  return items.map((item, i) => {
    const day = dayKey(at(item));
    const newDay = i === 0 || dayKey(at(items[i - 1])) !== day;
    return (
      <Fragment key={keyOf(item)}>
        {newDay && (
          <p className="chat-day">
            <time dateTime={day} suppressHydrationWarning>{dayLabel(at(item))}</time>
          </p>
        )}
        {render(item)}
      </Fragment>
    );
  });
}
