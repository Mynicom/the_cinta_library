"use client";

export function DeleteForm({
  action,
  confirm,
  label = "Delete",
  extra,
  className = "inline-flex items-center gap-2",
}: {
  action: string;
  confirm: string;
  label?: string;
  extra?: React.ReactNode;
  className?: string;
}) {
  return (
    <form
      method="POST"
      action={action}
      className={className}
      onSubmit={(e) => {
        if (!window.confirm(confirm)) e.preventDefault();
      }}
    >
      <input type="hidden" name="_method" value="DELETE" />
      {extra}
      <button type="submit" className="text-burgundy hover:underline">
        {label}
      </button>
    </form>
  );
}
