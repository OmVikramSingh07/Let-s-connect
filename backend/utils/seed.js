import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Trip from '../models/Trip.js';
import JoinRequest from '../models/JoinRequest.js';
import Message from '../models/Message.js';
import Review from '../models/Review.js';

function daysFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

export const INDIA_TRIPS_SEED = (users) => {
  const [aarav, mira, rohan, ananya, kabir] = users;
  return [
    {
      title: 'Spiti Valley & Key Monastery Loop',
      destination: 'Kaza & Chandratal, Himachal Pradesh',
      summary: 'High-altitude road loop with shared SUV, family homestays, and acclimatization days.',
      description:
        'Driving from Shimla through Kinnaur into Spiti Valley and exiting via Manali. Ideal for travelers comfortable with mountain roads, local homestays, and early starts. Shared cost covers 4x4 SUV, fuel, and twin-share stays.',
      coverImage:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/1000_Year_loop.jpg/1280px-1000_Year_loop.jpg',
      category: 'Road trip',
      season: '3-season',
      startDate: daysFromNow(18),
      endDate: daysFromNow(24),
      budgetEstimate: 15000,
      maxCompanions: 4,
      creator: aarav._id,
      members: [aarav._id, mira._id],
      isNewListing: true,
      tags: ['Himalayas', 'Shared SUV', 'Homestays'],
      itinerary: [
        { day: 1, title: 'Shimla to Kalpa', details: 'Meet at 7 AM, scenic drive along the Sutlej river.' },
        { day: 2, title: 'Kalpa to Tabo', details: 'Cross Nako lake and visit the 1000-year-old Tabo monastery.' },
        { day: 3, title: 'Kaza & Key Monastery', details: 'Acclimatize, visit Kibber and Langza fossil village.' },
        { day: 4, title: 'Chandratal Camp', details: 'Drive over Kunzum Pass and camp near the crescent lake.' },
      ],
    },
    {
      title: 'Leh & Nubra High-Altitude Trail',
      destination: 'Leh, Khardung La & Ulley, Ladakh',
      summary: 'Winter-ready Ladakh circuit with heated homestays, local spotters, and shared 4x4.',
      description:
        'Cold-weather Ladakh culture and mountain valley trip. We stay in warm local Ladakhi kitchens and share 4x4 logistics across Khardung La and Sham Valley.',
      coverImage:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Leh_City_seen_from_Shanti_Stupa.JPG/1280px-Leh_City_seen_from_Shanti_Stupa.JPG',
      category: 'Trekking',
      season: '4-season',
      startDate: daysFromNow(52),
      endDate: daysFromNow(58),
      budgetEstimate: 18000,
      maxCompanions: 3,
      creator: aarav._id,
      members: [aarav._id],
      isNewListing: false,
      tags: ['Ladakh', 'Winter', 'High Altitude'],
      itinerary: [
        { day: 1, title: 'Leh Acclimatization', details: 'Rest, hydration, and Shanti Stupa sunset walk.' },
        { day: 2, title: 'Drive to Sham Valley', details: 'Settle into homestay and explore nearby monasteries.' },
      ],
    },
    {
      title: 'South Goa & Palolem Coastline',
      destination: 'Palolem, Agonda & Cabo de Rama, Goa',
      summary: 'Slow beach backpacking with shared coastal cottages, kayaking, and scooter rentals.',
      description:
        'Skipping crowded clubs for quiet South Goa coves, morning swims at Palolem, cliff sunsets at Cabo de Rama, and local Goan thalis. Splitting a 2-bedroom beach cottage keeps costs super reasonable.',
      coverImage:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Palolem_Beach%2C_South_Goa.jpg/1280px-Palolem_Beach%2C_South_Goa.jpg',
      category: 'Backpacking',
      season: 'All-season',
      startDate: daysFromNow(10),
      endDate: daysFromNow(14),
      budgetEstimate: 6000,
      maxCompanions: 4,
      creator: rohan._id,
      members: [rohan._id],
      isNewListing: true,
      tags: ['Goa', 'Beaches', 'Slow Travel'],
      itinerary: [
        { day: 1, title: 'Arrive Margao & Palolem', details: 'Check into beach huts and evening walk by the bay.' },
        { day: 2, title: 'Butterfly Beach Kayak', details: 'Early morning kayak trip and Agonda sunset.' },
      ],
    },
    {
      title: 'Munnar Tea Hills & Varkala Cliff',
      destination: 'Munnar & Varkala, Kerala',
      summary: 'Western Ghats tea estate drives paired with coastal cliffs in southern Kerala.',
      description:
        'Starting from Kochi up into misty Munnar tea gardens, then heading down to Varkala cliffs for surfing and quiet cafes. Splitting cab hire and homestays.',
      coverImage:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Munnar_Overview.jpg/1280px-Munnar_Overview.jpg',
      category: 'Road trip',
      season: '3-season',
      startDate: daysFromNow(22),
      endDate: daysFromNow(27),
      budgetEstimate: 9000,
      maxCompanions: 4,
      creator: mira._id,
      members: [mira._id],
      isNewListing: true,
      tags: ['Kerala', 'Tea Estates', 'Coast'],
      itinerary: [
        { day: 1, title: 'Kochi to Munnar', details: 'Waterfall stops along the ghat road.' },
        { day: 2, title: 'Kolukkumalai Sunrise', details: 'Early jeep ride to the highest tea estate.' },
      ],
    },
    {
      title: 'Rishikesh Ganga & Foothills Camp',
      destination: 'Rishikesh & Tapovan, Uttarakhand',
      summary: 'Riverside walks, Beatles Ashram, cliff cafes, and weekend rafting by the Ganga.',
      description:
        'An easygoing 4-day Uttarakhand reset from Delhi. Great for remote workers or solo travelers wanting safe trail and rafting partners near Tapovan and Neer Garh waterfall.',
      coverImage:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Trayambakeshwar_Temple_VK.jpg/1280px-Trayambakeshwar_Temple_VK.jpg',
      category: 'Backpacking',
      season: 'All-season',
      startDate: daysFromNow(7),
      endDate: daysFromNow(10),
      budgetEstimate: 5000,
      maxCompanions: 5,
      creator: kabir._id,
      members: [kabir._id, aarav._id],
      isNewListing: false,
      tags: ['Uttarakhand', 'Ganga', 'Weekend'],
      itinerary: [
        { day: 1, title: 'Tapovan Arrival & Ganga Aarti', details: 'Evening walk across Ram Jhula.' },
        { day: 2, title: 'Morning Rafting & Neer Waterfall', details: '16km river stretch and afternoon hike.' },
      ],
    },
    {
      title: 'Jaipur Pink City & Stepwells',
      destination: 'Jaipur & Amer, Rajasthan',
      summary: 'Early morning fort hikes, Panna Meena stepwell, and heritage haveli stay.',
      description:
        'A 4-day architecture and food walk across old Jaipur, Nahargarh sunrise trail, and local block-printing workshops in Sanganer.',
      coverImage:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/1280px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg',
      category: 'Cultural',
      season: 'All-season',
      startDate: daysFromNow(14),
      endDate: daysFromNow(17),
      budgetEstimate: 7000,
      maxCompanions: 4,
      creator: ananya._id,
      members: [ananya._id, mira._id],
      isNewListing: false,
      tags: ['Rajasthan', 'Heritage', 'Photography'],
      itinerary: [
        { day: 1, title: 'Hawa Mahal & Johari Bazaar', details: 'Morning heritage walk and lassi stop.' },
        { day: 2, title: 'Amer Fort & Stepwell', details: 'Sunrise climb and quiet courtyard exploration.' },
      ],
    },
    {
      title: 'Hampi Boulders & Heritage Walk',
      destination: 'Hampi & Anegundi, Karnataka',
      summary: 'Overnight train from Bengaluru, rented bicycles, and sunset atop Matanga Hill.',
      description:
        'Exploring stone temples, Tungabhadra coracle crossings, and boulder-strewn sunsets in Hampi. Looking for 2–3 laid-back companions to share guesthouses and auto rides.',
      coverImage:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Wide_angle_of_Galigopuram_of_Virupaksha_Temple%2C_Hampi_%2804%29_%28cropped%29.jpg/1280px-Wide_angle_of_Galigopuram_of_Virupaksha_Temple%2C_Hampi_%2804%29_%28cropped%29.jpg',
      category: 'Cultural',
      season: 'All-season',
      startDate: daysFromNow(19),
      endDate: daysFromNow(22),
      budgetEstimate: 8000,
      maxCompanions: 4,
      creator: ananya._id,
      members: [ananya._id],
      isNewListing: true,
      tags: ['Karnataka', 'Ruins', 'Cycling'],
      itinerary: [
        { day: 1, title: 'Hospet Arrival & Virupaksha', details: 'Cycle around Hampi Bazaar and Hemakuta Hill.' },
        { day: 2, title: 'Vittala Temple & Sanapur Lake', details: 'Morning stone chariot visit and afternoon swim.' },
      ],
    },
    {
      title: 'Meghalaya Waterfalls & Root Bridges',
      destination: 'Shillong, Nongriat & Dawki, Meghalaya',
      summary: 'Double-decker living root bridge hike, misty canyons, and shared cab across Khasi Hills.',
      description:
        'Exploring Nohkalikai Falls, Nongriat village homestays, and Umngot river in Dawki. Looking for 1 more traveler to split cab and village homestay costs.',
      coverImage:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/NohKaLikai_Falls_V2_Wiki.jpg/1280px-NohKaLikai_Falls_V2_Wiki.jpg',
      category: 'Trekking',
      season: '3-season',
      startDate: daysFromNow(25),
      endDate: daysFromNow(29),
      budgetEstimate: 10000,
      maxCompanions: 2,
      creator: rohan._id,
      members: [rohan._id],
      isNewListing: false,
      tags: ['Northeast', 'Waterfalls', 'Pair'],
      itinerary: [
        { day: 1, title: 'Guwahati to Shillong', details: 'Shared cab pickup from airport at noon.' },
        { day: 2, title: 'Nongriat Descent', details: '3,500 steps down to the living root bridges.' },
      ],
    },
    {
      title: 'Valley of Flowers Alpine Trek',
      destination: 'Govindghat & Ghangaria, Uttarakhand',
      summary: 'High-altitude Himalayan meadow trek with shared tempo traveler from Rishikesh.',
      description:
        'Monsoon-bloom trek into Valley of Flowers National Park and Hemkund Sahib. Steady 10–12km daily walks with simple lodge stays in Ghangaria.',
      coverImage:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Valley_of_flowers_national_park%2C_Uttarakhand%2C_India_03_%28edit%29.jpg/1280px-Valley_of_flowers_national_park%2C_Uttarakhand%2C_India_03_%28edit%29.jpg',
      category: 'Trekking',
      season: '3-season',
      startDate: daysFromNow(32),
      endDate: daysFromNow(37),
      budgetEstimate: 12000,
      maxCompanions: 5,
      creator: kabir._id,
      members: [kabir._id, aarav._id, mira._id],
      isNewListing: false,
      tags: ['Himalayas', 'Trek', 'National Park'],
      itinerary: [
        { day: 1, title: 'Rishikesh to Joshimath', details: 'Early morning drive along Alaknanda river.' },
        { day: 2, title: 'Trek to Ghangaria', details: '13km gradual ascent from Pulna.' },
      ],
    },
    {
      title: 'Udaipur Lakes & Kumbhalgarh',
      destination: 'Udaipur & Aravalli Hills, Rajasthan',
      summary: 'Lake Pichola boat rides, old city rooftops, and a day drive to Kumbhalgarh fort.',
      description:
        'A calm 4-day Rajasthan trip centered around Lake Pichola, Monsoon Palace sunsets, and a shared cab to Kumbhalgarh wall.',
      coverImage:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Udaipur_Lake_India.JPG/1280px-Udaipur_Lake_India.JPG',
      category: 'Cultural',
      season: 'All-season',
      startDate: daysFromNow(16),
      endDate: daysFromNow(19),
      budgetEstimate: 8000,
      maxCompanions: 4,
      creator: mira._id,
      members: [mira._id, ananya._id],
      isNewListing: false,
      tags: ['Udaipur', 'Lakes', 'Forts'],
      itinerary: [
        { day: 1, title: 'Old City & Lake Pichola', details: 'Walk through Gangaur Ghat and rooftop dinner.' },
        { day: 2, title: 'Kumbhalgarh Fort Drive', details: 'Full-day excursion through the Aravallis.' },
      ],
    },
    {
      title: 'Coorg Tadiandamol & Coffee Trails',
      destination: 'Madikeri & Kodagu, Karnataka',
      summary: 'Weekend drive from Bengaluru with Tadiandamol peak hike and coffee estate stay.',
      description:
        'Quick 3-day Western Ghats escape. Splitting fuel from Bengaluru and sharing a wooden cottage inside a quiet coffee plantation near Kakkabe.',
      coverImage:
        'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Tadiandamol_Valley%2C_Western_Ghats.jpg/1280px-Tadiandamol_Valley%2C_Western_Ghats.jpg',
      category: 'Road trip',
      season: '3-season',
      startDate: daysFromNow(11),
      endDate: daysFromNow(13),
      budgetEstimate: 6000,
      maxCompanions: 4,
      creator: kabir._id,
      members: [kabir._id],
      isNewListing: true,
      tags: ['Coorg', 'Weekend', 'Coffee Estate'],
      itinerary: [
        { day: 1, title: 'Bengaluru to Kakkabe', details: '6 AM drive and afternoon plantation walk.' },
        { day: 2, title: 'Tadiandamol Peak Hike', details: 'Morning trek to Kodagu highest peak.' },
      ],
    },
  ];
};

