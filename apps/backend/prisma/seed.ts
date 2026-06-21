import { PrismaClient, BadgeSlug } from '@prisma/client';
import { BADGES, DEFAULT_QUOTES } from '@typeverse/shared';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding TypeVerse database...');

  for (const [slug, badge] of Object.entries(BADGES)) {
    await prisma.badge.upsert({
      where: { slug: slug as BadgeSlug },
      create: {
        slug: slug as BadgeSlug,
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
      },
      update: {
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
      },
    });
  }
  console.log('Badges seeded');

  for (const text of DEFAULT_QUOTES) {
    const existing = await prisma.quote.findFirst({ where: { text } });
    if (!existing) {
      await prisma.quote.create({ data: { text, isActive: true } });
    }
  }
  console.log('Quotes seeded');

  const snippets = [
    {
      language: 'javascript',
      title: 'Array Map',
      code: 'const numbers = [1, 2, 3, 4, 5];\nconst doubled = numbers.map(n => n * 2);\nconsole.log(doubled);',
    },
    {
      language: 'python',
      title: 'List Comprehension',
      code: 'numbers = [1, 2, 3, 4, 5]\nsquared = [n ** 2 for n in numbers]\nprint(squared)',
    },
    {
      language: 'java',
      title: 'Hello World',
      code: 'public class HelloWorld {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}',
    },
    {
      language: 'cpp',
      title: 'Vector Sort',
      code: '#include <iostream>\n#include <vector>\n#include <algorithm>\n\nint main() {\n    std::vector<int> nums = {5, 2, 8, 1, 9};\n    std::sort(nums.begin(), nums.end());\n    return 0;\n}',
    },
    {
      language: 'sql',
      title: 'Select Query',
      code: 'SELECT u.name, COUNT(o.id) AS order_count\nFROM users u\nLEFT JOIN orders o ON u.id = o.user_id\nGROUP BY u.id\nORDER BY order_count DESC;',
    },
  ];

  for (const snippet of snippets) {
    const existing = await prisma.programmingSnippet.findFirst({
      where: { language: snippet.language, title: snippet.title },
    });
    if (!existing) {
      await prisma.programmingSnippet.create({ data: { ...snippet, isActive: true } });
    }
  }
  console.log('Programming snippets seeded');

  const storeItems = [
    { name: 'Cyber Grid', description: 'Neon cyberpunk keyboard theme', category: 'keyboard_theme' as const, price: 100 },
    { name: 'Matrix Rain', description: 'Green matrix code effect', category: 'effect' as const, price: 150 },
    { name: 'Golden Frame', description: 'Prestigious profile border', category: 'profile_border' as const, price: 200 },
    { name: 'Speed Demon', description: 'Lightning bolt avatar', category: 'avatar' as const, price: 75 },
    { name: 'Glass Keys', description: 'Glassmorphism keyboard theme', category: 'keyboard_theme' as const, price: 120 },
    { name: 'Confetti Burst', description: 'Celebration confetti effect', category: 'effect' as const, price: 80 },
  ];

  for (const item of storeItems) {
    const existing = await prisma.storeItem.findFirst({ where: { name: item.name } });
    if (!existing) {
      await prisma.storeItem.create({ data: { ...item, isActive: true } });
    }
  }
  console.log('Store items seeded');

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
