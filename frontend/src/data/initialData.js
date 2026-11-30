// API base URL - points to Next.js backend, with fallback to local state / mock if offline
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const initialClients = [
  {
    id: "CL-101",
    name: "Meenakshi Sundaram",
    phone: "+91 98765 43210",
    email: "meenakshi.s@gmail.com",
    address: "14/2, Anna Nagar West, Chennai - 600040",
    emergencyContact: "Ramesh (Son) - 98765 11223",
    requiredService: "Patient Care",
    status: "Active",
    registeredDate: "2026-02-10",
    notes: "Post-surgery recovery support needed daily for 6 hours.",
    history: [
      { date: "2026-02-10", action: "Client Registered", notes: "Initial intake completed" },
      { date: "2026-02-12", action: "Service Assigned", notes: "Assigned Staff: Priya S (Nurse)" }
    ]
  },
  {
    id: "CL-102",
    name: "Kavitha Rajendran",
    phone: "+91 94441 55678",
    email: "kavitha.r@yahoo.com",
    address: "88, Gandhinagar 3rd Main Rd, Adyar, Chennai - 600020",
    emergencyContact: "Rajendran (Spouse) - 94441 99887",
    requiredService: "Child Care",
    status: "Active",
    registeredDate: "2026-02-15",
    notes: "Twin care support for working mother, 9 AM to 5 PM.",
    history: [
      { date: "2026-02-15", action: "Client Registered", notes: "Enquiry converted to client" },
      { date: "2026-02-16", action: "Service Assigned", notes: "Assigned Staff: Revathi M" }
    ]
  },
  {
    id: "CL-103",
    name: "Dr. K. Sivasankaran",
    phone: "+91 97890 12345",
    email: "sivasankaran.dr@gmail.com",
    address: "21, North Usman Road, T. Nagar, Chennai - 600017",
    emergencyContact: "Anitha (Daughter) - 97890 88990",
    requiredService: "Cooking",
    status: "Active",
    registeredDate: "2026-02-18",
    notes: "Diabetic diet cooking, strictly vegetarian.",
    history: [
      { date: "2026-02-18", action: "Client Registered", notes: "Registered via office visit" }
    ]
  },
  {
    id: "CL-104",
    name: "Selvaraj Narayanan",
    phone: "+91 91234 56789",
    email: "selvaraj.n@outlook.com",
    address: "4B, Rainbow Apts, Velachery, Chennai - 600042",
    emergencyContact: "Ganesh (Brother) - 91234 44556",
    requiredService: "Home Care",
    status: "Pending",
    registeredDate: "2026-02-22",
    notes: "Elderly companion and home care maintenance assistance.",
    history: [
      { date: "2026-02-22", action: "Client Registered", notes: "Awaiting staff allocation" }
    ]
  }
];

export const initialStaff = [
  {
    id: "ST-01",
    name: "Priya Sundaram",
    role: "Registered Nurse",
    category: "Patient Care",
    phone: "+91 98401 23456",
    email: "priya.care@gmail.com",
    address: "Koyambedu, Chennai",
    experience: "5 years",
    availability: "Assigned",
    currentAssignment: "CL-101 (Meenakshi S)",
    rating: 4.9,
    certifications: ["B.Sc Nursing", "BLS Certified", "Geriatric Care Specialist"]
  },
  {
    id: "ST-02",
    name: "Revathi Manickam",
    role: "Childcare Specialist",
    category: "Child Care",
    phone: "+91 98402 34567",
    email: "revathi.m@gmail.com",
    address: "Thiruvanmiyur, Chennai",
    experience: "4 years",
    availability: "Assigned",
    currentAssignment: "CL-102 (Kavitha R)",
    rating: 4.8,
    certifications: ["Early Childhood Education Diploma", "Pediatric First Aid"]
  },
  {
    id: "ST-03",
    name: "Malarvizhi K",
    role: "Dietary & Nutrition Cook",
    category: "Cooking",
    phone: "+91 98403 45678",
    email: "malar.cook@gmail.com",
    address: "Kodambakkam, Chennai",
    experience: "7 years",
    availability: "Available",
    currentAssignment: "None",
    rating: 4.9,
    certifications: ["Nutritional Cooking", "Food Safety & Hygiene"]
  },
  {
    id: "ST-04",
    name: "Murugan Selvam",
    role: "Elderly & Home Assistant",
    category: "Home Care",
    phone: "+91 98404 56789",
    email: "murugan.care@gmail.com",
    address: "Guindy, Chennai",
    experience: "3 years",
    availability: "Available",
    currentAssignment: "None",
    rating: 4.7,
    certifications: ["Elder Care Assistant Certification"]
  },
  {
    id: "ST-05",
    name: "Saranya Baskar",
    role: "General Patient Care Assistant",
    category: "Patient Care",
    phone: "+91 98405 67890",
    email: "saranya.b@gmail.com",
    address: "Tambaram, Chennai",
    experience: "2 years",
    availability: "Available",
    currentAssignment: "None",
    rating: 4.6,
    certifications: ["Home Health Aide"]
  }
];

