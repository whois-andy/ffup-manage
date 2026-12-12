import { createContext, useContext, useState, type ReactNode } from 'react'

const sq = {
  appName: 'FFUP Manage',
  email: 'Email',
  password: 'Fjalëkalimi',
  fullName: 'Emri i plotë',
  signIn: 'Hyr',
  signOut: 'Dil',
  wrongLogin: 'Email ose fjalëkalim i gabuar.',
  notActive: 'Llogaria jote nuk është aktive. Fol me adminin.',
  noAccountHint: 'Nuk ke llogari? Llogaritë i krijon vetëm pronari i sistemit.',
  loading: 'Duke u ngarkuar…',
  error: 'Diçka shkoi keq. Provo përsëri.',
  save: 'Ruaj',
  saving: 'Duke ruajtur…',
  cancel: 'Anulo',
  close: 'Mbyll',
  delete: 'Fshij',
  edit: 'Ndrysho',
  yes: 'Po',
  search: 'Kërko…',
  all: 'Të gjitha',
  none: 'Asnjë',
  total: 'Gjithsej',

  navSell: 'Shit',
  navDashboard: 'Paneli',
  navProducts: 'Produktet',
  navSales: 'Shitjet',
  navPurchases: 'Blerjet',
  navEmployees: 'Punëtorët',
  navAccount: 'Llogaria',

  outOfStock: "S'ka në stok",
  sell: 'Shit',
  quantity: 'Sasia',
  confirmSale: 'Regjistro shitjen',
  sold: 'U shit ✓',
  errOutOfStock: 'Nuk ka mjaftueshëm në stok.',
  mySales: 'Shitjet e mia (24 orët e fundit)',
  noSalesYet: 'Ende asnjë shitje.',
  cancelSaleConfirm: 'Ta anuloj këtë shitje? Stoku kthehet mbrapsht.',
  noProducts: "Ende s'ka produkte. Admini i shton te Produktet.",
  price: 'Çmimi',

  today: 'Sot',
  week: '7 ditë',
  month: 'Ky muaj',
  allTime: 'Gjithsej',
  revenue: 'Të ardhurat',
  profit: 'Fitimi',
  spent: 'Shpenzuar për stok',
  unitsSold: 'Copë të shitura',
  stockLeft: 'Stoku i mbetur',
  stockValueCost: 'Vlera e stokut (me çmim blerje)',
  stockValueRetail: 'Vlera e stokut (me çmim shitje)',
  lowStock: 'Produkte me stok të ulët',
  topProducts: 'Më të shiturat',
  byEmployee: 'Sipas punëtorit',
  pieces: 'copë',
  stockNow: 'Stoku tani',

  addProduct: 'Shto produkt',
  editProduct: 'Ndrysho produktin',
  name: 'Emri / modeli',
  flavor: 'Shija',
  category: 'Lloji',
  categories: 'Llojet e vape-ve',
  newCategory: 'Lloj i ri (p.sh. Elf Bar 600)',
  addCategory: 'Shto llojin',
  deleteCategoryConfirm: 'Ta fshij këtë lloj? Produktet mbeten, por pa lloj.',
  purchasePrice: 'Çmimi i blerjes',
  sellingPrice: 'Çmimi i shitjes',
  profitPerUnit: 'Fitimi për copë',
  stock: 'Stoku',
  initialStock: 'Stoku fillestar (regjistrohet si blerje)',
  stockCorrection: 'Korrigjim i stokut (pa u regjistruar si blerje)',
  lowStockAt: 'Paralajmëro kur stoku bie në',
  image: 'Fotoja',
  imageUrl: 'Link i fotos',
  uploadImage: 'Ngarko foto',
  uploading: 'Duke ngarkuar…',
  archive: 'Arkivo',
  unarchive: 'Riaktivizo',
  archived: 'Arkivuar',
  showArchived: 'Shfaq të arkivuarat',
  restock: 'Shto stok',
  restockTitle: 'Shto stok (blerje e re)',
  unitCost: 'Çmimi i blerjes për copë',
  note: 'Shënim (opsional)',
  deleteProductConfirm: 'Ta fshij përgjithmonë këtë produkt?',
  productHasHistory: 'Ky produkt ka shitje ose blerje, ndaj nuk fshihet. Arkivoje në vend të kësaj.',
  requiredName: 'Shkruaj emrin.',
  badPrice: 'Shkruaj çmime të sakta (p.sh. 7,50).',
  badQuantity: 'Shkruaj një sasi të saktë.',
  low: 'pak',

  date: 'Data',
  product: 'Produkti',
  employee: 'Punëtori',
  cost: 'Kosto',
  deleteSaleConfirm: 'Ta fshij këtë shitje? Stoku kthehet mbrapsht.',
  noSales: "S'ka shitje në këtë periudhë.",
  noPurchases: "S'ka blerje në këtë periudhë.",
  deletePurchaseConfirm: 'Ta fshij këtë blerje? Stoku zbritet.',
  errStockAlreadySold: 'Kjo sasi është shitur tashmë, ndaj blerja nuk fshihet.',

  role: 'Roli',
  roleAdmin: 'Admin',
  roleEmployee: 'Punëtor',
  active: 'Aktiv',
  inactive: 'Joaktiv',
  deactivate: 'Çaktivizo',
  activate: 'Aktivizo',
  you: 'ti',
  alreadyExists: 'Ekziston tashmë.',
  passwordTooShort: 'Fjalëkalimi duhet të ketë të paktën 8 shenja.',
  errLastAdmin: 'Duhet të mbetet të paktën një admin aktiv.',
  accountsByOwner: 'Llogari të reja krijon vetëm pronari i sistemit. Këtu mund t’i riemërtosh, t’u ndryshosh rolin ose t’i çaktivizosh.',

  changePassword: 'Ndrysho fjalëkalimin',
  newPassword: 'Fjalëkalimi i ri',
  passwordChanged: 'Fjalëkalimi u ndryshua.',
  language: 'Gjuha',
  installHint: 'Këshillë: në telefon, “Shto në ekranin kryesor” që ta hapësh si aplikacion.',
}

