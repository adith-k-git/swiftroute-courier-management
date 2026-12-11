import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { connectDB, disconnectDB } from './config/db.js';
import User from './models/User.js';
import Shipment from './models/Shipment.js';
import { calculateCharges, calculateEta } from './utils/pricing.js';

const DEMO_ADMIN = {
  name: 'Aarav Shah',
  email: 'admin@swiftroute.in',
  password: 'admin123',
  phone: '9820000001',
  city: 'Mumbai',
  vehicle: '',
  role: 'admin',
};

const DEMO_AGENTS = [
  {
    name: 'Priya Sharma',
    email: 'priya@swiftroute.in',
    password: 'agent123',
    phone: '9820011001',
    city: 'Mumbai',
    vehicle: 'Bike',
  },
  {
    name: 'Arjun Mehta',
    email: 'arjun@swiftroute.in',
    password: 'agent123',
    phone: '9810022002',
    city: 'New Delhi',
    vehicle: 'Delivery Van',
  },
  {
    name: 'Neha Kapoor',
    email: 'neha@swiftroute.in',
    password: 'agent123',
    phone: '9800033003',
    city: 'Bengaluru',
    vehicle: 'Bike',
  },
  {
    name: 'Ravi Iyer',
    email: 'ravi@swiftroute.in',
    password: 'agent123',
    phone: '9840044004',
    city: 'Chennai',
    vehicle: 'EV Scooter',
  },
];

function at(daysAgo = 0, hours = 10, minutes = 0) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function party(name, phone, line, city, state, pincode, email = '') {
  return {
    name,
    phone,
    email,
    address: { line, city, state, pincode },
  };
}

function history(status, when, location, note, updatedBy) {
  return { status, location, note, updatedBy, at: when };
}

