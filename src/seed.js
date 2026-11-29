const { Role, User, Category, Product } = require('./models');

const img = (id) => `https://images.unsplash.com/${id}?w=800&q=80`;

const CATEGORIES = [
  { nombre: 'Laptops', descripcion: 'Computadoras portátiles para trabajo, estudio y gaming' },
  { nombre: 'Periféricos', descripcion: 'Mouse, teclados y accesorios para tu PC' },
  { nombre: 'Monitores', descripcion: 'Pantallas para oficina, diseño y gaming' },
  { nombre: 'Audio', descripcion: 'Audífonos, parlantes y accesorios de sonido' },
  { nombre: 'Wearables', descripcion: 'Smartwatches y dispositivos vestibles' }
];

// Reglas para asignar categoría e imagen a productos existentes según su nombre
const RULES = [
  { keywords: ['laptop'], category: 'Laptops', image: img('photo-1496181133206-80ce9b88a853') },
  { keywords: ['mouse'], category: 'Periféricos', image: img('photo-1527864550417-7fd91fc51a46') },
  { keywords: ['teclado'], category: 'Periféricos', image: img('photo-1587829741301-dc798b83add3') },
  { keywords: ['monitor'], category: 'Monitores', image: img('photo-1527443224154-c4a3942d3acf') },
  { keywords: ['audifonos'], category: 'Audio', image: img('photo-1505740420928-5e560c06d30e') },
  { keywords: ['smartwatch'], category: 'Wearables', image: img('photo-1523275335684-37898b6baf30') }
];

// Productos extra para completar el catálogo (mínimo 8)
const EXTRA_PRODUCTS = [
  {
    nombre: 'Laptop Apple MacBook Air M2',
    precio: 4999.0,
    descripcion: 'Chip M2, 8GB RAM, 256GB SSD, pantalla Liquid Retina de 13.6"',
    category: 'Laptops',
    imageUrl: img('photo-1517336714731-489689fd1ca8')
  },
  {
    nombre: 'Smartwatch Samsung Galaxy Watch 6',
    precio: 1099.0,
    descripcion: 'Monitoreo de salud, GPS y pantalla AMOLED de 44mm',
    category: 'Wearables',
    imageUrl: img('photo-1546868871-7041f2a55e12')
  },
  {
    nombre: 'Audífonos inalámbricos Apple AirPods Pro',
    precio: 999.0,
    descripcion: 'Cancelación activa de ruido y audio espacial',
    category: 'Audio',
    imageUrl: img('photo-1590658268037-6bf12165a8df')
  },
  {
    nombre: 'Parlante Bluetooth JBL Flip 6',
    precio: 449.0,
    descripcion: 'Resistente al agua IP67, 12 horas de batería',
    category: 'Audio',
    imageUrl: img('photo-1608043152269-423dbba4e7e1')
  },
  {
    nombre: 'Monitor LG UltraWide 29"',
    precio: 999.0,
    descripcion: 'Panel IPS 2560x1080, ideal para multitarea',
    category: 'Monitores',
    imageUrl: img('photo-1585792180666-f7347c490ee2')
  }
];

const normalize = (text) =>
  String(text || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const USERS = [
  { nombre: 'Administrador', email: 'admin@marketplace.com', password: 'Admin123!', role: 'ADMIN' },
  { nombre: 'Cliente Demo', email: 'cliente@marketplace.com', password: 'Cliente123!', role: 'CUSTOMER' }
];

// Nota: se evita findOrCreate porque abre una transacción interna que puede
// quedar en rollback; se usa findOne + create.

const seedRoles = async () => {
  for (const nombre of ['CUSTOMER', 'ADMIN']) {
    const existe = await Role.findOne({ where: { nombre } });
    if (!existe) {
      await Role.create({ nombre });
      console.log(`Rol creado: ${nombre}`);
    }
  }
};

const seedUsers = async () => {
  for (const u of USERS) {
    try {
      const role = await Role.findOne({ where: { nombre: u.role } });
      if (!role) {
        console.error(`Seed: no existe el rol ${u.role}, se omite ${u.email}`);
        continue;
      }

      const existe = await User.findOne({ where: { email: u.email } });
      if (!existe) {
        // El password se envía en texto plano: el hook beforeSave de User lo hashea
        await User.create({
          nombre: u.nombre,
          email: u.email,
          password: u.password,
          roleId: role.id
        });
        console.log(`Usuario creado: ${u.email}`);
      }
    } catch (error) {
      console.error(`Seed: error al crear el usuario ${u.email}:`, error.message);
    }
  }
};

const seedCategories = async () => {
  for (const c of CATEGORIES) {
    const existe = await Category.findOne({ where: { nombre: c.nombre } });
    if (!existe) {
      await Category.create({ nombre: c.nombre, descripcion: c.descripcion });
      console.log(`Categoría creada: ${c.nombre}`);
    }
  }
};

const getCategoriesByName = async () => {
  const all = await Category.findAll();
  return Object.fromEntries(all.map((c) => [c.nombre, c]));
};

const seedProductCategories = async () => {
  const categories = await getCategoriesByName();
  const products = await Product.findAll();

  for (const product of products) {
    const name = normalize(product.nombre);
    const rule = RULES.find((r) => r.keywords.some((k) => name.includes(k)));
    if (!rule) continue;

    const changes = {};
    if (!product.categoryId && categories[rule.category]) {
      changes.categoryId = categories[rule.category].id;
    }
    if (!product.imageUrl) changes.imageUrl = rule.image;
    if (Object.keys(changes).length) await product.update(changes);
  }
};

const seedExtraProducts = async () => {
  const categories = await getCategoriesByName();
  let count = await Product.count();

  for (const p of EXTRA_PRODUCTS) {
    if (count >= 8) break;
    const existe = await Product.findOne({ where: { nombre: p.nombre } });
    if (existe) continue;

    await Product.create({
      nombre: p.nombre,
      precio: p.precio,
      descripcion: p.descripcion,
      categoryId: categories[p.category] ? categories[p.category].id : null,
      imageUrl: p.imageUrl
    });
    count++;
    console.log(`Producto creado: ${p.nombre}`);
  }
};

const runStep = async (label, fn) => {
  try {
    await fn();
  } catch (error) {
    console.error(`Seed: error en "${label}":`, error.message);
  }
};

const seed = async () => {
  // El orden importa: roles antes que usuarios, categorías antes que productos
  await runStep('roles', seedRoles);
  await runStep('usuarios', seedUsers);
  await runStep('categorías', seedCategories);
  await runStep('categorías de productos', seedProductCategories);
  await runStep('productos extra', seedExtraProducts);
  console.log('Seed completado');
};

module.exports = seed;