export type Strings = typeof sq
export type Lang = 'fr' | 'sq' | 'en'

export const LANGUAGES: [Lang, string][] = [
  ['fr', 'Français'],
  ['sq', 'Shqip'],
  ['en', 'English'],
]

const en: Strings = {
  appName: 'FFUP Manage',
  email: 'Email',
  password: 'Password',
  fullName: 'Full name',
  signIn: 'Sign in',
  signOut: 'Sign out',
  wrongLogin: 'Wrong email or password.',
  notActive: 'Your account is not active. Talk to the admin.',
  noAccountHint: 'No account? Only the system owner creates accounts.',
  loading: 'Loading…',
  error: 'Something went wrong. Try again.',
  save: 'Save',
  saving: 'Saving…',
  cancel: 'Cancel',
  close: 'Close',
  delete: 'Delete',
  edit: 'Edit',
  yes: 'Yes',
  search: 'Search…',
  all: 'All',
  none: 'None',
  total: 'Total',

  navSell: 'Sell',
  navDashboard: 'Dashboard',
  navProducts: 'Products',
  navSales: 'Sales',
  navPurchases: 'Purchases',
  navEmployees: 'Employees',
  navAccount: 'Account',

  outOfStock: 'Out of stock',
  sell: 'Sell',
  quantity: 'Quantity',
  confirmSale: 'Register sale',
  sold: 'Sold ✓',
  errOutOfStock: 'Not enough in stock.',
  mySales: 'My sales (last 24 hours)',
  noSalesYet: 'No sales yet.',
  cancelSaleConfirm: 'Cancel this sale? The stock goes back.',
  noProducts: 'No products yet. The admin adds them under Products.',
  price: 'Price',

  today: 'Today',
  week: '7 days',
  month: 'This month',
  allTime: 'All time',
  revenue: 'Revenue',
  profit: 'Profit',
  spent: 'Spent on stock',
  unitsSold: 'Units sold',
  stockLeft: 'Stock left',
  stockValueCost: 'Stock value (purchase price)',
  stockValueRetail: 'Stock value (selling price)',
  lowStock: 'Products low on stock',
  topProducts: 'Best sellers',
  byEmployee: 'By employee',
  pieces: 'pcs',
  stockNow: 'Stock right now',

  addProduct: 'Add product',
  editProduct: 'Edit product',
  name: 'Name / model',
  flavor: 'Flavor',
  category: 'Type',
  categories: 'Vape types',
  newCategory: 'New type (e.g. Elf Bar 600)',
  addCategory: 'Add type',
  deleteCategoryConfirm: 'Delete this type? Products stay, without a type.',
  purchasePrice: 'Purchase price',
  sellingPrice: 'Selling price',
  profitPerUnit: 'Profit per unit',
  stock: 'Stock',
  initialStock: 'Starting stock (recorded as a purchase)',
  stockCorrection: 'Stock correction (not recorded as a purchase)',
  lowStockAt: 'Warn when stock drops to',
  image: 'Picture',
  imageUrl: 'Picture link',
  uploadImage: 'Upload picture',
  uploading: 'Uploading…',
  archive: 'Archive',
  unarchive: 'Restore',
  archived: 'Archived',
  showArchived: 'Show archived',
  restock: 'Add stock',
  restockTitle: 'Add stock (new purchase)',
  unitCost: 'Purchase price per unit',
  note: 'Note (optional)',
  deleteProductConfirm: 'Delete this product for good?',
  productHasHistory: 'This product has sales or purchases, so it cannot be deleted. Archive it instead.',
  requiredName: 'Enter a name.',
  badPrice: 'Enter valid prices (e.g. 7.50).',
  badQuantity: 'Enter a valid quantity.',
  low: 'low',

  date: 'Date',
  product: 'Product',
  employee: 'Employee',
  cost: 'Cost',
  deleteSaleConfirm: 'Delete this sale? The stock goes back.',
  noSales: 'No sales in this period.',
  noPurchases: 'No purchases in this period.',
  deletePurchaseConfirm: 'Delete this purchase? The stock is taken back out.',
  errStockAlreadySold: 'That stock has already been sold, so the purchase cannot be deleted.',

  role: 'Role',
  roleAdmin: 'Admin',
  roleEmployee: 'Employee',
  active: 'Active',
  inactive: 'Inactive',
  deactivate: 'Deactivate',
  activate: 'Activate',
  you: 'you',
  alreadyExists: 'That already exists.',
  passwordTooShort: 'The password needs at least 8 characters.',
  errLastAdmin: 'At least one active admin must remain.',
  accountsByOwner: 'Only the system owner creates new accounts. Here you can rename people, change their role or switch them off.',

  changePassword: 'Change password',
  newPassword: 'New password',
  passwordChanged: 'Password changed.',
  language: 'Language',
  installHint: 'Tip: on a phone, use “Add to Home Screen” to open it like an app.',
}

