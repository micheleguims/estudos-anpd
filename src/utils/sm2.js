/**
 * Implementação do algoritmo SM-2 (SuperMemo 2) para revisão espaçada.
 * Qualidade:
 *   1 = Errei (reinicia intervalo)
 *   3 = Difícil (avanço curto)
 *   4 = Bom (avanço padrão)
 *   5 = Fácil (avanço acelerado)
 */

export const SM2_OPTIONS = [
  { key: 'errei', label: 'Errei', quality: 1, color: 'rose', desc: 'Revisar novamente em breve' },
  { key: 'dificil', label: 'Difícil', quality: 3, color: 'amber', desc: 'Intervalo mais curto' },
  { key: 'bom', label: 'Bom', quality: 4, color: 'emerald', desc: 'Ritmo normal' },
  { key: 'facil', label: 'Fácil', quality: 5, color: 'sky', desc: 'Intervalo estendido' },
];

export function calcularProximoSM2(card, quality) {
  let { intervalo = 0, repeticoes = 0, fatorFacilidade = 2.5 } = card || {};

  if (quality < 3) {
    repeticoes = 0;
    intervalo = 1;
  } else {
    if (repeticoes === 0) {
      intervalo = quality === 5 ? 4 : quality === 3 ? 1 : 1;
    } else if (repeticoes === 1) {
      intervalo = quality === 5 ? 10 : quality === 3 ? 4 : 6;
    } else {
      const mult = quality === 3 ? 1.2 : quality === 5 ? fatorFacilidade * 1.3 : fatorFacilidade;
      intervalo = Math.max(1, Math.round(intervalo * mult));
    }
    repeticoes += 1;
  }

  fatorFacilidade = Number(
    Math.max(1.3, fatorFacilidade + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2),
  );

  const agora = new Date();
  agora.setHours(0, 0, 0, 0);
  const proxima = new Date(agora);
  proxima.setDate(proxima.getDate() + intervalo);

  return {
    intervalo,
    repeticoes,
    fatorFacilidade,
    ultimaRevisao: new Date().toISOString(),
    proximaRevisao: proxima.toISOString(),
  };
}

export function formatIntervalo(dias) {
  if (!dias || dias <= 0) return 'Hoje';
  if (dias === 1) return '1 dia';
  if (dias < 30) return `${dias} dias`;
  const meses = Math.round(dias / 30);
  return meses === 1 ? '1 mês' : `${meses} meses`;
}

export function isDueToday(card) {
  if (!card?.proximaRevisao) return true;
  const hoje = new Date();
  hoje.setHours(23, 59, 59, 999);
  return new Date(card.proximaRevisao) <= hoje;
}
