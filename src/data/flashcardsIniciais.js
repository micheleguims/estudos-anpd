/**
 * Flashcards iniciais de estudo baseados exclusivamente no Item 17 do Edital ANPD Cargo 1.
 * ATENÇÃO: estes cards são resumos de revisão espaçada (origem: 'estudo_edital'),
 * NÃO são questões de prova do Cebraspe.
 */
export const FLASHCARDS_INICIAIS = [
  // PROTEÇÃO DE DADOS, ECA DIGITAL E MARCO CIVIL (destaque para novidades 2024–2026)
  {
    id: 'fc-pd-01',
    disciplinaId: 'protecao-dados',
    origem: 'estudo_edital',
    frente: 'LGPD (Lei 13.709/2018): Qual a diferença entre dado anonimizado e dado pseudonimizado?',
    verso:
      'Anonimizado perde a possibilidade de associação ao titular (considerados meios técnicos razoáveis e disponíveis no tratamento) — não é dado pessoal, salvo se revertido. Pseudonimizado (art. 13, § 4º) ainda permite associação mediante informação adicional mantida separadamente pelo controlador em ambiente seguro — continua sendo dado pessoal.',
  },
  {
    id: 'fc-pd-02',
    disciplinaId: 'protecao-dados',
    origem: 'estudo_edital',
    frente: 'LGPD: Quais são as hipóteses de NÃO aplicação da lei (art. 4º)?',
    verso:
      'Tratamento realizado: (I) por pessoa natural para fins exclusivamente particulares e não econômicos; (II) para fins exclusivamente jornalísticos, artísticos ou acadêmicos (com ressalvas do art. 4º, § 1º); (III) exclusivamente para segurança pública, defesa nacional, segurança do Estado ou investigação/repressão de infrações penais; (IV) dados provenientes de fora do território nacional sem comunicação/uso compartilhado com agentes brasileiros.',
  },
  {
    id: 'fc-pd-03',
    disciplinaId: 'protecao-dados',
    origem: 'estudo_edital',
    frente: 'Resolução CD/ANPD nº 18/2024: Quem pode ser Encarregado (DPO) e qual a regra sobre conflito de interesses?',
    verso:
      'Pode ser pessoa natural (integrante do quadro ou externa) ou pessoa jurídica. Pode acumular funções e atuar para mais de um agente de tratamento, desde que não haja conflito de interesses — entendido como a acumulação de atribuições que impeça a imparcialidade (ex.: decisão direta sobre finalidade e meios de tratamento, salvo agentes de pequeno porte ou situações mitigadas).',
  },
  {
    id: 'fc-pd-04',
    disciplinaId: 'protecao-dados',
    origem: 'estudo_edital',
    frente: 'Resolução CD/ANPD nº 18/2024: Quais são os principais deveres do agente de tratamento em relação ao encarregado?',
    verso:
      'Divulgar identidade e informações de contato de forma clara e objetiva (preferencialmente no sítio eletrônico); prover meios humanos, técnicos e administrativos necessários; garantir autonomia técnica sem interferência indevida; assegurar acesso direto à alta administração; e solicitar auxílio do encarregado na análise de riscos e comunicações à ANPD.',
  },
  {
    id: 'fc-pd-05',
    disciplinaId: 'protecao-dados',
    origem: 'estudo_edital',
    frente: 'Lei nº 15.211/2025 (ECA Digital): Qual o âmbito de aplicação da lei?',
    verso:
      'Aplica-se a todo produto ou serviço de tecnologia da informação direcionado a crianças e adolescentes ou de acesso provável por eles (inclusive com base na concepção, funcionalidade, apelo ou uso habitual), impondo deveres de prevenção, configurações padrão mais protetivas, aferição de idade, supervisão parental e gestão de riscos.',
  },
  {
    id: 'fc-pd-06',
    disciplinaId: 'protecao-dados',
    origem: 'estudo_edital',
    frente: 'ECA Digital (Lei 15.211/2025) e Decreto 12.880/2026: Quais são os deveres preventivos centrais dos provedores?',
    verso:
      'Configurações padrão mais protetivas (privacy/safety by design), gestão contínua de riscos sistêmicos, prevenção ao uso compulsivo (design aditivo), restrição ao perfilamento para publicidade direcionada a menores, aferição de idade proporcional ao risco, ferramentas de supervisão parental e canais eficazes de notificação e remoção de violações graves.',
  },
  {
    id: 'fc-pd-07',
    disciplinaId: 'protecao-dados',
    origem: 'estudo_edital',
    frente: 'Resolução CD/ANPD nº 36/2026: O que essa resolução institui e qual o contexto legal?',
    verso:
      'Aprova o novo Regimento Interno da ANPD (com vigência a partir de 02/01/2027), reestruturando a autoridade no modelo de agência reguladora com superintendências, incorporando competências sobre LGPD, ECA Digital (Lei 15.211/2025) e obrigações de plataformas digitais do Marco Civil, e qualificando-a como ICT (com Núcleo de Inovação Tecnológica).',
  },
  {
    id: 'fc-pd-08',
    disciplinaId: 'protecao-dados',
    origem: 'estudo_edital',
    frente: 'Marco Civil da Internet (Lei 12.965/2014) e Decretos 12.975/2026 e 12.976/2026: Quais os pilares cobrados no edital?',
    verso:
      'Competências da ANPD na implementação do MCI, proteção de mulheres no ambiente digital, regulação de plataformas digitais, regime de responsabilidade dos provedores de aplicação por conteúdo de terceiros (incluindo interpretação do STF), transparência, prestação de contas, canais de denúncia e gestão de riscos sistêmicos.',
  },
  {
    id: 'fc-pd-09',
    disciplinaId: 'protecao-dados',
    origem: 'estudo_edital',
    frente: 'LGPD (art. 52): Qual o limite máximo da multa simples e da multa diária aplicáveis pela ANPD?',
    verso:
      'Multa simples de até 2% do faturamento da pessoa jurídica de direito privado, grupo ou conglomerado no Brasil no seu último exercício (excluídos os tributos), limitada no total a R$ 50.000.000,00 por infração. Multa diária também sujeita ao teto global de R$ 50 milhões. (Órgãos públicos não sofrem multa pecuniária.)',
  },
  {
    id: 'fc-pd-10',
    disciplinaId: 'protecao-dados',
    origem: 'estudo_edital',
    frente: 'LGPD (art. 23): Quais são as condições cumulativas para tratamento de dados pelo Poder Público?',
    verso:
      'Finalidade pública, persecução do interesse público, execução de competências legais ou cumprimento de atribuições legais do serviço público — com obrigação de informar as hipóteses de exercício das competências em veículos de fácil acesso (preferencialmente sítios eletrônicos) e indicar encarregado.',
  },

  // LÍNGUA PORTUGUESA
  {
    id: 'fc-pt-01',
    disciplinaId: 'portugues',
    origem: 'estudo_edital',
    frente: 'Manual de Redação da Presidência da República: Quais são os atributos da redação oficial?',
    verso:
      'Clareza e precisão, objetividade, concisão, coesão e coerência, impessoalidade, formalidade e padronização, e uso da norma padrão da língua portuguesa.',
  },
  {
    id: 'fc-pt-02',
    disciplinaId: 'portugues',
    origem: 'estudo_edital',
    frente: 'Cebraspe — Crase: Quando é PROIBIDA a crase?',
    verso:
      'Antes de palavras masculinas, verbos no infinitivo, pronomes pessoais/demonstrativos/indefinidos em geral, expressões com palavras repetidas (dia a dia, face a face), antes de "a" no singular seguido de palavra no plural ("a pessoas"), e em nomes de cidades que não admitem artigo feminino (volto de -> sem crase).',
  },
  {
    id: 'fc-pt-03',
    disciplinaId: 'portugues',
    origem: 'estudo_edital',
    frente: 'Cebraspe — Orações adjetivas: Qual a diferença de sentido ao inserir/retirar vírgulas?',
    verso:
      'Sem vírgula = oração subordinada adjetiva RESTRITIVA (restringe o conjunto do antecedente). Com vírgula(s) = EXPLICATIVA (atribui característica a todo o conjunto). Trocar uma pela outra mantém a correção gramatical, mas ALTERA o sentido do texto!',
  },
  {
    id: 'fc-pt-04',
    disciplinaId: 'portugues',
    origem: 'estudo_edital',
    frente: 'Próclise obrigatória: Cite os principais fatores de atração do pronome oblíquo átono.',
    verso:
      'Palavras negativas (não, nunca, nada), advérbios sem vírgula (sempre, já, talvez), pronomes relativos (que, cujo, onde), conjunções subordinativas (embora, quando, porque), pronomes indefinidos/demonstrativos/interrogativos e orações exclamativas/optativas.',
  },

  // ÉTICA PÚBLICA
  {
    id: 'fc-et-01',
    disciplinaId: 'etica',
    origem: 'estudo_edital',
    frente: 'Decreto 1.171/1994: Qual é a ÚNICA penalidade que a Comissão de Ética pode aplicar?',
    verso:
      'CENSURA (com fundamentação em parecer assinado por todos os integrantes e ciência ao faltoso). A Comissão de Ética não aplica advertência, suspensão ou demissão.',
  },
  {
    id: 'fc-et-02',
    disciplinaId: 'etica',
    origem: 'estudo_edital',
    frente: 'Lei 12.813/2013 (art. 3º): Qual a diferença entre conflito de interesses e informação privilegiada?',
    verso:
      'Conflito de interesses: situação gerada pelo confronto entre interesses públicos e privados que possa comprometer o interesse coletivo ou influenciar de maneira imprópria o desempenho da função pública. Informação privilegiada: a que diz respeito a assuntos sigilosos ou relevante ao processo de decisão do Poder Executivo e que não seja de amplo conhecimento público.',
  },
  {
    id: 'fc-et-03',
    disciplinaId: 'etica',
    origem: 'estudo_edital',
    frente: 'Lei 9.784/1999 (arts. 18 e 20): Diferença entre IMPEDIMENTO e SUSPEIÇÃO no processo administrativo federal?',
    verso:
      'Impedimento (art. 18 — objetivo, dever de comunicar): interesse direto/indireto na matéria; participação como perito/testemunha/representante (ou cônjuge/companheiro/parente até 3º grau); litígio judicial/administrativo com interessado. Suspeição (art. 20 — subjetivo, pode ser arguida): amizade íntima ou inimizade notória com interessado ou parente até 3º grau.',
  },

  // NOÇÕES DE REGULAÇÃO / REGULAÇÃO
  {
    id: 'fc-rg-01',
    disciplinaId: 'nocoes-regulacao',
    origem: 'estudo_edital',
    frente: 'Lei 13.848/2019: Qual é o prazo mínimo da consulta pública em agências reguladoras?',
    verso:
      '45 dias (art. 9º, § 2º), ressalvado caso excepcional de urgência e relevância, devidamente motivado. E a agência tem até 30 dias úteis após o término para disponibilizar as contribuições e justificativas.',
  },
  {
    id: 'fc-rg-02',
    disciplinaId: 'nocoes-regulacao',
    origem: 'estudo_edital',
    frente: 'LINDB (art. 20): O que proíbe ao decidir nas esferas administrativa, controladora e judicial?',
    verso:
      'Não se decidirá com base em valores jurídicos abstratos sem que sejam consideradas as consequências práticas da decisão. A motivação deve demonstrar a necessidade e a adequação da medida imposta (inclusive diante das possíveis alternativas).',
  },
  {
    id: 'fc-rg-03',
    disciplinaId: 'nocoes-regulacao',
    origem: 'estudo_edital',
    frente: 'LINDB (art. 28): Quando o agente público responde pessoalmente por suas decisões ou opiniões técnicas?',
    verso:
      'Somente em caso de DOLO ou ERRO GROSSEIRO.',
  },
  {
    id: 'fc-rg-04',
    disciplinaId: 'regulacao',
    origem: 'estudo_edital',
    frente: 'Decreto 10.411/2020: Diferença entre AIR (Análise de Impacto Regulatório) e ARR (Avaliação de Resultado Regulatório)?',
    verso:
      'AIR é ex ante (prévia à edição/alteração de atos normativos de interesse geral), avaliando problema, alternativas e impactos. ARR é ex post (posterior à implementação), verificando efeitos reais, alcance dos objetivos, impactos inesperados e necessidade de manter, alterar ou revogar o ato.',
  },
  {
    id: 'fc-rg-05',
    disciplinaId: 'regulacao',
    origem: 'estudo_edital',
    frente: 'Regulação Responsiva (Ayres e Braithwaite): Como funciona a pirâmide regulatória?',
    verso:
      'Na base: medidas persuasivas e educativas (orientação, diálogo, prevenção). Conforme o regulado não coopera ou reincide, escala-se gradualmente para sanções mais severas (advertências, multas, suspensão, cassação/intervenção), equilibrando proporcionalidade, credibilidade e incentivo à conformidade voluntária.',
  },
  {
    id: 'fc-rg-06',
    disciplinaId: 'regulacao',
    origem: 'estudo_edital',
    frente: 'O que é Sandbox Regulatório (ambiente regulatório experimental)?',
    verso:
      'Instrumento que permite a entidades reguladas testar produtos, serviços ou modelos de negócio inovadores por prazo determinado, em ambiente controlado e com dispensa/flexibilização temporária de determinadas normas, sob supervisão do regulador e com salvaguardas para usuários/titulares.',
  },
  {
    id: 'fc-rg-07',
    disciplinaId: 'regulacao',
    origem: 'estudo_edital',
    frente: 'Teoria da Captura Regulatória (Stigler): Qual a tese central?',
    verso:
      'Argumenta que, ao longo do tempo, a agência reguladora pode passar a atuar em favor dos interesses concentrados e bem organizados dos próprios setores regulados, em detrimento do interesse público difuso (falha de governo).',
  },

  // DIREITO ADMINISTRATIVO
  {
    id: 'fc-da-01',
    disciplinaId: 'direito-adm',
    origem: 'estudo_edital',
    frente: 'Extinção do ato administrativo: Diferença entre Anulação, Revogação, Cassação e Convalidação?',
    verso:
      'Anulação: ilegalidade (efeito ex tunc, autotutela ou Judiciário). Revogação: conveniência/oportunidade em ato válido discricionário (ex nunc, só Administração). Cassação: beneficiário descumpriu requisitos para manter o ato. Convalidação: corrige vício sanável (competência não exclusiva ou forma não essencial) com efeito ex tunc.',
  },
  {
    id: 'fc-da-02',
    disciplinaId: 'direito-adm',
    origem: 'estudo_edital',
    frente: 'Lei 9.986/2000: Qual o mandato e a quarentena dos dirigentes de agências reguladoras?',
    verso:
      'Mandato fixo de 5 anos, vedada recondução (mandatos não coincidentes), após indicação do Presidente e sabatina/aprovação do Senado. Quarentena pós-mandato (ou exoneração/renúncia): 6 meses com remuneração compensatória, vedado representar interesses perante a agência ou prestar serviço ao setor regulado.',
  },
  {
    id: 'fc-da-03',
    disciplinaId: 'direito-adm',
    origem: 'estudo_edital',
    frente: 'LAI (Lei 12.527/2011): Quais os prazos máximos de sigilo para informação classificada?',
    verso:
      'Ultrassecreta: 25 anos (prorrogável uma única vez por igual período). Secreta: 15 anos. Reservada: 5 anos. (Informações sobre condutas que violem direitos humanos por agentes públicos NÃO podem ser objeto de restrição de acesso.)',
  },
  {
    id: 'fc-da-04',
    disciplinaId: 'direito-adm',
    origem: 'estudo_edital',
    frente: 'Lei 9.784/1999 (art. 13): Quais atos NÃO podem ser objeto de delegação?',
    verso:
      'CE-NO-RA: (1) edição de atos de caráter NOrmativo; (2) decisão de Recursos Administrativos; (3) matérias de Competência Exclusiva do órgão ou autoridade.',
  },

  // ESTATÍSTICA, PROGRAMAÇÃO E ANÁLISE DE DADOS
  {
    id: 'fc-ep-01',
    disciplinaId: 'estatistica-prog',
    origem: 'estudo_edital',
    frente: 'O que significa exatamente o p-valor em um teste de hipóteses?',
    verso:
      'É a probabilidade de observar uma estatística de teste tão ou mais extrema que a encontrada na amostra, ASSUMINDO que a hipótese nula (H₀) seja verdadeira. NÃO é a probabilidade de H₀ ser verdadeira nem mede o tamanho/relevância prática do efeito!',
  },
  {
    id: 'fc-ep-02',
    disciplinaId: 'estatistica-prog',
    origem: 'estudo_edital',
    frente: 'Diferença entre Erro Tipo I (α) e Erro Tipo II (β)?',
    verso:
      'Erro Tipo I (falso positivo, prob. α): rejeitar H₀ quando ela é verdadeira. Erro Tipo II (falso negativo, prob. β): NÃO rejeitar H₀ quando ela é falsa. Poder do teste = 1 − β.',
  },
  {
    id: 'fc-ep-03',
    disciplinaId: 'estatistica-prog',
    origem: 'estudo_edital',
    frente: 'Python 3: Qual a diferença entre lista, tupla, conjunto (set) e dicionário (dict)?',
    verso:
      'list: ordenada, mutável, aceita duplicatas. tuple: ordenada, imutável, aceita duplicatas. set: não ordenada, mutável, sem duplicatas (hashable). dict: pares chave-valor (chaves únicas e imutáveis/hashable; preserva ordem de inserção no Python 3.7+).',
  },
  {
    id: 'fc-ep-04',
    disciplinaId: 'estatistica-prog',
    origem: 'estudo_edital',
    frente: 'O que é vazamento de informação (data leakage) na preparação de dados?',
    verso:
      'Ocorre quando informações do conjunto de teste/validação (ou do futuro, em séries temporais) influenciam o pré-processamento ou o treinamento — ex.: aplicar StandardScaler, imputação de média ou seleção de atributos no dataset inteiro antes do train/test split.',
  },

  // APRENDIZADO DE MÁQUINA E IA
  {
    id: 'fc-ml-01',
    disciplinaId: 'ml-ia',
    origem: 'estudo_edital',
    frente: 'Qual a diferença entre Precisão (Precision) e Sensibilidade (Recall / Revocação)?',
    verso:
      'Precisão = VP / (VP + FP) — dos que o modelo classificou como positivos, quantos eram realmente positivos (foco em evitar falso positivo). Recall = VP / (VP + FN) — dos realmente positivos, quantos o modelo encontrou (foco em evitar falso negativo). F1 é a média harmônica entre ambas.',
  },
  {
    id: 'fc-ml-02',
    disciplinaId: 'ml-ia',
    origem: 'estudo_edital',
    frente: 'Trade-off Viés × Variância: como relacionar com Underfitting e Overfitting?',
    verso:
      'Alto viés + baixa variância = subajuste (underfitting; modelo simples demais erra treino e teste). Baixo viés + alta variância = sobreajuste (overfitting; memoriza ruído do treino e generaliza mal no teste). Regularização (L1/L2) e ensembles (bagging) ajudam a reduzir variância.',
  },
  {
    id: 'fc-ml-03',
    disciplinaId: 'ml-ia',
    origem: 'estudo_edital',
    frente: 'Regularização L1 (Lasso) vs. L2 (Ridge): qual a diferença prática?',
    verso:
      'Lasso (L1) soma o módulo dos coeficientes (λ∑|β|) e pode zerar coeficientes, fazendo seleção de atributos (esparsidade). Ridge (L2) soma o quadrado (λ∑β²), encolhe os coeficientes sem zerá-los exatamente — útil contra multicolinearidade.',
  },
  {
    id: 'fc-ml-04',
    disciplinaId: 'ml-ia',
    origem: 'estudo_edital',
    frente: 'LLMs: O que é RAG (Retrieval-Augmented Generation) e qual problema ele mitiga?',
    verso:
      'RAG combina recuperação de trechos relevantes de uma base documental externa (geralmente via embeddings + similaridade vetorial) com a geração pelo LLM. Mitiga alucinações, permite citar fontes verificáveis e atualiza o conhecimento sem retreinar os pesos do modelo.',
  },
  {
    id: 'fc-ml-05',
    disciplinaId: 'ml-ia',
    origem: 'estudo_edital',
    frente: 'Agentes de IA: O que é injeção indireta de prompt (prompt injection)?',
    verso:
      'Ataque em que instruções maliciosas vêm embutidas em conteúdo externo consumido pelo agente (e-mails, páginas web, PDFs, retornos de ferramentas), induzindo-o a ignorar regras de sistema, vazar dados ou executar ações indevidas. Mitigação: menor privilégio, validação de entradas/saídas, rastreabilidade e supervisão humana (human-in-the-loop).',
  },

  // CIÊNCIA DE DADOS
  {
    id: 'fc-cd-01',
    disciplinaId: 'ciencia-dados',
    origem: 'estudo_edital',
    frente: 'Quais são as 6 fases do modelo de referência CRISP-DM?',
    verso:
      '1) Entendimento do Negócio; 2) Entendimento dos Dados; 3) Preparação dos Dados; 4) Modelagem; 5) Avaliação; 6) Implantação (Deployment). É um processo iterativo, não estritamente linear.',
  },
  {
    id: 'fc-cd-02',
    disciplinaId: 'ciencia-dados',
    origem: 'estudo_edital',
    frente: 'Diferença entre Data Warehouse, Data Lake e Data Mesh?',
    verso:
      'Data Warehouse: dados estruturados, tratados e modelados (schema-on-write), otimizados para BI/OLAP. Data Lake: dados brutos estruturados, semiestruturados e não estruturados (schema-on-read). Data Mesh: arquitetura descentralizada orientada a domínios, tratando dados como produto com governança federada e infraestrutura self-service.',
  },
  {
    id: 'fc-cd-03',
    disciplinaId: 'ciencia-dados',
    origem: 'estudo_edital',
    frente: 'Modelagem dimensional: Diferença entre Star Schema e Snowflake Schema?',
    verso:
      'Star Schema: tabela fato central ligada diretamente a tabelas dimensão desnormalizadas (menos JOINs, consultas OLAP mais rápidas). Snowflake Schema: dimensões são normalizadas em subdimensões (menos redundância de espaço, mais JOINs nas consultas).',
  },

  // ECONOMIA
  {
    id: 'fc-ec-01',
    disciplinaId: 'economia',
    origem: 'estudo_edital',
    frente: 'Falhas de mercado: O que caracteriza um Bem Público puro?',
    verso:
      'Não rivalidade (o consumo por uma pessoa não reduz a disponibilidade para outra) e não excludência (não é possível impedir quem não paga de consumir). Gera o problema do carona (free rider).',
  },
  {
    id: 'fc-ec-02',
    disciplinaId: 'economia',
    origem: 'estudo_edital',
    frente: 'Assimetria de informação: Diferença entre Seleção Adversa e Risco Moral (Perigo Moral)?',
    verso:
      'Seleção Adversa é EX ANTE (antes do contrato): informação oculta sobre características/tipo do agente (ex.: mercado de "limões" de Akerlof, planos de saúde). Risco Moral é EX POST (após o contrato): ação oculta que altera o comportamento após proteção contratual (ex.: assumir mais risco por estar segurado).',
  },
  {
    id: 'fc-ec-03',
    disciplinaId: 'economia',
    origem: 'estudo_edital',
    frente: 'Segundo Musgrave, quais são as 3 funções econômicas clássicas do governo?',
    verso:
      '(1) Função Alocativa: provisão de bens públicos e correção de falhas de mercado/externalidades; (2) Função Distributiva: redução de desigualdades de renda/riqueza; (3) Função Estabilizadora: controle de inflação, emprego e crescimento via política fiscal e monetária.',
  },
];