export const initialServices = [
  {
    id: "SRV-01",
    name: "Patient Care",
    iconName: "HeartPulse",
    description: "Post-operative, palliative, bedridden, and general health vitals monitoring by trained nurses.",
    hourlyRate: 350,
    dailyRate: 2200,
    features: ["Vitals & medication tracking", "Wound dressing & hygiene", "Mobility support", "Emergency response readiness"]
  },
  {
    id: "SRV-02",
    name: "Home Care",
    iconName: "Home",
    description: "Assistance with daily living activities, companion care, mobility support, and medication reminders.",
    hourlyRate: 250,
    dailyRate: 1600,
    features: ["Personal grooming assistance", "Companionship & light exercise", "House upkeep support", "Doctor visit assistance"]
  },
  {
    id: "SRV-03",
    name: "Child Care",
    iconName: "Baby",
    description: "Reliable, warm, and professional babysitters and nannies for infants, toddlers, and young kids.",
    hourlyRate: 300,
    dailyRate: 1900,
    features: ["Infant feeding & sleep routines", "Cognitive play & activities", "School drop/pick assistance", "Safe and verified nannies"]
  },
  {
    id: "SRV-04",
    name: "Cooking",
    iconName: "Utensils",
    description: "Personalized home cooking services tailored to patient diets, vegetarian, elderly, and family preferences.",
    hourlyRate: 280,
    dailyRate: 1700,
    features: ["Diabetic & hypertensive friendly", "Hygienic prep with fresh ingredients", "Custom meal planning", "Breakfast, lunch & dinner plans"]
  }
];

export const initialEnquiries = [
  {
    id: "ENQ-201",
    name: "Venkatesan",
    phone: "+91 99621 11223",
    email: "venkat.chennai@gmail.com",
    serviceInterested: "Patient Care",
    message: "Need 24/7 bedside nursing support for father recovering from hip replacement.",
    status: "New",
    priority: "High",
    date: "2026-02-23",
    followUpDate: "2026-02-24",
    notes: "Call in the evening around 6 PM."
  },
  {
    id: "ENQ-202",
    name: "Deepa Raman",
    phone: "+91 98840 99881",
    email: "deepa.r@gmail.com",
    serviceInterested: "Cooking",
    message: "Looking for pure vegetarian cook for elderly in-laws in Mylapore.",
    status: "Contacted",
    priority: "Medium",
    date: "2026-02-22",
    followUpDate: "2026-02-25",
    notes: "Sent menu pricing options via WhatsApp."
  },
  {
    id: "ENQ-203",
    name: "Ashok Kumar",
    phone: "+91 98411 77665",
    email: "ashok.k@gmail.com",
    serviceInterested: "Child Care",
    message: "Urgent need for day-care nanny for 1.5-year-old child.",
    status: "Converted",
    priority: "High",
    date: "2026-02-20",
    followUpDate: "2026-02-21",
    notes: "Converted to Client CL-102"
  }
];

export const initialAssignments = [
  {
    id: "ASG-301",
    clientId: "CL-101",
    clientName: "Meenakshi Sundaram",
    staffId: "ST-01",
    staffName: "Priya Sundaram",
    serviceType: "Patient Care",
    startDate: "2026-02-12",
    endDate: "2026-03-12",
    shiftTime: "08:00 AM - 02:00 PM",
    status: "Active",
    notes: "Daily morning post-op care."
  },
  {
    id: "ASG-302",
    clientId: "CL-102",
    clientName: "Kavitha Rajendran",
    staffId: "ST-02",
    staffName: "Revathi Manickam",
    serviceType: "Child Care",
    startDate: "2026-02-16",
    endDate: "2026-04-16",
    shiftTime: "09:00 AM - 05:00 PM",
    status: "Active",
    notes: "Twin care support during daytime."
  }
];
