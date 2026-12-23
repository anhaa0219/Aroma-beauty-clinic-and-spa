// Server-only
import { isValidCompanyRegister, lookupCompany } from '@/lib/qpay';

// eBarimt receiver: an individual (default) or a company, whose name comes from the tax registry
export async function ebarimtChoice(input) {
  if (input?.type !== 'COMPANY') return { ok: true, value: { type: 'CITIZEN' } };
  const register = typeof input.register === 'string' ? input.register.trim() : '';
  if (!isValidCompanyRegister(register)) return { ok: false, error: 'Байгууллагын регистр 7 оронтой байна' };
  const company = await lookupCompany(register).catch(() => undefined);
  // Registry unreachable: keep the name the customer typed, if any. It is only a label, the receipt goes by the register.
  if (company === undefined) {
    const typed = typeof input.companyName === 'string' ? input.companyName.trim().slice(0, 120) : '';
    return { ok: true, value: { type: 'COMPANY', register, ...(typed && { companyName: typed }) } };
  }
  if (!company) return { ok: false, error: 'Ийм регистртэй байгууллага олдсонгүй' };
  return { ok: true, value: { type: 'COMPANY', register, companyName: company.name } };
}
