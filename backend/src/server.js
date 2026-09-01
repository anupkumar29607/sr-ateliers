import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const app = express();
const db = new PrismaClient();

const PORT = Number(process.env.PORT || 5000);

const FRONTEND_URLS = (
  process.env.FRONTEND_URL || 'http://localhost:5173'
)
  .split(',')
  .map(x => x.trim())
  .filter(Boolean);

const WHATSAPP_NUMBER = (
  process.env.WHATSAPP_NUMBER || ''
).replace(/\D/g, '');

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error(
    'JWT_SECRET must be at least 32 characters.'
  );
}

if (!WHATSAPP_NUMBER) {
  console.warn(
    'WHATSAPP_NUMBER is not configured; checkout links will not be generated.'
  );
}

app.set('trust proxy', 1);

app.use(helmet());

app.use(
  cors({
    origin: FRONTEND_URLS,
    credentials: false
  })
);

app.use(
  express.json({
    limit: '100kb'
  })
);

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api', publicLimiter);

const sign = user =>
  jwt.sign(
    {
      id: user.id,
      role: user.role,
      email: user.email
    },
    JWT_SECRET,
    {
      expiresIn: '1d'
    }
  );

const auth = (req, res, next) => {
  try {
    const header = req.headers.authorization || '';

    if (!header.startsWith('Bearer ')) {
      throw new Error('Missing token');
    }

    req.user = jwt.verify(
      header.slice(7),
      JWT_SECRET
    );

    next();
  } catch {
    res.status(401).json({
      message: 'Unauthorized'
    });
  }
};

const admin = (req, res, next) =>
  req.user?.role === 'ADMIN'
    ? next()
    : res.status(403).json({
      message: 'Admin only'
    });

const publicUser = user => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  address: user.address || '',
  role: user.role
});

const normalizeEmail = email =>
  String(email || '')
    .trim()
    .toLowerCase();

const authSchema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(8).max(128)
});

const registerSchema = authSchema.extend({
  name: z.string().trim().min(2).max(100)
});

const orderSchema = z.object({
  name: z.string().trim().min(2).max(100),

  phone: z
    .string()
    .regex(/^\d{10}$/),

  address: z
    .string()
    .trim()
    .min(8)
    .max(500),

  city: z
    .string()
    .trim()
    .min(2)
    .max(100),

  pincode: z
    .string()
    .regex(/^\d{6}$/),

  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        size: z.string().min(1).max(30),
        quantity: z
          .number()
          .int()
          .min(1)
          .max(20)
      })
    )
    .min(1)
    .max(50)
});

/* ---------------------------------------
   HEALTH
--------------------------------------- */

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'sr-ateliers-api'
  });
});

/* ---------------------------------------
   PRODUCTS
--------------------------------------- */

app.get(
  '/api/products',
  async (req, res, next) => {
    try {
      const category =
        typeof req.query.category === 'string'
          ? req.query.category
          : 'All';

      const q =
        typeof req.query.q === 'string'
          ? req.query.q.trim()
          : '';

      const sort =
        typeof req.query.sort === 'string'
          ? req.query.sort
          : 'featured';

      const products =
        await db.product.findMany({
          where: {
            active: true,

            ...(category !== 'All'
              ? {
                category
              }
              : {}),

            ...(q
              ? {
                OR: [
                  {
                    name: {
                      contains: q,
                      mode: 'insensitive'
                    }
                  },
                  {
                    description: {
                      contains: q,
                      mode: 'insensitive'
                    }
                  }
                ]
              }
              : {})
          },

          orderBy: {
            createdAt: 'desc'
          }
        });

      if (sort === 'low') {
        products.sort(
          (a, b) => a.price - b.price
        );
      }

      if (sort === 'high') {
        products.sort(
          (a, b) => b.price - a.price
        );
      }

      res.json(products);
    } catch (error) {
      next(error);
    }
  }
);

app.get(
  '/api/products/:slug',
  async (req, res, next) => {
    try {
      const product =
        await db.product.findUnique({
          where: {
            slug: req.params.slug
          }
        });

      if (!product) {
        return res.status(404).json({
          message: 'Product not found'
        });
      }

      res.json(product);
    } catch (error) {
      next(error);
    }
  }
);

