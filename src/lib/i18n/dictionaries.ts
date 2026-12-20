import type { ItemCategory, GroupRole, WarrantyStatus } from "@/types/database";
import type { Locale } from "@/lib/i18n/types";

export interface Dictionary {
  appName: string;
  nav: {
    dashboard: string;
    groups: string;
    signOut: string;
    signOutTitle: string;
    signedOutToast: string;
    toggleTheme: string;
    language: string;
  };
  categories: Record<ItemCategory, string>;
  roles: Record<GroupRole, string>;
  warranty: {
    status: Record<WarrantyStatus, string>;
  };
  maintenance: {
    overdue: (relative: string) => string;
    scheduled: (relative: string) => string;
  };
  relative: {
    today: string;
    tomorrow: string;
    yesterday: string;
    inDays: (days: number) => string;
    daysAgo: (days: number) => string;
  };
  common: {
    cancel: string;
    close: string;
    edit: string;
    delete: string;
    open: string;
    download: string;
    monthSingular: string;
    monthPlural: string;
    sessionExpired: string;
    genericError: string;
  };
  setup: {
    title: string;
    descriptionPrefix: string;
    descriptionSuffix: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
  };
  login: {
    tagline: string;
    signInTab: string;
    signUpTab: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signInButton: string;
    signUpButton: string;
    orContinueWith: string;
    googleButton: string;
    welcomeBackToast: string;
    accountCreatedToast: string;
    checkEmailToast: string;
    authErrorToast: string;
    googleErrorToast: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    newItem: string;
    allGroups: string;
    manageGroups: string;
    totalItemsCard: string;
    registeredValue: string;
    expiringCard: string;
    expiredCount: (count: number) => string;
    noExpired: string;
    maintenanceCard: string;
    overdueCount: (count: number) => string;
    next30Days: string;
    searchPlaceholder: string;
    allStatuses: string;
    statusActive: string;
    statusExpiring: string;
    statusExpired: string;
    allCategories: string;
    emptyVaultTitle: string;
    emptyVaultDesc: string;
    emptyFilterTitle: string;
    emptyFilterDesc: string;
    registerFirstItem: string;
    noBrandModel: string;
    untilDate: (date: string) => string;
    receiptAttachedTitle: string;
  };
  itemForm: {
    editTitle: string;
    createTitle: string;
    subtitle: string;
    groupLabel: string;
    categoryLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    brandLabel: string;
    brandPlaceholder: string;
    purchaseDateLabel: string;
    priceLabel: (currencySymbol: string) => string;
    warrantyMonthsLabel: string;
    maintenanceIntervalLabel: string;
    maintenancePlaceholder: string;
    maintenanceHint: string;
    warrantyUntilPreview: string;
    nextMaintenancePreview: string;
    receiptLabel: string;
    receiptAttachedFallback: string;
    replaceReceipt: string;
    removeReceiptTitle: string;
    uploadPrompt: string;
    notesLabel: string;
    notesPlaceholder: string;
    saveChanges: string;
    createButton: string;
    invalidFormatToast: string;
    fileTooLargeToast: string;
    checkFieldsToast: string;
    uploadErrorPrefix: string;
    updatedToast: string;
    createdToast: string;
    saveErrorToast: string;
    validation: {
      groupInvalid: string;
      nameMin: string;
      purchaseDateInvalid: string;
      warrantyInvalid: string;
      priceInvalid: string;
      maintenanceInvalid: string;
    };
  };
  itemDetail: {
    backToDashboard: string;
    purchaseLabel: string;
    warrantyDurationUntil: (months: number, unit: string) => string;
    pricePaid: string;
    purchaseDate: string;
    preventiveMaintenance: string;
    everyInterval: (months: number, unit: string) => string;
    notConfigured: string;
    nextMaintenance: string;
    notesHeading: string;
    receiptHeading: string;
    noReceiptTitle: string;
    noReceiptHint: string;
    receiptFallbackName: string;
    timelineHeading: string;
    registerMaintenance: string;
    noMaintenanceTitle: string;
    noMaintenanceHint: string;
    deleteLogTitle: string;
    confirmDeleteItem: (name: string) => string;
    itemDeletedToast: string;
    deleteItemErrorToast: string;
    confirmDeleteLog: string;
    logDeletedToast: string;
    deleteLogErrorToast: string;
    notFoundTitle: string;
    notFoundDesc: string;
  };
  maintenanceForm: {
    title: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    performedAtLabel: string;
    costLabel: (currencySymbol: string) => string;
    costPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    recalculatedPreview: (date: string, months: number, unit: string) => string;
    saveButton: string;
    invalidDataToast: string;
    savedWithNextToast: (date: string) => string;
    savedToast: string;
    saveErrorToast: string;
  };
  groups: {
    title: string;
    subtitle: string;
    createHeading: string;
    namePlaceholder: string;
    descPlaceholder: string;
    createButton: string;
    joinHeading: string;
    joinHint: string;
    codePlaceholder: string;
    joinButton: string;
    yourGroups: (count: number) => string;
    inviteCodeLabel: string;
    copied: string;
    copyCode: string;
    deleteGroupTitle: string;
    leaveGroupTitle: string;
    createdToast: (name: string) => string;
    createErrorToast: string;
    invalidCodeToast: string;
    joinedToast: (name: string) => string;
    joinErrorToast: string;
    copiedToast: string;
    copyErrorToast: string;
    confirmDeleteGroup: (name: string) => string;
    confirmLeaveGroup: (name: string) => string;
    deletedToast: string;
    leftToast: string;
    updateErrorToast: string;
  };
}

