import { CircleAlert, LoaderCircle } from "lucide-react";

export function Spinner({ size = 20 }: { size?: number }) {
  return <LoaderCircle size={size} className="animate-spin" aria-hidden />;
}

export function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="flex gap-2 rounded-xl bg-bad-soft p-3 text-sm text-bad-ink">
      <CircleAlert size={18} className="mt-px shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/** Hỏi lại trước thao tác không hoàn tác được. */
export function ConfirmBar(props: {
  question: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div role="alertdialog" aria-label={props.question} className="grid gap-3">
      <p className="text-center font-medium">{props.question}</p>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" autoFocus className="btn-soft" onClick={props.onCancel} disabled={props.busy}>
          {props.cancelLabel}
        </button>
        <button type="button" className="btn bg-bad text-white" onClick={props.onConfirm} disabled={props.busy}>
          {props.busy && <Spinner />}
          {props.confirmLabel}
        </button>
      </div>
    </div>
  );
}