/* ---------------------------------------
   REGISTER
--------------------------------------- */

app.post(
  '/api/auth/register',
  authLimiter,
  async (req, res, next) => {
    try {
      const parsed =
        registerSchema.safeParse({
          ...req.body,
          email: normalizeEmail(
            req.body?.email
          )
        });

      if (!parsed.success) {
        return res.status(400).json({
          message:
            'Please provide a valid name, email and password (minimum 8 characters).'
        });
      }

      const {
        name,
        email,
        password
      } = parsed.data;

      const exists =
        await db.user.findUnique({
          where: {
            email
          }
        });

      if (exists) {
        return res.status(409).json({
          message: 'Email already registered.'
        });
      }

      const passwordHash =
        await bcrypt.hash(password, 12);

      const user =
        await db.user.create({
          data: {
            name,
            email,
            passwordHash
          }
        });

      res.status(201).json({
        token: sign(user),
        user: publicUser(user)
      });
    } catch (error) {
      next(error);
    }
  }
);

/* ---------------------------------------
   LOGIN
--------------------------------------- */

app.post(
  '/api/auth/login',
  authLimiter,
  async (req, res, next) => {
    try {
      const parsed = authSchema.safeParse({
        ...req.body,
        email: normalizeEmail(req.body?.email)
      });

      if (!parsed.success) {
        return res.status(400).json({
          message:
            'Please provide a valid email and password (minimum 8 characters).'
        });
      }

      const {
        email,
        password
      } = parsed.data;

      const user =
        await db.user.findUnique({
          where: {
            email
          }
        });

      if (
        !user ||
        !(await bcrypt.compare(
          password,
          user.passwordHash
        ))
      ) {
        return res.status(401).json({
          message: 'Invalid email or password.'
        });
      }

      res.json({
        token: sign(user),
        user: publicUser(user)
      });
    } catch (error) {
      next(error);
    }
  }
);
/* ---------------------------------------
   CURRENT USER
--------------------------------------- */

app.get(
  '/api/me',
  auth,
  async (req, res, next) => {
    try {
      const user =
        await db.user.findUnique({
          where: {
            id: req.user.id
          },

          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            address: true,
            role: true
          }
        });

      if (!user) {
        return res.status(404).json({
          message: 'User not found'
        });
      }

      res.json(user);
    } catch (error) {
      next(error);
    }
  }
);

/* ---------------------------------------
   CREATE ORDER
--------------------------------------- */

