import type { Student } from '@/types';

const SECURE_CODE_PATTERN = /^SR1-[A-F0-9]{32}$/;
const QR_PAYLOAD_PREFIX = 'SCHOOLRIDE:STUDENT:';

export function isSecureStudentQrCode(value: string): boolean {
  return SECURE_CODE_PATTERN.test(value.trim().toUpperCase());
}

export function createUniqueStudentQrCode(existingCodes: Iterable<string>): string {
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('Secure QR code generation requires a secure browser context.');
  }

  const usedCodes = new Set(
    Array.from(existingCodes, (code) => code.trim().toUpperCase())
  );
  const randomBytes = new Uint8Array(16);

  for (let attempt = 0; attempt < 16; attempt += 1) {
    globalThis.crypto.getRandomValues(randomBytes);
    const code = `SR1-${Array.from(randomBytes, (byte) =>
      byte.toString(16).padStart(2, '0')
    )
      .join('')
      .toUpperCase()}`;
    if (!usedCodes.has(code)) return code;
  }

  throw new Error('Could not generate a unique student QR code. Please try again.');
}

export function ensureUniqueSecureStudentQrCodes(students: Student[]): Student[] {
  const reservedCodes = new Set(
    students
      .map((student) => student.pickupCode.trim().toUpperCase())
      .filter(isSecureStudentQrCode)
  );
  const usedCodes = new Set<string>();
  let changed = false;

  const securedStudents = students.map((student) => {
    const code = student.pickupCode.trim().toUpperCase();
    if (isSecureStudentQrCode(code) && !usedCodes.has(code)) {
      usedCodes.add(code);
      if (code === student.pickupCode) return student;
      changed = true;
      return { ...student, pickupCode: code };
    }

    changed = true;
    const pickupCode = createUniqueStudentQrCode([...reservedCodes, ...usedCodes]);
    usedCodes.add(pickupCode);
    return { ...student, pickupCode };
  });

  return changed ? securedStudents : students;
}

export function createStudentQrPayload(pickupCode: string): string {
  return `${QR_PAYLOAD_PREFIX}${pickupCode.trim().toUpperCase()}`;
}

export function readStudentQrCode(value: string): string {
  const normalizedValue = value.trim().toUpperCase();
  return normalizedValue.startsWith(QR_PAYLOAD_PREFIX)
    ? normalizedValue.slice(QR_PAYLOAD_PREFIX.length)
    : normalizedValue;
}