const fr: Strings = {
  appName: 'FFUP Manage',
  email: 'E-mail',
  password: 'Mot de passe',
  fullName: 'Nom complet',
  signIn: 'Se connecter',
  signOut: 'Se déconnecter',
  wrongLogin: 'E-mail ou mot de passe incorrect.',
  notActive: "Ton compte n'est pas actif. Parle à l'administrateur.",
  noAccountHint: 'Pas de compte ? Seul le propriétaire du système crée les comptes.',
  loading: 'Chargement…',
  error: "Une erreur s'est produite. Réessaie.",
  save: 'Enregistrer',
  saving: 'Enregistrement…',
  cancel: 'Annuler',
  close: 'Fermer',
  delete: 'Supprimer',
  edit: 'Modifier',
  yes: 'Oui',
  search: 'Rechercher…',
  all: 'Tous',
  none: 'Aucun',
  total: 'Total',

  navSell: 'Vendre',
  navDashboard: 'Tableau de bord',
  navProducts: 'Produits',
  navSales: 'Ventes',
  navPurchases: 'Achats',
  navEmployees: 'Employés',
  navAccount: 'Compte',

  outOfStock: 'Rupture de stock',
  sell: 'Vendre',
  quantity: 'Quantité',
  confirmSale: 'Enregistrer la vente',
  sold: 'Vendu ✓',
  errOutOfStock: 'Pas assez de stock.',
  mySales: 'Mes ventes (dernières 24 h)',
  noSalesYet: 'Aucune vente pour le moment.',
  cancelSaleConfirm: 'Annuler cette vente ? Le stock est remis.',
  noProducts: "Pas encore de produits. L'administrateur les ajoute dans Produits.",
  price: 'Prix',

  today: "Aujourd'hui",
  week: '7 jours',
  month: 'Ce mois-ci',
  allTime: 'Depuis le début',
  revenue: "Chiffre d'affaires",
  profit: 'Bénéfice',
  spent: 'Dépensé en stock',
  unitsSold: 'Unités vendues',
  stockLeft: 'Stock restant',
  stockValueCost: "Valeur du stock (prix d'achat)",
  stockValueRetail: 'Valeur du stock (prix de vente)',
  lowStock: 'Produits en stock faible',
  topProducts: 'Meilleures ventes',
  byEmployee: 'Par employé',
  pieces: 'pcs',
  stockNow: 'Stock actuel',

  addProduct: 'Ajouter un produit',
  editProduct: 'Modifier le produit',
  name: 'Nom / modèle',
  flavor: 'Saveur',
  category: 'Type',
  categories: 'Types de puffs',
  newCategory: 'Nouveau type (ex. JNR 18K)',
  addCategory: 'Ajouter le type',
  deleteCategoryConfirm: 'Supprimer ce type ? Les produits restent, sans type.',
  purchasePrice: "Prix d'achat",
  sellingPrice: 'Prix de vente',
  profitPerUnit: 'Bénéfice par unité',
  stock: 'Stock',
  initialStock: 'Stock de départ (enregistré comme achat)',
  stockCorrection: 'Correction du stock (non enregistrée comme achat)',
  lowStockAt: 'Alerte quand le stock descend à',
  image: 'Photo',
  imageUrl: 'Lien de la photo',
  uploadImage: 'Importer une photo',
  uploading: 'Importation…',
  archive: 'Archiver',
  unarchive: 'Réactiver',
  archived: 'Archivé',
  showArchived: 'Afficher les archivés',
  restock: 'Ajouter du stock',
  restockTitle: 'Ajouter du stock (nouvel achat)',
  unitCost: "Prix d'achat par unité",
  note: 'Note (facultatif)',
  deleteProductConfirm: 'Supprimer définitivement ce produit ?',
  productHasHistory: 'Ce produit a des ventes ou des achats, il ne peut pas être supprimé. Archive-le plutôt.',
  requiredName: 'Saisis un nom.',
  badPrice: 'Saisis des prix valides (ex. 7,50).',
  badQuantity: 'Saisis une quantité valide.',
  low: 'faible',

  date: 'Date',
  product: 'Produit',
  employee: 'Employé',
  cost: 'Coût',
  deleteSaleConfirm: 'Supprimer cette vente ? Le stock est remis.',
  noSales: 'Aucune vente sur cette période.',
  noPurchases: 'Aucun achat sur cette période.',
  deletePurchaseConfirm: 'Supprimer cet achat ? Le stock est retiré.',
  errStockAlreadySold: "Ce stock a déjà été vendu, l'achat ne peut pas être supprimé.",

  role: 'Rôle',
  roleAdmin: 'Admin',
  roleEmployee: 'Employé',
  active: 'Actif',
  inactive: 'Inactif',
  deactivate: 'Désactiver',
  activate: 'Activer',
  you: 'toi',
  alreadyExists: 'Existe déjà.',
  passwordTooShort: 'Le mot de passe doit contenir au moins 8 caractères.',
  errLastAdmin: 'Il doit rester au moins un administrateur actif.',
  accountsByOwner: 'Seul le propriétaire du système crée les nouveaux comptes. Ici tu peux renommer, changer le rôle ou désactiver.',

  changePassword: 'Changer le mot de passe',
  newPassword: 'Nouveau mot de passe',
  passwordChanged: 'Mot de passe changé.',
  language: 'Langue',
  installHint: "Astuce : sur un téléphone, « Ajouter à l'écran d'accueil » pour l'ouvrir comme une application.",
}

