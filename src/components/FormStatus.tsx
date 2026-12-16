export function FormStatus({ state }: { state: { error?: string; message?: string } }) {
  if (state.error) return <p role="alert" className="error">{state.error}</p>;
  if (state.message) return <p role="status" className="notice">{state.message}</p>;
  return null;
}
