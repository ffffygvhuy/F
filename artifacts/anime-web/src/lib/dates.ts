export function formatDate(seconds: number, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('ar-u-nu-latn-ca-gregory', options).format(seconds * 1000);
}

export const formatTime = (seconds: number) =>
  formatDate(seconds, { hour: 'numeric', minute: '2-digit' });
