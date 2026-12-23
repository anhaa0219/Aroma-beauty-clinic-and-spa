// eBarimt receiver: an individual (default) or a company, known by its 7-digit register.
// Its name can't be looked up: the tax registry answers only inside Mongolia and the site runs abroad.
export const isCompanyRegister = (value) => typeof value === 'string' && /^\d{7}$/.test(value.trim());

export function ebarimtChoice(input) {
  if (input?.type !== 'COMPANY') return { ok: true, value: { type: 'CITIZEN' } };
  if (!isCompanyRegister(input.register)) return { ok: false, error: 'Байгууллагын регистр 7 оронтой байна' };
  return { ok: true, value: { type: 'COMPANY', register: input.register.trim() } };
}

// For the staff: why a paid order has no receipt yet
export const pendingReceiptText = (e) =>
  /EBARIMT_NOT_ENABLED/.test(e.error || '') ? 'хүлээгдэж байна: QPay и-баримтыг идэвхжүүлээгүй' : 'хараахан гараагүй';
