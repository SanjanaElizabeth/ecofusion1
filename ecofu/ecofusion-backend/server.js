// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Schemas
const WasteSchema = new mongoose.Schema({
  _id: String,
  category: String,
  impact: String,
  disposal: String
});

const CraftSchema = new mongoose.Schema({
  _id: String,
  idea: String,
  steps: [String],
  tools: [String],
  arModelUrl: String
});

const Waste = mongoose.model('Waste', WasteSchema);
const Craft = mongoose.model('Craft', CraftSchema);

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'EcoFusion API is running!' });
});

// Get waste data by ID
app.get('/api/waste/:id', async (req, res) => {
  try {
    const waste = await Waste.findById(req.params.id);
    if (!waste) {
      return res.status(404).json({ error: 'Waste type not found' });
    }
    res.json(waste);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get craft data by ID
app.get('/api/craft/:id', async (req, res) => {
  try {
    const craft = await Craft.findById(req.params.id);
    if (!craft) {
      return res.status(404).json({ error: 'Craft not found' });
    }
    res.json(craft);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all waste types
app.get('/api/waste', async (req, res) => {
  try {
    const wasteItems = await Waste.find();
    res.json(wasteItems);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all crafts
app.get('/api/craft', async (req, res) => {
  try {
    const crafts = await Craft.find();
    res.json(crafts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Seed database with sample data
const seedDatabase = async () => {
  try {
    // Clear existing data
    await Waste.deleteMany({});
    await Craft.deleteMany({});

    // Waste data
    const wasteData = [
      {
        _id: 'plastic_bottle',
        category: 'PET Plastic',
        impact: 'Takes 450 years to decompose, creates microplastics in oceans, releases toxins when burned.',
        disposal: 'Rinse thoroughly and recycle in designated plastic bins. Remove caps and labels when possible.'
      },
      {
        _id: 'cardboard',
        category: 'Recyclable Paper',
        impact: 'Produces methane gas in landfills. Recycling saves 17 trees per ton of cardboard.',
        disposal: 'Flatten boxes, remove tape/staples, and place in paper recycling. Compost if uncoated.'
      },
      {
        _id: 'tin_can',
        category: 'Aluminum/Steel',
        impact: 'Mining aluminum destroys habitats. Takes 80-200 years to decompose in landfills.',
        disposal: 'Remove labels, rinse clean, and recycle in metal collection bins.'
      },
      {
        _id: 'glass_jar',
        category: 'Glass Container',
        impact: 'Takes over 1 million years to decompose but is 100% recyclable indefinitely.',
        disposal: 'Remove lids and metal rings, rinse thoroughly, recycle in glass-specific bins.'
      },
      {
        _id: 'paper',
        category: 'Paper Waste',
        impact: 'Biodegradable but creates methane in landfills. Deforestation for new paper production.',
        disposal: 'Separate by type (newspaper, office paper), ensure clean and dry before recycling.'
      }
    ];

    // Craft data with hosted 3D models
    const craftData = [
      {
        _id: 'plastic_bottle',
        idea: 'Self-Watering Plant Pot',
        steps: [
          'Cut the bottle in half horizontally',
          'Invert the top half and place inside bottom half',
          'Thread a string through the bottle cap into water',
          'Fill with soil and plant your seedlings',
          'Add water to the bottom reservoir'
        ],
        tools: ['scissors', 'string', 'soil', 'plants'],
        arModelUrl: 'https://modelviewer.dev/shared-assets/models/bottle.glb'
      },
      {
        _id: 'cardboard',
        category: 'Smartphone Stand',
        idea: 'Adjustable Phone Stand',
        steps: [
          'Cut cardboard into rectangular base and back support',
          'Create slots for angle adjustment',
          'Fold back support at desired angle',
          'Assemble pieces using slots',
          'Decorate with paint or wrapping paper'
        ],
        tools: ['box cutter', 'ruler', 'pencil', 'paint'],
        arModelUrl: 'https://modelviewer.dev/shared-assets/models/Chair.glb'
      },
     {
  _id: 'tin_can',
  idea: 'Herb Garden Planter',
  steps: [
    'Clean the can thoroughly and remove labels',
    'Drill 3-4 drainage holes in the bottom',
    'Paint the outside with rust-resistant paint',
    'Add small stones for drainage',
    'Fill with potting soil and plant herbs'
  ],
  tools: ['drill', 'paint', 'stones', 'soil'],
  arModelUrl: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb' // temp replacement
}
,
      {
        _id: 'glass_jar',
        idea: 'Solar-Powered Mason Jar Light',
        steps: [
          'Clean jar and remove any adhesive residue',
          'Create hole in lid for solar light fixture',
          'Insert solar LED string lights through hole',
          'Seal around the hole with silicone',
          'Charge in sunlight and enjoy ambient lighting'
        ],
        tools: ['solar LED lights', 'drill bit', 'silicone sealant'],
        arModelUrl: 'https://modelviewer.dev/shared-assets/models/Lantern.glb'
      },
      {
        _id: 'paper',
        idea: 'Origami Desk Organizer',
        steps: [
          'Cut paper into uniform squares',
          'Follow origami box folding pattern',
          'Create multiple boxes of different sizes',
          'Arrange in a wooden tray or on desk',
          'Use for organizing pens, clips, and small items'
        ],
        tools: ['ruler', 'scissors', 'bone folder'],
        arModelUrl: 'https://modelviewer.dev/shared-assets/models/DeskOrganizer.glb'
      }
    ];

    // Insert data
    await Waste.insertMany(wasteData);
    await Craft.insertMany(craftData);

    console.log('✅ Database seeded successfully with sample data');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
};

// Connect to MongoDB and start server
const startServer = async () => {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/ecofusion';
    await mongoose.connect(mongoUri);

    
    console.log('✅ Connected to MongoDB');
    
    // Seed database
    await seedDatabase();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 API endpoints:`);
      console.log(`   GET /api/waste/:id - Get waste info`);
      console.log(`   GET /api/craft/:id - Get craft info`);
    });
  } catch (error) {
    console.error('❌ Error starting server:', error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await mongoose.connection.close();
  process.exit(0);
});

startServer();