const pt: Dictionary = {
  appName: "Cofre de Garantias",
  nav: {
    dashboard: "Dashboard",
    groups: "Grupos",
    signOut: "Sair",
    signOutTitle: "Sair da conta",
    signedOutToast: "Sessão encerrada.",
    toggleTheme: "Alternar tema",
    language: "Idioma",
  },
  categories: {
    electronics: "Eletrônicos",
    appliances: "Eletrodomésticos",
    vehicles: "Veículos",
    other: "Outros",
  },
  roles: {
    owner: "Proprietário",
    admin: "Administrador",
    member: "Membro",
  },
  warranty: {
    status: {
      active: "Ativa",
      expiring: "Vencendo em breve",
      expired: "Expirada",
    },
  },
  maintenance: {
    overdue: (rel) => `Manutenção atrasada (${rel})`,
    scheduled: (rel) => `Manutenção ${rel.toLowerCase()}`,
  },
  relative: {
    today: "Hoje",
    tomorrow: "Amanhã",
    yesterday: "Ontem",
    inDays: (d) => `Em ${d} dias`,
    daysAgo: (d) => `Há ${d} dias`,
  },
  common: {
    cancel: "Cancelar",
    close: "Fechar",
    edit: "Editar",
    delete: "Excluir",
    open: "Abrir",
    download: "Baixar",
    monthSingular: "mês",
    monthPlural: "meses",
    sessionExpired: "Sessão expirada. Faça login novamente.",
    genericError: "Ocorreu um erro inesperado.",
  },
  setup: {
    title: "Configure o Supabase para começar",
    descriptionPrefix:
      "As variáveis de ambiente do Supabase ainda não foram definidas. Siga os passos abaixo para ativar o",
    descriptionSuffix: ":",
    step1Title: "1. Crie o arquivo .env.local",
    step1Body:
      "Copie .env.example para .env.local e informe NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    step2Title: "2. Execute o schema SQL",
    step2Body:
      "Rode o conteúdo de supabase/schema.sql no SQL Editor do seu projeto Supabase e reinicie o servidor.",
  },
  login: {
    tagline: "Suas notas fiscais, garantias e manutenções em um só lugar.",
    signInTab: "Entrar",
    signUpTab: "Criar conta",
    fullNameLabel: "Nome completo",
    fullNamePlaceholder: "Ex: Maria Silva",
    emailLabel: "E-mail",
    emailPlaceholder: "voce@exemplo.com",
    passwordLabel: "Senha",
    passwordPlaceholder: "Mínimo 6 caracteres",
    signInButton: "Entrar no Cofre",
    signUpButton: "Criar conta gratuita",
    orContinueWith: "ou continue com",
    googleButton: "Continuar com Google",
    welcomeBackToast: "Bem-vindo de volta!",
    accountCreatedToast: "Conta criada com sucesso!",
    checkEmailToast:
      "Cadastro realizado! Verifique seu e-mail para confirmar a conta.",
    authErrorToast: "Erro ao autenticar.",
    googleErrorToast: "Não foi possível iniciar login com Google.",
  },
  dashboard: {
    title: "Dashboard",
    subtitle:
      "Acompanhe suas garantias, notas fiscais e manutenções preventivas.",
    newItem: "Novo Item",
    allGroups: "Todos os grupos",
    manageGroups: "Gerenciar grupos",
    totalItemsCard: "Itens cadastrados",
    registeredValue: "Patrimônio registrado:",
    expiringCard: "Garantias vencendo (30d)",
    expiredCount: (c) =>
      `${c} ${c === 1 ? "garantia expirada" : "garantias expiradas"}`,
    noExpired: "Nenhuma garantia expirada",
    maintenanceCard: "Próximas manutenções",
    overdueCount: (c) => `${c} ${c === 1 ? "atrasada" : "atrasadas"}`,
    next30Days: "Nos próximos 30 dias",
    searchPlaceholder: "Buscar por produto, marca, modelo ou observação...",
    allStatuses: "Todos os status",
    statusActive: "Garantia ativa",
    statusExpiring: "Vencendo em breve",
    statusExpired: "Expirada",
    allCategories: "Todas categorias",
    emptyVaultTitle: "Seu cofre ainda está vazio",
    emptyVaultDesc:
      "Cadastre seu primeiro bem durável, anexe a nota fiscal e nunca mais perca um prazo de garantia.",
    emptyFilterTitle: "Nenhum item encontrado com esses filtros",
    emptyFilterDesc: "Tente limpar a busca ou selecionar outra categoria.",
    registerFirstItem: "Cadastrar primeiro item",
    noBrandModel: "Sem marca/modelo",
    untilDate: (d) => `Até ${d}`,
    receiptAttachedTitle: "Nota fiscal anexada",
  },
  itemForm: {
    editTitle: "Editar bem cadastrado",
    createTitle: "Novo item no cofre",
    subtitle:
      "Registre os dados da garantia, manutenção e anexe a nota fiscal.",
    groupLabel: "Grupo / Cofre *",
    categoryLabel: "Categoria *",
    nameLabel: "Nome do produto *",
    namePlaceholder: "Ex: Geladeira Frost Free",
    brandLabel: "Marca / Modelo",
    brandPlaceholder: "Ex: Brastemp BRM44HK",
    purchaseDateLabel: "Data da compra *",
    priceLabel: (sym) => `Valor pago (${sym})`,
    warrantyMonthsLabel: "Duração da garantia (meses) *",
    maintenanceIntervalLabel: "Manutenção preventiva (meses)",
    maintenancePlaceholder: "Opcional (ex: 6)",
    maintenanceHint:
      "Deixe vazio se o item não precisar de revisão periódica.",
    warrantyUntilPreview: "Garantia até",
    nextMaintenancePreview: "Próxima manutenção:",
    receiptLabel: "Nota fiscal (Foto ou PDF, máx. 10 MB)",
    receiptAttachedFallback: "Nota fiscal anexada",
    replaceReceipt: "Substituir",
    removeReceiptTitle: "Remover anexo",
    uploadPrompt: "Clique para anexar foto ou PDF da nota fiscal",
    notesLabel: "Observações",
    notesPlaceholder:
      "Número de série, loja onde comprou, detalhes da garantia estendida...",
    saveChanges: "Salvar alterações",
    createButton: "Cadastrar item",
    invalidFormatToast: "Formato inválido. Envie JPG, PNG, WEBP ou PDF.",
    fileTooLargeToast: "O arquivo excede o limite de 10 MB.",
    checkFieldsToast: "Verifique os campos destacados.",
    uploadErrorPrefix: "Erro ao enviar nota fiscal:",
    updatedToast: "Item atualizado com sucesso!",
    createdToast: "Item cadastrado no cofre!",
    saveErrorToast: "Erro ao salvar item.",
    validation: {
      groupInvalid: "Selecione um grupo válido",
      nameMin: "Informe o nome do produto (mínimo 2 caracteres)",
      purchaseDateInvalid: "Informe uma data de compra válida",
      warrantyInvalid: "Informe uma duração de garantia válida",
      priceInvalid: "O valor pago não pode ser negativo",
      maintenanceInvalid: "Intervalo deve ser entre 1 e 120 meses",
    },
  },
  itemDetail: {
    backToDashboard: "Voltar para o Dashboard",
    purchaseLabel: "Compra:",
    warrantyDurationUntil: (m, unit) => `Garantia (${m} ${unit}) até`,
    pricePaid: "Valor pago",
    purchaseDate: "Data da compra",
    preventiveMaintenance: "Manutenção preventiva",
    everyInterval: (m, unit) => `A cada ${m} ${unit}`,
    notConfigured: "Não configurada",
    nextMaintenance: "Próxima manutenção",
    notesHeading: "Observações",
    receiptHeading: "Nota Fiscal",
    noReceiptTitle: "Nenhuma nota fiscal anexada",
    noReceiptHint: 'Clique em "Editar" para enviar uma foto ou PDF.',
    receiptFallbackName: "Arquivo da nota fiscal",
    timelineHeading: "Linha do tempo de manutenções",
    registerMaintenance: "Registrar manutenção",
    noMaintenanceTitle: "Nenhuma manutenção registrada",
    noMaintenanceHint:
      "Ao registrar uma manutenção, a próxima data preventiva é recalculada automaticamente.",
    deleteLogTitle: "Excluir registro",
    confirmDeleteItem: (name) =>
      `Tem certeza que deseja excluir "${name}"? Esta ação não pode ser desfeita.`,
    itemDeletedToast: "Item excluído do cofre.",
    deleteItemErrorToast: "Erro ao excluir item.",
    confirmDeleteLog: "Remover este registro do histórico de manutenções?",
    logDeletedToast: "Registro de manutenção removido.",
    deleteLogErrorToast: "Erro ao remover manutenção.",
    notFoundTitle: "Item não encontrado",
    notFoundDesc:
      "Este bem pode ter sido excluído ou você não faz parte do grupo ao qual ele pertence.",
  },
  maintenanceForm: {
    title: "Registrar manutenção",
    descriptionLabel: "Descrição da manutenção *",
    descriptionPlaceholder:
      "Ex: Limpeza de filtro, troca de óleo, revisão anual",
    performedAtLabel: "Data realizada *",
    costLabel: (sym) => `Custo (${sym})`,
    costPlaceholder: "Opcional",
    notesLabel: "Observações / Técnico responsável",
    notesPlaceholder: "Peças trocadas, oficina, contato do técnico...",
    recalculatedPreview: (date, m, unit) =>
      `A próxima manutenção preventiva será recalculada para ${date} (intervalo de ${m} ${unit}).`,
    saveButton: "Salvar manutenção",
    invalidDataToast: "Verifique os dados informados.",
    savedWithNextToast: (date) =>
      `Manutenção registrada! Próxima prevista para ${date}.`,
    savedToast: "Manutenção registrada no histórico!",
    saveErrorToast: "Erro ao registrar manutenção.",
  },
  groups: {
    title: "Grupos & Equipes",
    subtitle:
      "Compartilhe garantias e notas fiscais com sua casa, família ou escritório.",
    createHeading: "Criar novo grupo",
    namePlaceholder: "Ex: Casa, Escritório, Apartamento",
    descPlaceholder: "Descrição opcional",
    createButton: "Criar grupo",
    joinHeading: "Entrar com código de convite",
    joinHint:
      "Peça o código de 8 caracteres para o criador do grupo e cole abaixo.",
    codePlaceholder: "EX: A1B2C3D4",
    joinButton: "Entrar no grupo",
    yourGroups: (c) => `Seus grupos (${c})`,
    inviteCodeLabel: "Código de convite",
    copied: "Copiado",
    copyCode: "Copiar código",
    deleteGroupTitle: "Excluir grupo",
    leaveGroupTitle: "Sair do grupo",
    createdToast: (name) => `Grupo "${name}" criado com sucesso!`,
    createErrorToast: "Erro ao criar grupo.",
    invalidCodeToast: "Informe um código de convite válido.",
    joinedToast: (name) => `Você entrou no grupo "${name}"!`,
    joinErrorToast: "Código de convite inválido ou expirado.",
    copiedToast: "Código de convite copiado!",
    copyErrorToast: "Não foi possível copiar o código.",
    confirmDeleteGroup: (name) =>
      `Excluir o grupo "${name}"? Todos os itens e notas fiscais desse grupo também serão removidos.`,
    confirmLeaveGroup: (name) => `Deseja sair do grupo "${name}"?`,
    deletedToast: "Grupo excluído.",
    leftToast: "Você saiu do grupo.",
    updateErrorToast: "Erro ao atualizar grupo.",
  },
};

