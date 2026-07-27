const mongoose = require('mongoose');
const Attribute = require('../models/attribute.model');

const runAttributeMigration = async () => {
  try {
    const result = await mongoose.connection.db.collection('attributes').updateMany(
      { type: { $exists: true } },
      { $unset: { type: "" } }
    );

    if (result.modifiedCount > 0) {
      console.log(`Migrated ${result.modifiedCount} legacy Attribute documents.`);
    } else {
      console.log('Attribute migration not required.');
    }
  } catch (error) {
    console.error('Error running attribute migration:', error);
  }
};

module.exports = {
  runAttributeMigration,
};