export async function seedData({ clearExisting = true } = {}) {
  if (clearExisting) {
    await Promise.all([
      Review.deleteMany({}),
      Message.deleteMany({}),
      JoinRequest.deleteMany({}),
      Trip.deleteMany({}),
      User.deleteMany({}),
    ]);
  } else {
    const existingTrips = await Trip.countDocuments();
    if (existingTrips > 0) return { skipped: true };
  }

  const users = await User.create([
    {
      name: 'Aarav Mehta',
      email: 'aarav@letsconnect.dev',
      password: 'password123',
      location: 'Bengaluru, India',
      bio: 'Early-morning trail runner and slow traveler. I prefer local buses, quiet guesthouses, and splitting car rentals across mountain passes.',
      travelStyle: 'Trekking',
      languages: ['English', 'Hindi'],
      tripsCompleted: 6,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=240',
    },
    {
      name: 'Mira Kulkarni',
      email: 'mira@letsconnect.dev',
      password: 'password123',
      location: 'Pune, India',
      bio: 'Architect who sketches in cafes and plans multi-day coastal road trips. Always down to share a homestay kitchen and playlist.',
      travelStyle: 'Road trip',
      languages: ['English', 'Marathi', 'Hindi'],
      tripsCompleted: 4,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=240',
    },
    {
      name: 'Rohan Nair',
      email: 'rohan@letsconnect.dev',
      password: 'password123',
      location: 'Kochi, India',
      bio: 'Pack-light backpacker who enjoys coastal trails, overnight trains, and splitting guide fees in the Northeast.',
      travelStyle: 'Backpacking',
      languages: ['English', 'Malayalam', 'Hindi'],
      tripsCompleted: 8,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=240',
    },
    {
      name: 'Ananya Sen',
      email: 'ananya@letsconnect.dev',
      password: 'password123',
      location: 'Kolkata, India',
      bio: 'Food-first cultural traveler. I build calm itineraries with plenty of heritage walks, regional trains, and local markets.',
      travelStyle: 'Cultural',
      languages: ['English', 'Bengali', 'Hindi'],
      tripsCompleted: 5,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=240',
    },
    {
      name: 'Kabir Sharma',
      email: 'kabir@letsconnect.dev',
      password: 'password123',
      location: 'Chandigarh, India',
      bio: 'Weekend camper and landscape photographer. Looking for reliable people to split 4x4 rentals and mountain permits.',
      travelStyle: 'Road trip',
      languages: ['English', 'Hindi', 'Punjabi'],
      tripsCompleted: 3,
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=240',
    },
  ]);

  const [aarav, mira, rohan, ananya, kabir] = users;
  const trips = await Trip.create(INDIA_TRIPS_SEED(users));

  const spiti = trips[0];
  const leh = trips[1];
  const jaipur = trips[5];

  await JoinRequest.create([
    {
      trip: spiti._id,
      requester: kabir._id,
      message: 'Hey Aarav! I have driven mountain passes before and carry a mirrorless kit. Would love to join and split the 4x4.',
      status: 'pending',
    },
    {
      trip: spiti._id,
      requester: ananya._id,
      message: 'Hi! Comfortable with basic homestays and early mornings. Let me know if a seat is still open.',
      status: 'pending',
    },
    {
      trip: leh._id,
      requester: mira._id,
      message: 'Done winter Spiti before—would love to join the Leh circuit!',
      status: 'pending',
    },
  ]);

  await Message.create([
    {
      trip: spiti._id,
      sender: aarav._id,
      text: 'Welcome to the Spiti group chat! I checked with our driver in Shimla—we can start at 7:00 AM sharp.',
    },
    {
      trip: spiti._id,
      sender: mira._id,
      text: 'Awesome, thanks for coordinating! Should we pack thermals for Chandratal nights?',
    },
    {
      trip: jaipur._id,
      sender: ananya._id,
      text: 'Booked the heritage haveli near Bapu Bazaar—super walkable for our morning walks!',
    },
  ]);

  await Review.create([
    {
      trip: spiti._id,
      reviewer: mira._id,
      reviewee: aarav._id,
      rating: 5,
      comment: 'Super organized with route permits and always checked in on everyone during high-altitude stretches.',
    },
    {
      trip: jaipur._id,
      reviewer: mira._id,
      reviewee: ananya._id,
      rating: 5,
      comment: 'Found the best quiet heritage spots and kept the group relaxed.',
    },
  ]);

  console.log(`Seeded ${users.length} travelers, ${trips.length} Indian trips, sample requests, chat messages, and reviews.`);
  return { skipped: false };
}

const isCliRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCliRun) {
  connectDB(process.env.MONGODB_URI, { allowFallback: false })
    .then(() => seedData({ clearExisting: true }))
    .then(() => disconnectDB())
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
