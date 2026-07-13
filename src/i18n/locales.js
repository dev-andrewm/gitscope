export const supportedLocales = ["pt-BR", "en", "es"];
export const defaultLocale = "pt-BR";
export const localeStorageKey = "gitscope.locale";

export const localeLabels = {
  "pt-BR": "Português",
  en: "English",
  es: "Español",
};

export const dictionaries = {
  "pt-BR": {
    common: {
      language: "Idioma",
      languages: localeLabels,
    },
    auth: {
      protectedAccess: "Acesso protegido",
      introduction:
        "Informe seu email para receber um código temporário. O radar só carrega depois que a sessão for confirmada.",
      email: "Email",
      emailPlaceholder: "voce@empresa.com",
      accessCode: "Código de acesso",
      codeSent: "Código enviado. Verifique seu email para continuar.",
      codeValidUntil: "Código válido até {time}.",
      changeEmail: "Trocar email",
      wait: "Aguarde...",
      sendCode: "Enviar código",
      signIn: "Entrar no GitScope",
      validatingSession: "Validando sessão",
      validatingAccess: "Aguarde enquanto verificamos seu acesso.",
      errors: {
        invalidEmail: "Informe um email válido para continuar.",
        invalidCode: "Código inválido ou expirado.",
        expiredCode: "O código expirou. Solicite um novo código.",
        tooManyAttempts: "Muitas tentativas. Solicite um novo código.",
        rateLimited: "Muitas solicitações. Aguarde um instante e tente novamente.",
        apiUnavailable: "A autenticação está temporariamente indisponível.",
        requestCode: "Não foi possível enviar o código.",
        verifyCode: "Não foi possível confirmar o código.",
        validateSession: "Não foi possível validar sua sessão.",
      },
    },
    dashboard: {
      topbar: {
        eyebrow: "Radar de projetos do GitHub",
        freshStatus: "React + API local",
        staleStatus: "Dados desatualizados no banco",
        showAll: "Ver radar completo",
        showWatchlist: "Ver watchlist",
        logout: "Sair",
      },
      hero: {
        eyebrow: "Radar de projetos de IA",
        title: "Descubra projetos de IA promissores antes que eles fiquem óbvios.",
        description:
          "O dashboard prioriza repositórios relacionados a IA e organiza o radar em subcategorias como agentes, RAG, ferramentas de desenvolvimento e infraestrutura.",
        nicheLabel: "Nicho atual",
        nicheTitle: "Apenas projetos relacionados a IA",
        nicheDescription:
          "Repositórios fora do escopo de IA saem do radar automaticamente.",
        categoriesLabel: "Subcategorias",
        categoriesTitle: "Agentes, RAG, ferramentas e infraestrutura",
        categoriesDescription:
          "O ranking separa projetos de IA de acordo com o tipo de solução.",
      },
      stats: {
        repositoriesLabel: "Repositórios avaliados",
        repositoriesNote: "Base local preparada para a ingestão da API do GitHub.",
        priorityLabel: "Analisar esta semana",
        priorityNote:
          "Projetos com os sinais mais fortes de tração, atividade e potencial comercial.",
        opportunitiesLabel: "Radar de oportunidades",
        opportunitiesNote:
          "Projetos menores com aceleração relevante para o tamanho atual.",
        averageLabel: "Média de score",
        averageNote:
          "{project} lidera o crescimento recente com {growth}% em 30 dias.",
      },
      banners: {
        loadError: "Não foi possível carregar os dados do radar.",
        degradedTitle: "Radar em modo degradado.",
        degradedMessage: "Exibindo os últimos dados disponíveis no banco.",
      },
      method: {
        eyebrow: "Como o MVP pensa",
        title: "Pipeline resumido",
        collectionTitle: "Coleta",
        collectionDescription: "Busca repositórios por filtros básicos na API do GitHub.",
        extractionTitle: "Extração",
        extractionDescription:
          "Captura descrição, tópicos, README, linguagem e atividade.",
        classificationTitle: "Classificação",
        classificationDescription:
          "Aplica regras por nicho com confiança e motivos rastreáveis.",
        decisionTitle: "Decisão",
        decisionDescription:
          "Traduz sinais em score e insight acionável para o time.",
        rulesEyebrow: "Regra de decisão",
        rulesTitle: "Como cada insight é definido",
        insightHeader: "Insight",
        criteriaHeader: "Quando entra nessa faixa",
        summaryHeader: "Leitura prática",
        insights: {
          analisar: {
            label: "Analisar esta semana",
            criteria:
              "Score total ≥ 78, comercial ≥ 70 e atualização nos últimos 7 dias.",
            summary: "Projeto forte, aquecido e com sinal comercial claro.",
          },
          monitorar: {
            label: "Monitorar",
            criteria:
              "Estado padrão quando o repositório não dispara nenhuma regra extrema.",
            summary: "Vale acompanhar, mas ainda sem urgência de análise.",
          },
          oportunidade: {
            label: "Possível oportunidade",
            criteria: "Crescimento em 30 dias ≥ 35 e score total ≥ 68.",
            summary: "Projeto acelerando e merecendo entrar no radar.",
          },
          ignorar: {
            label: "Ignorar por agora",
            criteria: "Mais de 30 dias sem atualização ou atividade < 45.",
            summary: "Frio demais para priorização de curto prazo.",
          },
        },
      },
    },
  },
  en: {
    common: {
      language: "Language",
      languages: localeLabels,
    },
    auth: {
      protectedAccess: "Protected access",
      introduction:
        "Enter your email to receive a temporary code. The radar loads only after your session is confirmed.",
      email: "Email",
      emailPlaceholder: "you@company.com",
      accessCode: "Access code",
      codeSent: "Code sent. Check your email to continue.",
      codeValidUntil: "Code valid until {time}.",
      changeEmail: "Change email",
      wait: "Please wait...",
      sendCode: "Send code",
      signIn: "Sign in to GitScope",
      validatingSession: "Validating session",
      validatingAccess: "Please wait while we verify your access.",
      errors: {
        invalidEmail: "Enter a valid email to continue.",
        invalidCode: "Invalid or expired code.",
        expiredCode: "The code has expired. Request a new code.",
        tooManyAttempts: "Too many attempts. Request a new code.",
        rateLimited: "Too many requests. Wait a moment and try again.",
        apiUnavailable: "Authentication is temporarily unavailable.",
        requestCode: "We could not send the code.",
        verifyCode: "We could not verify the code.",
        validateSession: "We could not validate your session.",
      },
    },
    dashboard: {
      topbar: {
        eyebrow: "GitHub project radar",
        freshStatus: "React + local API",
        staleStatus: "Outdated database data",
        showAll: "View full radar",
        showWatchlist: "View watchlist",
        logout: "Sign out",
      },
      hero: {
        eyebrow: "AI project radar",
        title: "Discover promising AI projects before they become obvious.",
        description:
          "The dashboard prioritizes AI-related repositories and organizes the radar into categories such as agents, RAG, developer tools, and infrastructure.",
        nicheLabel: "Current niche",
        nicheTitle: "AI-related projects only",
        nicheDescription:
          "Repositories outside the AI scope automatically leave the radar.",
        categoriesLabel: "Categories",
        categoriesTitle: "Agents, RAG, tools, and infrastructure",
        categoriesDescription: "The ranking separates AI projects by solution type.",
      },
      stats: {
        repositoriesLabel: "Repositories evaluated",
        repositoriesNote: "Local dataset prepared for GitHub API ingestion.",
        priorityLabel: "Analyze this week",
        priorityNote:
          "Projects with the strongest traction, activity, and commercial potential signals.",
        opportunitiesLabel: "Opportunity radar",
        opportunitiesNote:
          "Smaller projects with meaningful acceleration for their current size.",
        averageLabel: "Average score",
        averageNote: "{project} leads recent growth with {growth}% over 30 days.",
      },
      banners: {
        loadError: "We could not load the radar data.",
        degradedTitle: "Radar is running in degraded mode.",
        degradedMessage: "Showing the latest data available in the database.",
      },
      method: {
        eyebrow: "How the MVP thinks",
        title: "Pipeline overview",
        collectionTitle: "Collection",
        collectionDescription: "Finds repositories through basic GitHub API filters.",
        extractionTitle: "Extraction",
        extractionDescription:
          "Captures description, topics, README, language, and activity.",
        classificationTitle: "Classification",
        classificationDescription:
          "Applies niche rules with confidence and traceable reasons.",
        decisionTitle: "Decision",
        decisionDescription:
          "Turns signals into a score and an actionable insight for the team.",
        rulesEyebrow: "Decision rule",
        rulesTitle: "How each insight is defined",
        insightHeader: "Insight",
        criteriaHeader: "When it enters this range",
        summaryHeader: "Practical reading",
        insights: {
          analisar: {
            label: "Analyze this week",
            criteria:
              "Total score ≥ 78, commercial score ≥ 70, and updated within 7 days.",
            summary: "Strong, active project with a clear commercial signal.",
          },
          monitorar: {
            label: "Monitor",
            criteria:
              "Default state when the repository does not trigger an extreme rule.",
            summary: "Worth following, but there is no urgency to analyze it yet.",
          },
          oportunidade: {
            label: "Potential opportunity",
            criteria: "30-day growth ≥ 35 and total score ≥ 68.",
            summary: "An accelerating project that deserves a place on the radar.",
          },
          ignorar: {
            label: "Ignore for now",
            criteria: "No update for over 30 days or activity < 45.",
            summary: "Too cold for short-term prioritization.",
          },
        },
      },
    },
  },
  es: {
    common: {
      language: "Idioma",
      languages: localeLabels,
    },
    auth: {
      protectedAccess: "Acceso protegido",
      introduction:
        "Ingresa tu correo para recibir un código temporal. El radar solo se carga después de confirmar la sesión.",
      email: "Correo electrónico",
      emailPlaceholder: "tu@empresa.com",
      accessCode: "Código de acceso",
      codeSent: "Código enviado. Revisa tu correo para continuar.",
      codeValidUntil: "Código válido hasta las {time}.",
      changeEmail: "Cambiar correo",
      wait: "Espera...",
      sendCode: "Enviar código",
      signIn: "Entrar a GitScope",
      validatingSession: "Validando sesión",
      validatingAccess: "Espera mientras verificamos tu acceso.",
      errors: {
        invalidEmail: "Ingresa un correo válido para continuar.",
        invalidCode: "Código inválido o vencido.",
        expiredCode: "El código venció. Solicita uno nuevo.",
        tooManyAttempts: "Demasiados intentos. Solicita un código nuevo.",
        rateLimited: "Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.",
        apiUnavailable: "La autenticación no está disponible temporalmente.",
        requestCode: "No se pudo enviar el código.",
        verifyCode: "No se pudo confirmar el código.",
        validateSession: "No se pudo validar tu sesión.",
      },
    },
    dashboard: {
      topbar: {
        eyebrow: "Radar de proyectos de GitHub",
        freshStatus: "React + API local",
        staleStatus: "Datos desactualizados en la base",
        showAll: "Ver radar completo",
        showWatchlist: "Ver watchlist",
        logout: "Salir",
      },
      hero: {
        eyebrow: "Radar de proyectos de IA",
        title: "Descubre proyectos prometedores de IA antes de que sean evidentes.",
        description:
          "El panel prioriza repositorios relacionados con IA y organiza el radar en categorías como agentes, RAG, herramientas de desarrollo e infraestructura.",
        nicheLabel: "Nicho actual",
        nicheTitle: "Solo proyectos relacionados con IA",
        nicheDescription:
          "Los repositorios fuera del ámbito de la IA salen automáticamente del radar.",
        categoriesLabel: "Categorías",
        categoriesTitle: "Agentes, RAG, herramientas e infraestructura",
        categoriesDescription:
          "La clasificación separa los proyectos de IA según el tipo de solución.",
      },
      stats: {
        repositoriesLabel: "Repositorios evaluados",
        repositoriesNote: "Base local preparada para la ingesta de la API de GitHub.",
        priorityLabel: "Analizar esta semana",
        priorityNote:
          "Proyectos con las señales más fuertes de tracción, actividad y potencial comercial.",
        opportunitiesLabel: "Radar de oportunidades",
        opportunitiesNote:
          "Proyectos más pequeños con una aceleración relevante para su tamaño actual.",
        averageLabel: "Puntuación media",
        averageNote:
          "{project} lidera el crecimiento reciente con un {growth}% en 30 días.",
      },
      banners: {
        loadError: "No se pudieron cargar los datos del radar.",
        degradedTitle: "El radar funciona en modo degradado.",
        degradedMessage: "Mostrando los últimos datos disponibles en la base.",
      },
      method: {
        eyebrow: "Cómo piensa el MVP",
        title: "Resumen del pipeline",
        collectionTitle: "Recopilación",
        collectionDescription:
          "Busca repositorios mediante filtros básicos en la API de GitHub.",
        extractionTitle: "Extracción",
        extractionDescription:
          "Captura descripción, temas, README, lenguaje y actividad.",
        classificationTitle: "Clasificación",
        classificationDescription:
          "Aplica reglas por nicho con confianza y motivos rastreables.",
        decisionTitle: "Decisión",
        decisionDescription:
          "Convierte señales en una puntuación y un insight útil para el equipo.",
        rulesEyebrow: "Regla de decisión",
        rulesTitle: "Cómo se define cada insight",
        insightHeader: "Insight",
        criteriaHeader: "Cuándo entra en este rango",
        summaryHeader: "Lectura práctica",
        insights: {
          analisar: {
            label: "Analizar esta semana",
            criteria:
              "Puntuación total ≥ 78, comercial ≥ 70 y actualización en los últimos 7 días.",
            summary: "Proyecto fuerte, activo y con una señal comercial clara.",
          },
          monitorar: {
            label: "Monitorear",
            criteria:
              "Estado predeterminado cuando el repositorio no activa ninguna regla extrema.",
            summary: "Vale la pena seguirlo, pero aún no requiere un análisis urgente.",
          },
          oportunidade: {
            label: "Posible oportunidad",
            criteria: "Crecimiento en 30 días ≥ 35 y puntuación total ≥ 68.",
            summary: "Proyecto en aceleración que merece entrar en el radar.",
          },
          ignorar: {
            label: "Ignorar por ahora",
            criteria: "Más de 30 días sin actualizar o actividad < 45.",
            summary: "Demasiado frío para priorizarlo a corto plazo.",
          },
        },
      },
    },
  },
};
