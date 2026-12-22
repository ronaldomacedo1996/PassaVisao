export const opportunityKinds: Record<string, string> = {
  curso: "Curso",
  capacitacao: "Capacitação",
  emprego: "Vaga",
  evento: "Evento",
  acao_comunitaria: "Ação comunitária",
  programa_social: "Programa social",
  servico_publico: "Serviço público",
  empreendedorismo: "Empreendedorismo",
  edital: "Edital",
  outro: "Oportunidade",
  __unknown__: "Oportunidade",
};

/** Only an https link is opened from the app. */
export function safeLink(url: string | null): string | null {
  return url && /^https:\/\//i.test(url) ? url : null;
}