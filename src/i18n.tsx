import { createContext, useContext, useState, type ReactNode } from 'react'

const sq = {
  appName: 'FFUP Manage',
  email: 'Email',
  password: 'Fjalëkalimi',
  fullName: 'Emri i plotë',
  signIn: 'Hyr',
  signOut: 'Dil',
  wrongLogin: 'Email ose fjalëkalim i gabuar.',
  firstSetup: 'Konfigurimi i parë? Krijo llogarinë e adminit',
  firstSetupHint: 'Vetëm llogaria e parë mund të krijohet këtu dhe bëhet Admin. Punëtorët i shton admini.',
  createAdmin: 'Krijo adminin',
  backToLogin: 'Kthehu te hyrja',
  signupNotAllowed: 'Admini ekziston tashmë. Kërkoji adminit të të krijojë llogari.',
  notActive: 'Llogaria jote nuk është aktive. Fol me adminin.',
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

  addEmployee: 'Shto punëtor',
  role: 'Roli',
  roleAdmin: 'Admin',
  roleEmployee: 'Punëtor',
  active: 'Aktiv',
  inactive: 'Joaktiv',
  deactivate: 'Çaktivizo',
  activate: 'Aktivizo',
  you: 'ti',
  employeeCreated: 'Punëtori u krijua. Jepi emailin dhe fjalëkalimin.',
  emailTaken: 'Ky email ka llogari tashmë.',
  alreadyExists: 'Ekziston tashmë.',
  passwordTooShort: 'Fjalëkalimi duhet të ketë të paktën 8 shenja.',
  errLastAdmin: 'Duhet të mbetet të paktën një admin aktiv.',
  employeeEmailHint: 'Mund të jetë çfarëdo email që punëtori e mban mend; nuk dërgohet asnjë mesazh.',

  changePassword: 'Ndrysho fjalëkalimin',
  newPassword: 'Fjalëkalimi i ri',
  passwordChanged: 'Fjalëkalimi u ndryshua.',
  language: 'Gjuha',
  installHint: 'Këshillë: në telefon, “Shto në ekranin kryesor” që ta hapësh si aplikacion.',
}

export type Strings = typeof sq
export type Lang = 'sq' | 'en'

const en: Strings = {
  appName: 'FFUP Manage',
  email: 'Email',
  password: 'Password',
  fullName: 'Full name',
  signIn: 'Sign in',
  signOut: 'Sign out',
  wrongLogin: 'Wrong email or password.',
  firstSetup: 'First setup? Create the admin account',
  firstSetupHint: 'Only the very first account can be created here, and it becomes the Admin. The admin adds employees.',
  createAdmin: 'Create admin',
  backToLogin: 'Back to sign in',
  signupNotAllowed: 'The admin already exists. Ask the admin to create your account.',
  notActive: 'Your account is not active. Talk to the admin.',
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

  addEmployee: 'Add employee',
  role: 'Role',
  roleAdmin: 'Admin',
  roleEmployee: 'Employee',
  active: 'Active',
  inactive: 'Inactive',
  deactivate: 'Deactivate',
  activate: 'Activate',
  you: 'you',
  employeeCreated: 'Employee created. Give them the email and password.',
  emailTaken: 'This email already has an account.',
  alreadyExists: 'That already exists.',
  passwordTooShort: 'The password needs at least 8 characters.',
  errLastAdmin: 'At least one active admin must remain.',
  employeeEmailHint: 'Any email the employee can remember; no message is sent.',

  changePassword: 'Change password',
  newPassword: 'New password',
  passwordChanged: 'Password changed.',
  language: 'Language',
  installHint: 'Tip: on a phone, use “Add to Home Screen” to open it like an app.',
}

const dictionaries: Record<Lang, Strings> = { sq, en }

interface I18n {
  t: Strings
  lang: Lang
  setLang: (lang: Lang) => void
}

const I18nContext = createContext<I18n>({ t: sq, lang: 'sq', setLang: () => {} })

function storedLang(): Lang {
  try {
    return localStorage.getItem('ffup-lang') === 'en' ? 'en' : 'sq'
  } catch {
    return 'sq'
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
  if (msg.includes('SIGNUP_NOT_ALLOWED') || msg.includes('Database error saving new user')) return t.signupNotAllowed
  if (msg.toLowerCase().includes('already registered')) return t.emailTaken
  if (msg.includes('duplicate key')) return t.alreadyExists
  if (msg.toLowerCase().includes('password should be') || msg.toLowerCase().includes('weak')) return t.passwordTooShort
  if (msg.includes('violates foreign key')) return t.productHasHistory
  return `${t.error} (${msg})`
}
