import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create users
  const adminHash = await bcrypt.hash("admin1234", 10);
  const userHash = await bcrypt.hash("user1234", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      passwordHash: userHash,
      role: Role.USER,
    },
  });

  console.log("Created users:", { admin: admin.email, user: user.email });

  // Create products
  const products = [
    {
      name: "Wireless Headphones",
      slug: "wireless-headphones",
      description: "High-quality wireless headphones with noise cancellation",
      price: 9900,
      stock: 50,
    },
    {
      name: "Mechanical Keyboard",
      slug: "mechanical-keyboard",
      description: "Tactile mechanical keyboard with RGB lighting",
      price: 14900,
      stock: 30,
    },
    {
      name: "USB-C Hub",
      slug: "usb-c-hub",
      description: "7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader",
      price: 4900,
      stock: 100,
    },
    {
      name: "Webcam HD",
      slug: "webcam-hd",
      description: "1080p webcam with built-in microphone",
      price: 6900,
      stock: 25,
    },
    {
      name: "Desk Lamp LED",
      slug: "desk-lamp-led",
      description: "Adjustable LED desk lamp with USB charging port",
      price: 3500,
      stock: 75,
    },
    {
      name: "Mouse Pad XL",
      slug: "mouse-pad-xl",
      description: "Extra-large mouse pad with non-slip base",
      price: 1500,
      stock: 200,
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: product,
    });
  }

  console.log(`Created ${products.length} products`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
