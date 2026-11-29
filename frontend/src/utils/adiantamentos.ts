/** Converte entrada monetária decimal em centavos sem multiplicar float. */
export function valorEmCentavos(valor: string): number | null {
  const texto = valor.trim()
  if (!/^\d{1,8}([,.]\d{1,2})?$/.test(texto)) return null
  const [inteiro, fracao = ''] = texto.replace(',', '.').split('.')
  const centavos = Number(inteiro) * 100 + Number(fracao.padEnd(2, '0'))
  return centavos > 0 && centavos <= 2147483647 ? centavos : null
}
