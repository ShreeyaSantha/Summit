export const inputClass = (invalid: boolean) =>
  `block min-h-11 w-full rounded-xl border bg-white px-3 text-base text-slate-900 placeholder:text-slate-500 ${
    invalid ? 'border-red-600' : 'border-slate-300'
  }`