const en: Dictionary = {
  appName: "Warranty Vault",
  nav: {
    dashboard: "Dashboard",
    groups: "Groups",
    signOut: "Sign out",
    signOutTitle: "Sign out of your account",
    signedOutToast: "Signed out.",
    toggleTheme: "Toggle theme",
    language: "Language",
  },
  categories: {
    electronics: "Electronics",
    appliances: "Appliances",
    vehicles: "Vehicles",
    other: "Other",
  },
  roles: {
    owner: "Owner",
    admin: "Admin",
    member: "Member",
  },
  warranty: {
    status: {
      active: "Active",
      expiring: "Expiring soon",
      expired: "Expired",
    },
  },
  maintenance: {
    overdue: (rel) => `Maintenance overdue (${rel})`,
    scheduled: (rel) => `Maintenance ${rel.toLowerCase()}`,
  },
  relative: {
    today: "Today",
    tomorrow: "Tomorrow",
    yesterday: "Yesterday",
    inDays: (d) => `In ${d} days`,
    daysAgo: (d) => `${d} days ago`,
  },
  common: {
    cancel: "Cancel",
    close: "Close",
    edit: "Edit",
    delete: "Delete",
    open: "Open",
    download: "Download",
    monthSingular: "month",
    monthPlural: "months",
    sessionExpired: "Session expired. Please sign in again.",
    genericError: "An unexpected error occurred.",
  },
  setup: {
    title: "Configure Supabase to get started",
    descriptionPrefix:
      "Supabase environment variables are not configured yet. Follow the steps below to activate",
    descriptionSuffix: ":",
    step1Title: "1. Create .env.local",
    step1Body:
      "Copy .env.example to .env.local and fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    step2Title: "2. Run the SQL schema",
    step2Body:
      "Run the contents of supabase/schema.sql in your Supabase project's SQL Editor and restart the server.",
  },
  login: {
    tagline: "Your receipts, warranties, and maintenance schedules in one place.",
    signInTab: "Sign in",
    signUpTab: "Create account",
    fullNameLabel: "Full name",
    fullNamePlaceholder: "e.g. Jane Doe",
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "At least 6 characters",
    signInButton: "Sign in to Vault",
    signUpButton: "Create free account",
    orContinueWith: "or continue with",
    googleButton: "Continue with Google",
    welcomeBackToast: "Welcome back!",
    accountCreatedToast: "Account created successfully!",
    checkEmailToast:
      "Sign up complete! Check your email to confirm your account.",
    authErrorToast: "Authentication failed.",
    googleErrorToast: "Could not start Google sign-in.",
  },
  dashboard: {
    title: "Dashboard",
    subtitle:
      "Track your warranties, receipts, and preventive maintenance schedules.",
    newItem: "New Item",
    allGroups: "All groups",
    manageGroups: "Manage groups",
    totalItemsCard: "Registered items",
    registeredValue: "Total tracked value:",
    expiringCard: "Warranties expiring (30d)",
    expiredCount: (c) =>
      `${c} ${c === 1 ? "expired warranty" : "expired warranties"}`,
    noExpired: "No expired warranties",
    maintenanceCard: "Upcoming maintenance",
    overdueCount: (c) => `${c} overdue`,
    next30Days: "Within the next 30 days",
    searchPlaceholder: "Search by product, brand, model, or notes...",
    allStatuses: "All statuses",
    statusActive: "Active warranty",
    statusExpiring: "Expiring soon",
    statusExpired: "Expired",
    allCategories: "All categories",
    emptyVaultTitle: "Your vault is empty",
    emptyVaultDesc:
      "Add your first durable item, attach the receipt, and never miss a warranty deadline again.",
    emptyFilterTitle: "No items match these filters",
    emptyFilterDesc: "Try clearing your search or choosing another category.",
    registerFirstItem: "Add first item",
    noBrandModel: "No brand/model",
    untilDate: (d) => `Until ${d}`,
    receiptAttachedTitle: "Receipt attached",
  },
  itemForm: {
    editTitle: "Edit registered item",
    createTitle: "New vault item",
    subtitle: "Enter warranty details, maintenance schedule, and attach the receipt.",
    groupLabel: "Group / Vault *",
    categoryLabel: "Category *",
    nameLabel: "Product name *",
    namePlaceholder: "e.g. Frost Free Refrigerator",
    brandLabel: "Brand / Model",
    brandPlaceholder: "e.g. Samsung RT38",
    purchaseDateLabel: "Purchase date *",
    priceLabel: (sym) => `Price paid (${sym})`,
    warrantyMonthsLabel: "Warranty duration (months) *",
    maintenanceIntervalLabel: "Preventive maintenance (months)",
    maintenancePlaceholder: "Optional (e.g. 6)",
    maintenanceHint: "Leave empty if this item does not need periodic service.",
    warrantyUntilPreview: "Warranty until",
    nextMaintenancePreview: "Next maintenance:",
    receiptLabel: "Receipt / Invoice (Photo or PDF, max 10 MB)",
    receiptAttachedFallback: "Receipt attached",
    replaceReceipt: "Replace",
    removeReceiptTitle: "Remove attachment",
    uploadPrompt: "Click to attach a photo or PDF of the receipt",
    notesLabel: "Notes",
    notesPlaceholder: "Serial number, store, extended warranty details...",
    saveChanges: "Save changes",
    createButton: "Add item",
    invalidFormatToast: "Invalid format. Please upload JPG, PNG, WEBP, or PDF.",
    fileTooLargeToast: "File exceeds the 10 MB limit.",
    checkFieldsToast: "Please check the highlighted fields.",
    uploadErrorPrefix: "Failed to upload receipt:",
    updatedToast: "Item updated successfully!",
    createdToast: "Item added to your vault!",
    saveErrorToast: "Failed to save item.",
    validation: {
      groupInvalid: "Select a valid group",
      nameMin: "Enter the product name (min. 2 characters)",
      purchaseDateInvalid: "Enter a valid purchase date",
      warrantyInvalid: "Enter a valid warranty duration",
      priceInvalid: "Price paid cannot be negative",
      maintenanceInvalid: "Interval must be between 1 and 120 months",
    },
  },
  itemDetail: {
    backToDashboard: "Back to Dashboard",
    purchaseLabel: "Purchased:",
    warrantyDurationUntil: (m, unit) => `Warranty (${m} ${unit}) until`,
    pricePaid: "Price paid",
    purchaseDate: "Purchase date",
    preventiveMaintenance: "Preventive maintenance",
    everyInterval: (m, unit) => `Every ${m} ${unit}`,
    notConfigured: "Not configured",
    nextMaintenance: "Next maintenance",
    notesHeading: "Notes",
    receiptHeading: "Receipt / Invoice",
    noReceiptTitle: "No receipt attached",
    noReceiptHint: 'Click "Edit" to upload a photo or PDF.',
    receiptFallbackName: "Receipt file",
    timelineHeading: "Maintenance timeline",
    registerMaintenance: "Log maintenance",
    noMaintenanceTitle: "No maintenance logged yet",
    noMaintenanceHint:
      "When you log a maintenance event, the next preventive date is recalculated automatically.",
    deleteLogTitle: "Delete record",
    confirmDeleteItem: (name) =>
      `Are you sure you want to delete "${name}"? This action cannot be undone.`,
    itemDeletedToast: "Item deleted from vault.",
    deleteItemErrorToast: "Failed to delete item.",
    confirmDeleteLog: "Remove this record from the maintenance history?",
    logDeletedToast: "Maintenance record removed.",
    deleteLogErrorToast: "Failed to remove maintenance record.",
    notFoundTitle: "Item not found",
    notFoundDesc:
      "This item may have been deleted or you are not a member of its group.",
  },
  maintenanceForm: {
    title: "Log maintenance",
    descriptionLabel: "Maintenance description *",
    descriptionPlaceholder: "e.g. Filter cleaning, oil change, annual checkup",
    performedAtLabel: "Date performed *",
    costLabel: (sym) => `Cost (${sym})`,
    costPlaceholder: "Optional",
    notesLabel: "Notes / Technician",
    notesPlaceholder: "Replaced parts, service shop, technician contact...",
    recalculatedPreview: (date, m, unit) =>
      `Next preventive maintenance will be recalculated to ${date} (every ${m} ${unit}).`,
    saveButton: "Save maintenance",
    invalidDataToast: "Please check the entered details.",
    savedWithNextToast: (date) =>
      `Maintenance logged! Next scheduled for ${date}.`,
    savedToast: "Maintenance logged to history!",
    saveErrorToast: "Failed to log maintenance.",
  },
  groups: {
    title: "Groups & Teams",
    subtitle:
      "Share warranties and receipts with your home, family, or office.",
    createHeading: "Create new group",
    namePlaceholder: "e.g. Home, Office, Apartment",
    descPlaceholder: "Optional description",
    createButton: "Create group",
    joinHeading: "Join with invite code",
    joinHint:
      "Ask the group owner for the 8-character invite code and paste it below.",
    codePlaceholder: "E.G. A1B2C3D4",
    joinButton: "Join group",
    yourGroups: (c) => `Your groups (${c})`,
    inviteCodeLabel: "Invite code",
    copied: "Copied",
    copyCode: "Copy code",
    deleteGroupTitle: "Delete group",
    leaveGroupTitle: "Leave group",
    createdToast: (name) => `Group "${name}" created successfully!`,
    createErrorToast: "Failed to create group.",
    invalidCodeToast: "Enter a valid invite code.",
    joinedToast: (name) => `You joined "${name}"!`,
    joinErrorToast: "Invalid or expired invite code.",
    copiedToast: "Invite code copied!",
    copyErrorToast: "Could not copy invite code.",
    confirmDeleteGroup: (name) =>
      `Delete group "${name}"? All items and receipts in this group will also be deleted.`,
    confirmLeaveGroup: (name) => `Leave group "${name}"?`,
    deletedToast: "Group deleted.",
    leftToast: "You left the group.",
    updateErrorToast: "Failed to update group.",
  },
};

