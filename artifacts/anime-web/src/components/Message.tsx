import type { ReactNode } from 'react';

const BUTTON =
  'inline-flex min-h-11 items-center rounded-full bg-primary px-6 font-bold text-primary-foreground hover:bg-primary/90';

export function Message({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-16 text-center">
      <h2 className="text-2xl font-bold">{title}</h2>
      {text && <p className="text-muted-foreground">{text}</p>}
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Message title="تعذر تحميل البيانات" text="تأكد من اتصالك، أو انتظر دقيقة ثم حاول مجدداً.">
      <button type="button" onClick={onRetry} className={BUTTON}>
        إعادة المحاولة
      </button>
    </Message>
  );
}

export { BUTTON };