app.post(
  '/api/orders',
  auth,
  async (req, res, next) => {
    try {
      const parsed = orderSchema.safeParse(req.body);

      if (!parsed.success) {
        console.error('ORDER VALIDATION ERROR:', parsed.error.flatten());
        console.error('ORDER REQUEST BODY:', req.body);

        return res.status(400).json({
          message: 'Invalid order data.',
          errors: parsed.error.flatten()
        });
      }

      const {
        name,
        phone,
        address,
        city,
        pincode,
        items
      } = parsed.data;

      const ids = [
        ...new Set(
          items.map(
            item => item.productId
          )
        )
      ];

      const products =
        await db.product.findMany({
          where: {
            id: {
              in: ids
            },
            active: true
          }
        });

      if (
        products.length !== ids.length
      ) {
        return res.status(400).json({
          message:
            'One or more products are no longer available.'
        });
      }

      const productMap = new Map(
        products.map(product => [
          product.id,
          product
        ])
      );

      let subtotal = 0;

      const prepared = items.map(item => {
        const product =
          productMap.get(
            item.productId
          );

        const sizes = Array.isArray(
          product.sizes
        )
          ? product.sizes
          : [];

        if (
          sizes.length &&
          !sizes.includes(item.size)
        ) {
          throw new Error(
            `Invalid size for ${product.name}`
          );
        }

        if (
          product.stock <
          item.quantity
        ) {
          throw new Error(
            `${product.name} is out of stock for the requested quantity.`
          );
        }

        subtotal +=
          product.price *
          item.quantity;

        return {
          product,
          size: item.size,
          quantity: item.quantity
        };
      });

      const shipping =
        subtotal >= 2499 ? 0 : 99;

      const total =
        subtotal + shipping;

      /*
       * IMPORTANT:
       * Give Prisma enough time to acquire
       * and complete the transaction.
       */
      const order =
        await db.$transaction(
          async tx => {
            for (
              const item of prepared
            ) {
              const updated =
                await tx.product.updateMany(
                  {
                    where: {
                      id: item.product.id,

                      stock: {
                        gte: item.quantity
                      },

                      active: true
                    },

                    data: {
                      stock: {
                        decrement:
                          item.quantity
                      }
                    }
                  }
                );

              if (
                updated.count !== 1
              ) {
                throw new Error(
                  `${item.product.name} is no longer available in the requested quantity.`
                );
              }
            }

            return tx.order.create({
              data: {
                userId: req.user.id,
                shipping,
                total,
                status: 'PENDING',
                paymentStatus: 'PENDING',
                items: {
                  create: prepared.map(i => ({
                    productId: i.product.id,
                    name: i.product.name,
                    price: i.product.price,
                    quantity: i.quantity,
                    size: i.size
                  }))
                }
              },
              include: {
                items: true
              }
            });

          },
          {
            maxWait: 10000,
            timeout: 15000
          }
        );

      /*
       * Update customer's saved
       * contact/address information
       */
      await db.user.update({
        where: {
          id: req.user.id
        },

        data: {
          name,
          phone,

          address:
            `${address}, ${city} - ${pincode}`
        }
      });

      /*
       * Build WhatsApp order message
       */
      const lines =
        order.items
          .map(
            item =>
              `• ${item.name} | Size: ${item.size} | Qty: ${item.quantity} | ₹${(
                item.price *
                item.quantity
              ).toLocaleString(
                'en-IN'
              )}`
          )
          .join('\n');

      const message =
        `Hello SR Ateliers, I want to confirm my order.\n\n` +
        `Order ID: ${order.id}\n` +
        `Customer: ${name}\n` +
        `Mobile: ${phone}\n` +
        `Address: ${address}, ${city} - ${pincode}\n\n` +
        `Items:\n${lines}\n\n` +
        `Delivery: ${shipping
          ? `₹${shipping}`
          : 'FREE'
        }\n` +
        `Total: ₹${total.toLocaleString(
          'en-IN'
        )}\n\n` +
        `Please confirm availability and payment details.`;

      const whatsappUrl =
        WHATSAPP_NUMBER
          ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
            message
          )}`
          : '';

      console.log(
        'ORDER CREATED:',
        order.id
      );

      console.log(
        'WHATSAPP URL:',
        whatsappUrl
      );

      res.status(201).json({
        ...order,
        whatsappUrl
      });
    } catch (error) {
      next(error);
    }
  }
);

/* ---------------------------------------
   CUSTOMER ORDERS
--------------------------------------- */

app.get(
  '/api/orders',
  auth,
  async (req, res, next) => {
    try {
      const orders =
        await db.order.findMany({
          where: {
            userId: req.user.id
          },

          include: {
            items: true
          },

          orderBy: {
            createdAt: 'desc'
          }
        });

      res.json(orders);
    } catch (error) {
      next(error);
    }
  }
);

/* ---------------------------------------
   ADMIN ORDERS
--------------------------------------- */

app.get(
  '/api/admin/orders',
  auth,
  admin,
  async (req, res, next) => {
    try {
      const orders =
        await db.order.findMany({
          include: {
            user: true,
            items: true
          },

          orderBy: {
            createdAt: 'desc'
          }
        });

      res.json(orders);
    } catch (error) {
      next(error);
    }
  }
);

app.patch(
  '/api/admin/orders/:id',
  auth,
  admin,
  async (req, res, next) => {
    try {
      const status =
        [
          'PENDING',
          'CONFIRMED',
          'SHIPPED',
          'DELIVERED',
          'CANCELLED'
        ].includes(
          req.body?.status
        )
          ? req.body.status
          : undefined;

      const paymentStatus =
        [
          'PENDING',
          'PAID',
          'FAILED',
          'REFUNDED'
        ].includes(
          req.body?.paymentStatus
        )
          ? req.body.paymentStatus
          : undefined;

      if (
        !status &&
        !paymentStatus
      ) {
        return res.status(400).json({
          message:
            'No valid status supplied'
        });
      }

      const order =
        await db.order.update({
          where: {
            id: req.params.id
          },

          data: {
            ...(status
              ? { status }
              : {}),

            ...(paymentStatus
              ? { paymentStatus }
              : {})
          }
        });

      res.json(order);
    } catch (error) {
      next(error);
    }
  }
);

/* ---------------------------------------
   DELETE ADMIN ORDER
--------------------------------------- */

app.delete(
  '/api/admin/orders/:id',
  auth,
  admin,
  async (req, res, next) => {
    try {
      await db.order.delete({
        where: {
          id: req.params.id
        }
      });

      res.status(204).end();
    } catch (error) {
      next(error);
    }
  }
);

/* ---------------------------------------
   ADMIN PRODUCTS
--------------------------------------- */

const productSchema = z.object({
  name: z.string()
    .trim()
    .min(2)
    .max(160),

  slug: z.string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/
    ),

  category: z.string()
    .trim()
    .min(2)
    .max(50),

  subcategory: z.string()
    .trim()
    .max(80)
    .optional()
    .nullable(),

  description: z.string()
    .trim()
    .min(2)
    .max(500),

  details: z.string()
    .trim()
    .max(2000)
    .optional()
    .nullable(),

  price: z.number()
    .int()
    .positive(),

  compareAtPrice: z.number()
    .int()
    .positive()
    .optional()
    .nullable(),

  images: z.array(
    z.string().refine(
      value =>
        /^https?:\/\//.test(value) ||
        value.startsWith('/'),
      'Invalid image URL'
    )
  )
    .min(1)
    .max(8),

  sizes: z.array(
    z.string()
      .min(1)
      .max(30)
  )
    .min(1)
    .max(20),

  stock: z.number()
    .int()
    .min(0),

  active: z.boolean()
    .optional()
});

app.post(
  '/api/admin/products',
  auth,
  admin,
  async (req, res, next) => {
    try {
      const product =
        productSchema.parse(
          req.body
        );

      res.status(201).json(
        await db.product.create({
          data: product
        })
      );
    } catch (error) {
      next(error);
    }
  }
);

app.patch(
  '/api/admin/products/:id',
  auth,
  admin,
  async (req, res, next) => {
    try {
      const product =
        productSchema.partial().parse(
          req.body
        );

      res.json(
        await db.product.update({
          where: {
            id: req.params.id
          },

          data: product
        })
      );
    } catch (error) {
      next(error);
    }
  }
);

app.delete(
  '/api/admin/products/:id',
  auth,
  admin,
  async (req, res, next) => {
    try {
      await db.product.update({
        where: {
          id: req.params.id
        },

        data: {
          active: false
        }
      });

      res.status(204).end();
    } catch (error) {
      next(error);
    }
  }
);

/* ---------------------------------------
   ERROR HANDLER
--------------------------------------- */

app.use(
  (error, req, res, next) => {
    console.error(error);

    if (
      error?.name === 'ZodError'
    ) {
      return res.status(400).json({
        message:
          'Invalid request data.'
      });
    }

    res.status(500).json({
      message:
        process.env.NODE_ENV ===
          'production'
          ? 'Server error.'
          : error?.message ||
          'Server error.'
    });
  }
);

/* ---------------------------------------
   SERVER
--------------------------------------- */

const server = app.listen(
  PORT,
  () =>
    console.log(
      `SR Ateliers API listening on ${PORT}`
    )
);

const shutdown = async signal => {
  console.log(
    `${signal}: shutting down`
  );

  server.close(async () => {
    await db.$disconnect();
    process.exit(0);
  });
};

process.on(
  'SIGTERM',
  () => shutdown('SIGTERM')
);

process.on(
  'SIGINT',
  () => shutdown('SIGINT')
);