const dictionaries: Record<Lang, Strings> = { fr, sq, en }

interface I18n {
  t: Strings
  lang: Lang
  setLang: (lang: Lang) => void
}

const I18nContext = createContext<I18n>({ t: fr, lang: 'fr', setLang: () => {} })

function storedLang(): Lang {
  try {
    const saved = localStorage.getItem('ffup-lang')
    return saved === 'sq' || saved === 'en' ? saved : 'fr'
  } catch {
    return 'fr'
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(storedLang)
  const setLang = (next: Lang) => {
    setLangState(next)
    try {
      localStorage.setItem('ffup-lang', next)
    } catch {
      /* storage blocked: keep it for this visit only */
    }
  }
  document.documentElement.lang = lang
  return <I18nContext.Provider value={{ t: dictionaries[lang], lang, setLang }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  return useContext(I18nContext)
}

/** Turns a database/auth error into a sentence for the user. */
export function errorText(t: Strings, err: unknown): string {
  const msg = err instanceof Error ? err.message : typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : String(err)
  if (msg.includes('OUT_OF_STOCK')) return t.errOutOfStock
  if (msg.includes('BAD_QUANTITY')) return t.badQuantity
  if (msg.includes('BAD_PRICE')) return t.badPrice
  if (msg.includes('LAST_ADMIN')) return t.errLastAdmin
  if (msg.includes('STOCK_ALREADY_SOLD')) return t.errStockAlreadySold
  if (msg.includes('Invalid login credentials')) return t.wrongLogin
  if (msg.includes('duplicate key')) return t.alreadyExists
  if (msg.toLowerCase().includes('password should be') || msg.toLowerCase().includes('weak')) return t.passwordTooShort
  if (msg.includes('violates foreign key')) return t.productHasHistory
  return `${t.error} (${msg})`
}