function buildShipments(agents) {
  const [priya, arjun, neha, ravi] = agents;

  const rows = [
    {
      trackingId: 'SR-261211-8X4K',
      service: 'Standard',
      status: 'Booked',
      assignedAgent: null,
      sender: party(
        'Rohan Verma',
        '9820011223',
        '14 Marine Drive, Churchgate',
        'Mumbai',
        'Maharashtra',
        '400020',
        'rohan@example.com'
      ),
      receiver: party(
        'Ananya Deshmukh',
        '9876543210',
        '22 FC Road, Shivajinagar',
        'Pune',
        'Maharashtra',
        '411005'
      ),
      parcel: {
        type: 'Document',
        weight: 0.5,
        description: 'Signed contract documents',
        declaredValue: 0,
      },
      createdAt: at(0, 10, 20),
      eta: calculateEta('Standard', at(0, 10, 20)),
      history: [
        history('Booked', at(0, 10, 20), 'Mumbai', 'Booking confirmed for standard delivery.', 'Customer'),
      ],
    },
    {
      trackingId: 'SR-261211-3H7D',
      service: 'Express',
      status: 'Booked',
      assignedAgent: null,
      sender: party(
        'Kavya Reddy',
        '9880012345',
        '402, 12th Main, Indiranagar',
        'Bengaluru',
        'Karnataka',
        '560038'
      ),
      receiver: party(
        'Suresh Kumar',
        '9840098765',
        '18 Pondy Bazaar, T Nagar',
        'Chennai',
        'Tamil Nadu',
        '600017'
      ),
      parcel: {
        type: 'Fragile',
        weight: 1.8,
        description: 'Handcrafted ceramic decor',
        declaredValue: 3200,
      },
      createdAt: at(0, 11, 40),
      eta: calculateEta('Express', at(0, 11, 40)),
      history: [
        history('Booked', at(0, 11, 40), 'Bengaluru', 'Booking confirmed for express delivery.', 'Customer'),
      ],
    },
    {
      trackingId: 'SR-261210-2M9Q',
      service: 'Express',
      status: 'Dispatched',
      assignedAgent: priya._id,
      sender: party(
        'Meera Joshi',
        '9867001122',
        '7 Hill Road, Bandra West',
        'Mumbai',
        'Maharashtra',
        '400050'
      ),
      receiver: party(
        'Aditya Rao',
        '9845011223',
        '221, 5th Block, Koramangala',
        'Bengaluru',
        'Karnataka',
        '560034'
      ),
      parcel: {
        type: 'Electronics',
        weight: 2.4,
        description: 'Wireless noise-cancelling headphones',
        declaredValue: 6500,
      },
      createdAt: at(1, 9, 10),
      eta: calculateEta('Express', at(1, 9, 10)),
      history: [
        history('Booked', at(1, 9, 10), 'Mumbai', 'Booking confirmed for express delivery.', 'Customer'),
        history(
          'Dispatched',
          at(1, 15, 30),
          'Mumbai',
          'Parcel picked up from the sender and dispatched.',
          'Aarav Shah (Admin)'
        ),
      ],
    },
    {
      trackingId: 'SR-261210-6P1S',
      service: 'Standard',
      status: 'Dispatched',
      assignedAgent: ravi._id,
      sender: party(
        'Lakshmi Narayanan',
        '9841122334',
        '5, Pycrofts Garden Road',
        'Chennai',
        'Tamil Nadu',
        '600006'
      ),
      receiver: party(
        'Gokul Prasad',
        '9842233445',
        '88 DB Road, RS Puram',
        'Coimbatore',
        'Tamil Nadu',
        '641002'
      ),
      parcel: {
        type: 'Parcel',
        weight: 3.1,
        description: 'Cotton textiles and garments',
        declaredValue: 2800,
      },
      createdAt: at(1, 8, 45),
      eta: calculateEta('Standard', at(1, 8, 45)),
      history: [
        history('Booked', at(1, 8, 45), 'Chennai', 'Booking confirmed for standard delivery.', 'Customer'),
        history(
          'Dispatched',
          at(1, 16, 0),
          'Chennai',
          'Parcel picked up and moved to the Chennai hub.',
          'Aarav Shah (Admin)'
        ),
      ],
    },
    {
      trackingId: 'SR-261211-5B2R',
      service: 'Same Day',
      status: 'Out for Delivery',
      assignedAgent: arjun._id,
      sender: party(
        'Ishaan Malhotra',
        '9811122334',
        '31 Hauz Khas Village',
        'New Delhi',
        'Delhi',
        '110016'
      ),
      receiver: party(
        'Tara Bhatia',
        '9811223344',
        'B-14, Sector 18',
        'Noida',
        'Uttar Pradesh',
        '201301'
      ),
      parcel: {
        type: 'Parcel',
        weight: 1.2,
        description: 'Books and stationery',
        declaredValue: 1400,
      },
      createdAt: at(0, 8, 20),
      eta: calculateEta('Same Day', at(0, 8, 20)),
      history: [
        history('Booked', at(0, 8, 20), 'New Delhi', 'Booking confirmed for same-day delivery.', 'Customer'),
        history(
          'Dispatched',
          at(0, 10, 5),
          'New Delhi',
          'Parcel picked up from the sender.',
          'Aarav Shah (Admin)'
        ),
        history(
          'Out for Delivery',
          at(0, 12, 30),
          'Noida',
          'Arrived at the destination hub and assigned to the delivery rider.',
          'Arjun Mehta (Agent)'
        ),
      ],
    },
    {
      trackingId: 'SR-261210-9F4T',
      service: 'Standard',
      status: 'Out for Delivery',
      assignedAgent: neha._id,
      sender: party(
        'Nikhil Menon',
        '9845567890',
        '12 Palm Meadows, Whitefield',
        'Bengaluru',
        'Karnataka',
        '560066'
      ),
      receiver: party(
        'Shreya Hegde',
        '9846678901',
        '4th Main, Vijayanagar',
        'Mysuru',
        'Karnataka',
        '570017'
      ),
      parcel: {
        type: 'Parcel',
        weight: 2.1,
        description: 'Ethnic wear — two pieces',
        declaredValue: 2600,
      },
      createdAt: at(1, 9, 0),
      eta: calculateEta('Standard', at(1, 9, 0)),
      history: [
        history('Booked', at(1, 9, 0), 'Bengaluru', 'Booking confirmed for standard delivery.', 'Customer'),
        history(
          'Dispatched',
          at(1, 13, 0),
          'Bengaluru',
          'Parcel picked up and dispatched from the origin hub.',
          'Aarav Shah (Admin)'
        ),
        history(
          'Out for Delivery',
          at(0, 8, 30),
          'Mysuru',
          'Out for delivery with the local delivery agent.',
          'Neha Kapoor (Agent)'
        ),
      ],
    },
    {
      trackingId: 'SR-261209-7T3N',
      service: 'Standard',
      status: 'Delivered',
      assignedAgent: neha._id,
      sender: party(
        'Vikram Shetty',
        '9847789012',
        '9 Richmond Road',
        'Bengaluru',
        'Karnataka',
        '560025'
      ),
      receiver: party(
        'Pooja Naik',
        '9880011445',
        '77 Vidyanagar',
        'Hubballi',
        'Karnataka',
        '580021'
      ),
      parcel: {
        type: 'Parcel',
        weight: 3.2,
        description: 'Competitive exam books',
        declaredValue: 1800,
      },
      createdAt: at(2, 9, 15),
      eta: at(0, 18, 0),
      deliveredAt: at(0, 10, 20),
      history: [
        history('Booked', at(2, 9, 15), 'Bengaluru', 'Booking confirmed for standard delivery.', 'Customer'),
        history('Dispatched', at(2, 14, 0), 'Bengaluru', 'Parcel dispatched from the origin hub.', 'Aarav Shah (Admin)'),
        history(
          'Out for Delivery',
          at(0, 7, 45),
          'Hubballi',
          'Out for delivery with the local agent.',
          'Neha Kapoor (Agent)'
        ),
        history(
          'Delivered',
          at(0, 10, 20),
          'Hubballi',
          'Delivered to the recipient. Signature collected.',
          'Neha Kapoor (Agent)'
        ),
      ],
      feedback: null,
    },
    {
      trackingId: 'SR-261208-5R8W',
      service: 'Express',
      status: 'Delivered',
      assignedAgent: neha._id,
      sender: party(
        'Anil Rao',
        '9849900112',
        '56 Indiranagar 100ft Road',
        'Bengaluru',
        'Karnataka',
        '560038'
      ),
      receiver: party(
        'Deepa Shetty',
        '9880022334',
        '11 Gokulam 3rd Stage',
        'Mysuru',
        'Karnataka',
        '570002'
      ),
      parcel: {
        type: 'Fragile',
        weight: 1.4,
        description: 'Glass tableware set',
        declaredValue: 4200,
      },
      createdAt: at(3, 10, 0),
      eta: at(1, 18, 0),
      deliveredAt: at(1, 12, 15),
      history: [
        history('Booked', at(3, 10, 0), 'Bengaluru', 'Booking confirmed for express delivery.', 'Customer'),
        history('Dispatched', at(3, 16, 10), 'Bengaluru', 'Parcel dispatched from the origin hub.', 'Aarav Shah (Admin)'),
        history(
          'Out for Delivery',
          at(1, 8, 10),
          'Mysuru',
          'Out for delivery with the local agent.',
          'Neha Kapoor (Agent)'
        ),
        history(
          'Delivered',
          at(1, 12, 15),
          'Mysuru',
          'Handed over to the recipient in good condition.',
          'Neha Kapoor (Agent)'
        ),
      ],
      feedback: { rating: 5, comment: 'Arrived a day early and the packaging was spotless.', createdAt: at(1, 14, 0) },
    },
    {
      trackingId: 'SR-261207-9C2V',
      service: 'Express',
      status: 'Delivered',
      assignedAgent: priya._id,
      sender: party(
        'Sahil Kulkarni',
        '9867700112',
        '203, Lodha Complex, Powai',
        'Mumbai',
        'Maharashtra',
        '400076'
      ),
      receiver: party(
        'Ritika Shah',
        '9876611223',
        '18 Ghodbunder Road',
        'Thane',
        'Maharashtra',
        '400607'
      ),
      parcel: {
        type: 'Electronics',
        weight: 1.1,
        description: 'Smart fitness band',
        declaredValue: 2999,
      },
      createdAt: at(4, 11, 0),
      eta: at(2, 18, 0),
      deliveredAt: at(3, 13, 0),
      history: [
        history('Booked', at(4, 11, 0), 'Mumbai', 'Booking confirmed for express delivery.', 'Customer'),
        history('Dispatched', at(4, 17, 20), 'Mumbai', 'Parcel dispatched from the origin hub.', 'Aarav Shah (Admin)'),
        history(
          'Out for Delivery',
          at(3, 9, 0),
          'Thane',
          'Out for delivery with the local agent.',
          'Priya Sharma (Agent)'
        ),
        history(
          'Delivered',
          at(3, 13, 0),
          'Thane',
          'Delivered to the recipient.',
          'Priya Sharma (Agent)'
        ),
      ],
      feedback: { rating: 4, comment: 'Quick delivery. Could have been packed with less plastic.', createdAt: at(3, 16, 0) },
    },
    {
      trackingId: 'SR-261206-4L6B',
      service: 'Same Day',
      status: 'Delivered',
      assignedAgent: arjun._id,
      sender: party(
        'Naina Kapoor',
        '9812345670',
        '44 Greater Kailash I',
        'New Delhi',
        'Delhi',
        '110048'
      ),
      receiver: party(
        'Kabir Sethi',
        '9813456781',
        'DLF Phase 2, Sector 25',
        'Gurugram',
        'Haryana',
        '122002'
      ),
      parcel: {
        type: 'Document',
        weight: 0.3,
        description: 'Property registration papers',
        declaredValue: 0,
      },
      createdAt: at(5, 9, 30),
      eta: at(5, 21, 0),
      deliveredAt: at(5, 14, 10),
      history: [
        history('Booked', at(5, 9, 30), 'New Delhi', 'Booking confirmed for same-day delivery.', 'Customer'),
        history('Dispatched', at(5, 11, 0), 'New Delhi', 'Parcel picked up from the sender.', 'Aarav Shah (Admin)'),
        history(
          'Out for Delivery',
          at(5, 12, 5),
          'Gurugram',
          'Out for delivery with the local agent.',
          'Arjun Mehta (Agent)'
        ),
        history(
          'Delivered',
          at(5, 14, 10),
          'Gurugram',
          'Delivered to the recipient against signature.',
          'Arjun Mehta (Agent)'
        ),
      ],
      feedback: { rating: 5, comment: 'Same-day delivery saved the day. Excellent communication.', createdAt: at(5, 18, 0) },
    },
    {
      trackingId: 'SR-261205-2Q8P',
      service: 'Express',
      status: 'Delivered',
      assignedAgent: ravi._id,
      sender: party(
        'Divya Krishnan',
        '9843344556',
        '23 Besant Nagar Beach Road',
        'Chennai',
        'Tamil Nadu',
        '600090'
      ),
      receiver: party(
        'Arul Selvam',
        '9844455667',
        '7 Mission Street',
        'Puducherry',
        'Puducherry',
        '605001'
      ),
      parcel: {
        type: 'Other',
        weight: 2.6,
        description: 'Ayurvedic wellness products',
        declaredValue: 2100,
      },
      createdAt: at(6, 10, 15),
      eta: at(4, 18, 0),
      deliveredAt: at(5, 11, 30),
      history: [
        history('Booked', at(6, 10, 15), 'Chennai', 'Booking confirmed for express delivery.', 'Customer'),
        history('Dispatched', at(6, 15, 45), 'Chennai', 'Parcel dispatched from the origin hub.', 'Aarav Shah (Admin)'),
        history(
          'Out for Delivery',
          at(5, 8, 45),
          'Puducherry',
          'Out for delivery with the local agent.',
          'Ravi Iyer (Agent)'
        ),
        history(
          'Delivered',
          at(5, 11, 30),
          'Puducherry',
          'Delivered and signed for by the recipient.',
          'Ravi Iyer (Agent)'
        ),
      ],
      feedback: { rating: 4, comment: 'Good service and careful handling.', createdAt: at(5, 17, 30) },
    },
  ];

  return rows.map((row) => ({
    trackingId: row.trackingId,
    sender: row.sender,
    receiver: row.receiver,
    parcel: row.parcel,
    service: row.service,
    charges: calculateCharges(row.service, row.parcel.weight),
    estimatedDelivery: row.eta,
    status: row.status,
    assignedAgent: row.assignedAgent,
    statusHistory: row.history,
    feedback: row.feedback,
    deliveredAt: row.deliveredAt || null,
    createdAt: row.createdAt,
    updatedAt: row.history[row.history.length - 1]?.at || row.createdAt,
  }));
}

