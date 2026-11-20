import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import { createTenderDocument, ensureTenderIndexes } from './models/Tender.js';

dotenv.config();

const demoTenders = [
  {
    id: 'demo-website-development-maintenance',
    title: 'Website Development and Maintenance',
    department: 'Department of Information Technology',
    category: 'IT Services',
    description: 'Demo tender for website development and maintenance services.',
    location: 'Punjab',
    estimatedValue: 500000,
    closingDate: new Date('2027-01-30'),
    requirements: ['Web development experience', 'Valid business registration'],
    sourceUrl: 'https://eprocure.gov.in/',
    sourceType: 'demo'
  },
  {
    id: 'demo-office-furniture-supply',
    title: 'Supply of Office Furniture',
    department: 'Government Education Department',
    category: 'Furniture',
    description: 'Demo tender for supplying office furniture.',
    location: 'Delhi',
    estimatedValue: 800000,
    closingDate: new Date('2027-02-15'),
    requirements: ['Furniture supply experience', 'Quality certification'],
    sourceUrl: 'https://eprocure.gov.in/',
    sourceType: 'demo'
  },
  {
    id: 'demo-electrical-equipment-supply',
    title: 'Electrical Equipment Supply',
    department: 'Public Works Department',
    category: 'Electrical',
    description: 'Demo tender for supplying electrical equipment.',
    location: 'Punjab',
    estimatedValue: 650000,
    closingDate: new Date('2027-02-20'),
    requirements: ['Electrical equipment supply experience'],
    sourceUrl: 'https://eprocure.gov.in/',
    sourceType: 'demo'
  }
];

const seedTenders = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required. Set it in server/.env before seeding.');
  }

  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const database = client.db(process.env.MONGODB_DB_NAME || 'government_tender');
    const collection = database.collection('tenders');

    await ensureTenderIndexes(collection);

    const operations = demoTenders.map(({ id, ...demoTender }) => {
      const { createdAt, ...fields } = createTenderDocument(demoTender);
      return {
        updateOne: {
          filter: { id },
          update: {
            $set: { ...fields, id, seedKey: id },
            $setOnInsert: { createdAt }
          },
          upsert: true
        }
      };
    });

    await collection.bulkWrite(operations, { ordered: true });
    console.log(`Seeded ${demoTenders.length} clearly labeled demo tenders.`);
  } finally {
    await client.close();
  }
};

seedTenders().catch((error) => {
  console.error('Unable to seed demo tenders:', error.message);
  process.exitCode = 1;
});
