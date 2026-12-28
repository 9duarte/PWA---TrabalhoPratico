import { Scanner } from '@yudiel/react-qr-scanner';

/** Câmara a ler QR Codes. A câmara só funciona em HTTPS ou em localhost. */
export default function QrCamera({
  onRead,
  onError,
}: {
  onRead: (text: string) => void;
  onError: () => void;
}) {
  return (
    <div className="mx-auto max-w-sm overflow-hidden rounded-2xl">
      <Scanner
        formats={['qr_code']}
        onScan={(codes) => codes[0] && onRead(codes[0].rawValue)}
        onError={onError}
      />
    </div>
  );
}
