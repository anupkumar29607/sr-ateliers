import "dotenv/config";
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import products from '../../frontend/src/data/products.json' with { type:'json' };
const db=new PrismaClient();
const run=async()=>{
 const email=(process.env.ADMIN_EMAIL||'sratliers@gmail.com').trim().toLowerCase();
 const password=process.env.ADMIN_PASSWORD;
 if(!password||password.length<12) throw new Error('Set ADMIN_PASSWORD to a strong password of at least 12 characters before seeding.');
 const passwordHash=await bcrypt.hash(password,12);
 await db.user.upsert({where:{email},update:{name:'SR Ateliers Admin',passwordHash,role:'ADMIN'},create:{name:'SR Ateliers Admin',email,passwordHash,role:'ADMIN'}});
 for(const p of products) await db.product.upsert({where:{slug:p.slug},update:{name:p.name,category:p.category,subcategory:p.subcategory,description:p.description,details:p.details,price:p.price,compareAtPrice:p.compareAtPrice,images:p.images,sizes:p.sizes,stock:p.stock,active:true},create:{slug:p.slug,name:p.name,category:p.category,subcategory:p.subcategory,description:p.description,details:p.details,price:p.price,compareAtPrice:p.compareAtPrice,images:p.images,sizes:p.sizes,stock:p.stock}});
 console.log(`Seeded admin ${email} and ${products.length} products`);
};
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.$disconnect());
