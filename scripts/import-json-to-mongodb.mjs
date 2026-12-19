import { loadEnvConfig } from '@next/env';
import { MongoClient } from 'mongodb';
import fs from 'node:fs';
import path from 'node:path';

loadEnvConfig(process.cwd());

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error('Set MONGODB_URI in .env.local before importing data.');
}

const sourcePath = path.join(process.cwd(), 'data', 'store.json');
if (!fs.existsSync(sourcePath)) {
  throw new Error(`Existing JSON store was not found at ${sourcePath}.`);
}

const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
for (const collectionName of ['staff', 'patients', 'reports']) {
  if (!Array.isArray(source[collectionName])) {
    throw new Error(`The JSON store has an invalid "${collectionName}" list.`);
  }
}

const client = new MongoClient(uri);

try {
  await client.connect();
  const database = client.db(process.env.MONGODB_DB || 'carereport');

  await database.collection('staff').createIndex({ email: 1 }, { unique: true });
  await database.collection('patients').createIndex({
    staffId: 1,
    createdAt: -1,
  });
  await database.collection('reports').createIndex({
    staffId: 1,
    patientId: 1,
    createdAt: -1,
  });

  for (const collectionName of ['staff', 'patients', 'reports']) {
    const rows = source[collectionName].filter((row) => {
      if (collectionName === 'staff') return row?.id !== 'staff-demo-1';
      return row?.staffId !== 'staff-demo-1';
    });
    if (rows.length === 0) {
      console.log(`${collectionName}: no records to import`);
      continue;
    }

    const operations = rows.map((row) => {
      if (!row || typeof row.id !== 'string' || row.id.length === 0) {
        throw new Error(`A record in "${collectionName}" is missing its id.`);
      }

      const { id, ...fields } = row;
      if (collectionName === 'reports') {
        fields.analysis = {
          ...fields.analysis,
          reportDetails: fields.analysis?.reportDetails ?? {
            reportDate: '',
            laboratoryName: '',
            specimenType: '',
            otherObservations: [],
            reviewNotes: [],
          },
        };
      }

      return {
        updateOne: {
          filter: { _id: id },
          update: { $setOnInsert: fields },
          upsert: true,
        },
      };
    });

    const result = await database
      .collection(collectionName)
      .bulkWrite(operations, { ordered: false });
    console.log(
      `${collectionName}: imported ${result.upsertedCount}; kept ${result.matchedCount} existing`,
    );
  }
  console.log('Skipped the built-in demo clinic and its patient/report records.');
} finally {
  await client.close();
}