export async function seedDatabase({ force = false } = {}) {
  const admin =
    (await User.findOne({ email: DEMO_ADMIN.email })) ||
    (await User.create({
      name: DEMO_ADMIN.name,
      email: DEMO_ADMIN.email,
      passwordHash: await User.hashPassword(DEMO_ADMIN.password),
      phone: DEMO_ADMIN.phone,
      city: DEMO_ADMIN.city,
      role: 'admin',
    }));

  const agents = [];
  for (const demo of DEMO_AGENTS) {
    let agent = await User.findOne({ email: demo.email });
    if (!agent) {
      agent = await User.create({
        name: demo.name,
        email: demo.email,
        passwordHash: await User.hashPassword(demo.password),
        phone: demo.phone,
        city: demo.city,
        vehicle: demo.vehicle,
        role: 'agent',
      });
    }
    agents.push(agent);
  }

  if (force) {
    await Shipment.deleteMany({});
    console.log('[seed] Cleared existing shipments.');
  }

  const existingShipments = await Shipment.countDocuments();
  if (existingShipments === 0) {
    const shipments = buildShipments(agents);
    await Shipment.insertMany(shipments, { timestamps: false });
    console.log(`[seed] Inserted ${shipments.length} demo shipments.`);
  }

  console.log(`[seed] Admin: ${DEMO_ADMIN.email} / ${DEMO_ADMIN.password}`);
  console.log(`[seed] Agent: ${DEMO_AGENTS[0].email} / ${DEMO_AGENTS[0].password}`);

  return { admin, agents };
}

const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isDirectRun) {
  const force = process.argv.includes('--force');
  connectDB()
    .then(() => seedDatabase({ force }))
    .then(async () => {
      await disconnectDB();
      console.log('[seed] Done.');
      process.exit(0);
    })
    .catch(async (error) => {
      console.error('[seed] Failed:', error);
      await disconnectDB();
      process.exit(1);
    });
}
