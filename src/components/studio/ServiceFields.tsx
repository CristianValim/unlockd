export type ServiceDefaults = {
  title?: string;
  description?: string | null;
  price_cents?: number;
  delivery?: string | null;
};

export function ServiceFields({ defaults = {} }: { defaults?: ServiceDefaults }) {
  return (
    <>
      <label>
        Title
        <input name="title" defaultValue={defaults.title} maxLength={120} placeholder="Custom photo set" required />
      </label>
      <label>
        Description
        <textarea
          name="description"
          defaultValue={defaults.description ?? ""}
          maxLength={5000}
          placeholder="What the buyer gets, and what they should tell you when they order."
        />
      </label>
      <div className="field-row">
        <label>
          Price (EUR)
          <input
            name="price"
            inputMode="decimal"
            defaultValue={defaults.price_cents ? (defaults.price_cents / 100).toFixed(2) : ""}
            placeholder="45.00"
            required
          />
        </label>
        <label>
          Delivery
          <input name="delivery" defaultValue={defaults.delivery ?? ""} maxLength={80} placeholder="Delivered in 5 days" />
        </label>
      </div>
    </>
  );
}