const es: Dictionary = {
  appName: "Bóveda de Garantías",
  nav: {
    dashboard: "Panel",
    groups: "Grupos",
    signOut: "Salir",
    signOutTitle: "Cerrar sesión",
    signedOutToast: "Sesión cerrada.",
    toggleTheme: "Cambiar tema",
    language: "Idioma",
  },
  categories: {
    electronics: "Electrónicos",
    appliances: "Electrodomésticos",
    vehicles: "Vehículos",
    other: "Otros",
  },
  roles: {
    owner: "Propietario",
    admin: "Administrador",
    member: "Miembro",
  },
  warranty: {
    status: {
      active: "Activa",
      expiring: "Por vencer",
      expired: "Vencida",
    },
  },
  maintenance: {
    overdue: (rel) => `Mantenimiento atrasado (${rel})`,
    scheduled: (rel) => `Mantenimiento ${rel.toLowerCase()}`,
  },
  relative: {
    today: "Hoy",
    tomorrow: "Mañana",
    yesterday: "Ayer",
    inDays: (d) => `En ${d} días`,
    daysAgo: (d) => `Hace ${d} días`,
  },
  common: {
    cancel: "Cancelar",
    close: "Cerrar",
    edit: "Editar",
    delete: "Eliminar",
    open: "Abrir",
    download: "Descargar",
    monthSingular: "mes",
    monthPlural: "meses",
    sessionExpired: "Sesión expirada. Inicia sesión nuevamente.",
    genericError: "Ocurrió un error inesperado.",
  },
  setup: {
    title: "Configura Supabase para comenzar",
    descriptionPrefix:
      "Las variables de entorno de Supabase aún no están configuradas. Sigue estos pasos para activar",
    descriptionSuffix: ":",
    step1Title: "1. Crea el archivo .env.local",
    step1Body:
      "Copia .env.example a .env.local y completa NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    step2Title: "2. Ejecuta el schema SQL",
    step2Body:
      "Ejecuta el contenido de supabase/schema.sql en el SQL Editor de tu proyecto Supabase y reinicia el servidor.",
  },
  login: {
    tagline:
      "Tus facturas, garantías y mantenimientos preventivos en un solo lugar.",
    signInTab: "Iniciar sesión",
    signUpTab: "Crear cuenta",
    fullNameLabel: "Nombre completo",
    fullNamePlaceholder: "Ej: María García",
    emailLabel: "Correo electrónico",
    emailPlaceholder: "tu@ejemplo.com",
    passwordLabel: "Contraseña",
    passwordPlaceholder: "Mínimo 6 caracteres",
    signInButton: "Entrar a la Bóveda",
    signUpButton: "Crear cuenta gratis",
    orContinueWith: "o continúa con",
    googleButton: "Continuar con Google",
    welcomeBackToast: "¡Bienvenido de nuevo!",
    accountCreatedToast: "¡Cuenta creada con éxito!",
    checkEmailToast:
      "¡Registro completado! Revisa tu correo para confirmar la cuenta.",
    authErrorToast: "Error de autenticación.",
    googleErrorToast: "No se pudo iniciar sesión con Google.",
  },
  dashboard: {
    title: "Panel principal",
    subtitle:
      "Controla tus garantías, facturas y mantenimientos preventivos.",
    newItem: "Nuevo Artículo",
    allGroups: "Todos los grupos",
    manageGroups: "Gestionar grupos",
    totalItemsCard: "Artículos registrados",
    registeredValue: "Valor total registrado:",
    expiringCard: "Garantías por vencer (30d)",
    expiredCount: (c) =>
      `${c} ${c === 1 ? "garantía vencida" : "garantías vencidas"}`,
    noExpired: "Sin garantías vencidas",
    maintenanceCard: "Próximos mantenimientos",
    overdueCount: (c) => `${c} ${c === 1 ? "atrasado" : "atrasados"}`,
    next30Days: "En los próximos 30 días",
    searchPlaceholder: "Buscar por producto, marca, modelo o notas...",
    allStatuses: "Todos los estados",
    statusActive: "Garantía activa",
    statusExpiring: "Por vencer",
    statusExpired: "Vencida",
    allCategories: "Todas las categorías",
    emptyVaultTitle: "Tu bóveda aún está vacía",
    emptyVaultDesc:
      "Registra tu primer bien duradero, adjunta la factura y no vuelvas a perder una garantía.",
    emptyFilterTitle: "No se encontraron artículos con estos filtros",
    emptyFilterDesc: "Intenta limpiar la búsqueda o elegir otra categoría.",
    registerFirstItem: "Registrar primer artículo",
    noBrandModel: "Sin marca/modelo",
    untilDate: (d) => `Hasta ${d}`,
    receiptAttachedTitle: "Factura adjunta",
  },
  itemForm: {
    editTitle: "Editar artículo registrado",
    createTitle: "Nuevo artículo en la bóveda",
    subtitle:
      "Registra los datos de garantía, mantenimiento y adjunta la factura.",
    groupLabel: "Grupo / Bóveda *",
    categoryLabel: "Categoría *",
    nameLabel: "Nombre del producto *",
    namePlaceholder: "Ej: Refrigerador Frost Free",
    brandLabel: "Marca / Modelo",
    brandPlaceholder: "Ej: LG InstaView",
    purchaseDateLabel: "Fecha de compra *",
    priceLabel: (sym) => `Valor pagado (${sym})`,
    warrantyMonthsLabel: "Duración de la garantía (meses) *",
    maintenanceIntervalLabel: "Mantenimiento preventivo (meses)",
    maintenancePlaceholder: "Opcional (ej: 6)",
    maintenanceHint:
      "Déjalo vacío si el artículo no requiere revisión periódica.",
    warrantyUntilPreview: "Garantía hasta",
    nextMaintenancePreview: "Próximo mantenimiento:",
    receiptLabel: "Factura / Recibo (Foto o PDF, máx. 10 MB)",
    receiptAttachedFallback: "Factura adjunta",
    replaceReceipt: "Reemplazar",
    removeReceiptTitle: "Quitar archivo",
    uploadPrompt: "Haz clic para adjuntar foto o PDF de la factura",
    notesLabel: "Observaciones",
    notesPlaceholder:
      "Número de serie, tienda, detalles de garantía extendida...",
    saveChanges: "Guardar cambios",
    createButton: "Registrar artículo",
    invalidFormatToast: "Formato inválido. Sube JPG, PNG, WEBP o PDF.",
    fileTooLargeToast: "El archivo supera el límite de 10 MB.",
    checkFieldsToast: "Revisa los campos resaltados.",
    uploadErrorPrefix: "Error al subir la factura:",
    updatedToast: "¡Artículo actualizado con éxito!",
    createdToast: "¡Artículo guardado en la bóveda!",
    saveErrorToast: "Error al guardar el artículo.",
    validation: {
      groupInvalid: "Selecciona un grupo válido",
      nameMin: "Ingresa el nombre del producto (mínimo 2 caracteres)",
      purchaseDateInvalid: "Ingresa una fecha de compra válida",
      warrantyInvalid: "Ingresa una duración de garantía válida",
      priceInvalid: "El valor pagado no puede ser negativo",
      maintenanceInvalid: "El intervalo debe estar entre 1 y 120 meses",
    },
  },
  itemDetail: {
    backToDashboard: "Volver al Panel",
    purchaseLabel: "Compra:",
    warrantyDurationUntil: (m, unit) => `Garantía (${m} ${unit}) hasta`,
    pricePaid: "Valor pagado",
    purchaseDate: "Fecha de compra",
    preventiveMaintenance: "Mantenimiento preventivo",
    everyInterval: (m, unit) => `Cada ${m} ${unit}`,
    notConfigured: "No configurado",
    nextMaintenance: "Próximo mantenimiento",
    notesHeading: "Observaciones",
    receiptHeading: "Factura / Recibo",
    noReceiptTitle: "Ninguna factura adjunta",
    noReceiptHint: 'Haz clic en "Editar" para subir una foto o PDF.',
    receiptFallbackName: "Archivo de factura",
    timelineHeading: "Historial de mantenimientos",
    registerMaintenance: "Registrar mantenimiento",
    noMaintenanceTitle: "Sin mantenimientos registrados",
    noMaintenanceHint:
      "Al registrar un mantenimiento, la próxima fecha preventiva se recalcula automáticamente.",
    deleteLogTitle: "Eliminar registro",
    confirmDeleteItem: (name) =>
      `¿Seguro que deseas eliminar "${name}"? Esta acción no se puede deshacer.`,
    itemDeletedToast: "Artículo eliminado de la bóveda.",
    deleteItemErrorToast: "Error al eliminar el artículo.",
    confirmDeleteLog: "¿Eliminar este registro del historial de mantenimientos?",
    logDeletedToast: "Registro de mantenimiento eliminado.",
    deleteLogErrorToast: "Error al eliminar el mantenimiento.",
    notFoundTitle: "Artículo no encontrado",
    notFoundDesc:
      "Este bien pudo haber sido eliminado o no perteneces a su grupo.",
  },
  maintenanceForm: {
    title: "Registrar mantenimiento",
    descriptionLabel: "Descripción del mantenimiento *",
    descriptionPlaceholder:
      "Ej: Limpieza de filtro, cambio de aceite, revisión anual",
    performedAtLabel: "Fecha realizada *",
    costLabel: (sym) => `Costo (${sym})`,
    costPlaceholder: "Opcional",
    notesLabel: "Observaciones / Técnico",
    notesPlaceholder: "Piezas cambiadas, taller, contacto del técnico...",
    recalculatedPreview: (date, m, unit) =>
      `El próximo mantenimiento preventivo se recalculará para el ${date} (intervalo de ${m} ${unit}).`,
    saveButton: "Guardar mantenimiento",
    invalidDataToast: "Revisa los datos ingresados.",
    savedWithNextToast: (date) =>
      `¡Mantenimiento registrado! Próximo previsto para ${date}.`,
    savedToast: "¡Mantenimiento registrado en el historial!",
    saveErrorToast: "Error al registrar el mantenimiento.",
  },
  groups: {
    title: "Grupos y Equipos",
    subtitle:
      "Comparte garantías y facturas con tu casa, familia u oficina.",
    createHeading: "Crear nuevo grupo",
    namePlaceholder: "Ej: Casa, Oficina, Departamento",
    descPlaceholder: "Descripción opcional",
    createButton: "Crear grupo",
    joinHeading: "Unirse con código de invitación",
    joinHint:
      "Pide el código de 8 caracteres al creador del grupo y pégalo abajo.",
    codePlaceholder: "EJ: A1B2C3D4",
    joinButton: "Unirse al grupo",
    yourGroups: (c) => `Tus grupos (${c})`,
    inviteCodeLabel: "Código de invitación",
    copied: "Copiado",
    copyCode: "Copiar código",
    deleteGroupTitle: "Eliminar grupo",
    leaveGroupTitle: "Salir del grupo",
    createdToast: (name) => `¡Grupo "${name}" creado con éxito!`,
    createErrorToast: "Error al crear el grupo.",
    invalidCodeToast: "Ingresa un código de invitación válido.",
    joinedToast: (name) => `¡Te uniste al grupo "${name}"!`,
    joinErrorToast: "Código de invitación inválido o expirado.",
    copiedToast: "¡Código de invitación copiado!",
    copyErrorToast: "No se pudo copiar el código.",
    confirmDeleteGroup: (name) =>
      `¿Eliminar el grupo "${name}"? Todos los artículos y facturas de este grupo también se eliminarán.`,
    confirmLeaveGroup: (name) => `¿Salir del grupo "${name}"?`,
    deletedToast: "Grupo eliminado.",
    leftToast: "Saliste del grupo.",
    updateErrorToast: "Error al actualizar el grupo.",
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = { pt, en, es };
