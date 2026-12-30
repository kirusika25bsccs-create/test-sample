import { QRCodeSVG } from 'qrcode.react';
import { createStudentQrPayload } from '@/utils/studentQr';

interface StudentQrPassProps {
  studentName: string;
  pickupCode: string;
  size?: number;
}

export function StudentQrPass({ studentName, pickupCode, size = 136 }: StudentQrPassProps) {
  return (
    <div className="inline-flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3">
      <QRCodeSVG
        value={createStudentQrPayload(pickupCode)}
        size={size}
        level="M"
        marginSize={2}
        title={`Boarding QR code for ${studentName}`}
      />
      <span className="font-mono text-[10px] font-semibold tracking-wide text-slate-600">
        {pickupCode}
      </span>
    </div>
  );
}
