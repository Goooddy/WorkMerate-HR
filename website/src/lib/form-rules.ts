export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v.trim())
/** 10 digits, or 11 starting with 0. Spaces and dashes don't count. */
export const isNigerianPhone = (v: string) => /^(\d{10}|0\d{10})$/.test(v.replace(/[\s-]/g, ''))
