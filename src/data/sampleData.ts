export type OrderStatus =
  | "Placed"
  | "Preparing"
  | "At hostel gate"
  | "Collected";

export const ORDER_STATUS_SEQUENCE: OrderStatus[] = [
  "Placed",
  "Preparing",
  "At hostel gate",
  "Collected",
];

export interface DropSlot {
  id: string;
  label: string;
  time: string;
  cutoffTime: string;
  studentsJoined: number;
  isClosed: boolean;
}

export interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  isVeg: boolean;
  image?: string;
}

export interface DeliveryRestaurant {
  id: string;
  name: string;
  cuisine: string;
  area: string;
  prepNote: string;
  image: string;
  dishes: Dish[];
}

export interface DineoutRestaurant {
  id: string;
  name: string;
  cuisine: string;
  area: string;
  note: string;
  image: string;
}

export const CAMPUS_CONFIG = {
  appName: "Campus Circle",
  hostelGate: "Main Hostel Gate (Block B)",
  deliveryFee: 25,
  freeDeliveryThreshold: 4,
  taxRate: 0.05,
  weeklyCreditGoal: 3,
  voucherDiscountPercent: 25,
  voucherMaxDiscount: 300,
  footerText: "Student prototype. Sample data. Not an official Swiggy product.",
} as const;

export const INITIAL_DAY_ONE_DROPS: DropSlot[] = [
  {
    id: "drop-1300",
    label: "Afternoon drop",
    time: "1:00 PM",
    cutoffTime: "12:30 PM",
    studentsJoined: 5,
    isClosed: true,
  },
  {
    id: "drop-2030",
    label: "Dinner drop",
    time: "8:30 PM",
    cutoffTime: "8:00 PM",
    studentsJoined: 2,
    isClosed: false,
  },
  {
    id: "drop-2300",
    label: "Late night drop",
    time: "11:00 PM",
    cutoffTime: "10:30 PM",
    studentsJoined: 4,
    isClosed: false,
  },
];

export const NEXT_DAY_DROPS_TEMPLATE: DropSlot[] = [
  {
    id: "drop-1300",
    label: "Afternoon drop",
    time: "1:00 PM",
    cutoffTime: "12:30 PM",
    studentsJoined: 2,
    isClosed: false,
  },
  {
    id: "drop-2030",
    label: "Dinner drop",
    time: "8:30 PM",
    cutoffTime: "8:00 PM",
    studentsJoined: 3,
    isClosed: false,
  },
  {
    id: "drop-2300",
    label: "Late night drop",
    time: "11:00 PM",
    cutoffTime: "10:30 PM",
    studentsJoined: 1,
    isClosed: false,
  },
];

export const DELIVERY_RESTAURANTS: DeliveryRestaurant[] = [
  {
    id: "kaveri-mess",
    name: "Kaveri Mess & Bowls",
    cuisine: "South Indian, Rice Bowls",
    area: "1.4 km from campus",
    prepNote: "Packed in spill-proof boxes",
    image: "/images/restaurants/kaveri-mess.jpg",
    dishes: [
      {
        id: "km-1",
        name: "Ghee Podi Idli",
        description: "3 soft idlis tossed in podi and ghee",
        price: 90,
        isVeg: true,
        image: "/images/dishes/km-1.jpg",
      },
      {
        id: "km-2",
        name: "Curd Rice & Pickle Bowl",
        description: "Tempered curd rice with mango pickle",
        price: 110,
        isVeg: true,
        image: "/images/dishes/km-2.jpg",
      },
      {
        id: "km-3",
        name: "Masala Dosa",
        description: "Crisp dosa with potato masala and chutney",
        price: 105,
        isVeg: true,
      },
      {
        id: "km-4",
        name: "Paneer Chettinad Rice Bowl",
        description: "Pepper-spiced paneer curry with steamed rice",
        price: 165,
        isVeg: true,
      },
      {
        id: "km-5",
        name: "Chicken 65 Mini Bowl",
        description: "Fried spiced chicken with ghee rice",
        price: 175,
        isVeg: false,
      },
      {
        id: "km-6",
        name: "Egg Kothu Parotta",
        description: "Minced parotta tossed with egg and salna",
        price: 145,
        isVeg: false,
      },
    ],
  },
  {
    id: "tandoor-lane",
    name: "Tandoor Lane",
    cuisine: "North Indian, Rolls",
    area: "2.1 km from campus",
    prepNote: "Hot-packed for gate drop",
    image: "/images/restaurants/tandoor-lane.jpg",
    dishes: [
      {
        id: "tl-1",
        name: "Paneer Tikka Roll",
        description: "Charred paneer cubes wrapped in rumali roti",
        price: 140,
        isVeg: true,
        image: "/images/dishes/tl-1.jpg",
      },
      {
        id: "tl-2",
        name: "Dal Makhani & 2 Roti Box",
        description: "Slow-cooked black lentils with tandoori rotis",
        price: 160,
        isVeg: true,
        image: "/images/dishes/tl-2.jpg",
      },
      {
        id: "tl-3",
        name: "Aloo Paratha Meal",
        description: "2 stuffed parathas with curd and pickle",
        price: 125,
        isVeg: true,
      },
      {
        id: "tl-4",
        name: "Chicken Tikka Roll",
        description: "Grilled chicken tikka with mint chutney",
        price: 165,
        isVeg: false,
      },
      {
        id: "tl-5",
        name: "Butter Chicken Rice Box",
        description: "Creamy tomato chicken gravy with jeera rice",
        price: 210,
        isVeg: false,
      },
      {
        id: "tl-6",
        name: "Double Egg Roll",
        description: "Flaky paratha layered with double egg",
        price: 115,
        isVeg: false,
      },
    ],
  },
  {
    id: "wok-junction",
    name: "Wok Junction",
    cuisine: "Indo-Chinese",
    area: "1.8 km from campus",
    prepNote: "Freshly tossed per batch",
    image: "/images/restaurants/wok-junction.jpg",
    dishes: [
      {
        id: "wj-1",
        name: "Veg Hakka Noodles",
        description: "Stir-fried noodles with cabbage, carrot, and pepper",
        price: 135,
        isVeg: true,
        image: "/images/dishes/wj-1.jpg",
      },
      {
        id: "wj-2",
        name: "Veg Fried Rice & Manchurian",
        description: "Classic fried rice paired with veg manchurian gravy",
        price: 165,
        isVeg: true,
        image: "/images/dishes/wj-2.jpg",
      },
      {
        id: "wj-3",
        name: "Crispy Chilli Paneer",
        description: "Wok-tossed cottage cheese in soy chilli sauce",
        price: 175,
        isVeg: true,
        image: "/images/dishes/wj-3.jpg",
      },
      {
        id: "wj-4",
        name: "Chicken Schezwan Noodles",
        description: "Spicy Schezwan noodles with shredded chicken",
        price: 165,
        isVeg: false,
      },
      {
        id: "wj-5",
        name: "Chilli Chicken Dry",
        description: "Crispy chicken tossed with garlic and green chillies",
        price: 190,
        isVeg: false,
      },
      {
        id: "wj-6",
        name: "Egg Fried Rice",
        description: "Wok-fried rice with scrambled egg and spring onion",
        price: 130,
        isVeg: false,
      },
    ],
  },
  {
    id: "night-owl",
    name: "Night Owl Wraps & Chai",
    cuisine: "Wraps, Sandwiches, Beverages",
    area: "0.9 km from campus",
    prepNote: "Open for evening and late night drops",
    image: "/images/restaurants/night-owl.svg",
    dishes: [
      {
        id: "no-1",
        name: "Falafel & Hummus Wrap",
        description: "Crispy chickpea patties with garlic hummus",
        price: 145,
        isVeg: true,
      },
      {
        id: "no-2",
        name: "Bun Maska & Ginger Chai",
        description: "Warm buttered bun with 200 ml ginger chai",
        price: 85,
        isVeg: true,
      },
      {
        id: "no-3",
        name: "Cheese Corn Toastie",
        description: "Grilled sandwich with sweet corn and cheddar",
        price: 110,
        isVeg: true,
      },
      {
        id: "no-4",
        name: "Peri Peri Fries",
        description: "Salted potato fries dusted with peri peri spice",
        price: 95,
        isVeg: true,
      },
      {
        id: "no-5",
        name: "Grilled Chicken Wrap",
        description: "Herb-grilled chicken with lettuce and chipotle mayo",
        price: 165,
        isVeg: false,
      },
      {
        id: "no-6",
        name: "Masala Omelette & Toast",
        description: "Two-egg masala omelette with 2 toasted slices",
        price: 90,
        isVeg: false,
      },
    ],
  },
];

export const DINEOUT_RESTAURANTS: DineoutRestaurant[] = [
  {
    id: "copper-kettle",
    name: "Copper Kettle Bistro",
    cuisine: "North Indian & Grill",
    area: "Indiranagar",
    note: "Student group tables available",
    image: "/images/dineout/copper-kettle.jpg",
  },
  {
    id: "banyan-courtyard",
    name: "Banyan Courtyard",
    cuisine: "South Indian Coastal",
    area: "Koramangala",
    note: "Outdoor courtyard seating",
    image: "/images/dineout/banyan-courtyard.jpg",
  },
  {
    id: "noodle-house-19",
    name: "Noodle House 19",
    cuisine: "Asian & Ramen",
    area: "HSR Layout",
    note: "Long tables for weekend groups",
    image: "/images/dineout/noodle-house-19.jpg",
  },
  {
    id: "dakshin-spice",
    name: "Dakshin Spice Table",
    cuisine: "Chettinad & Meals",
    area: "Jayanagar",
    note: "Full meals and thali platters",
    image: "/images/dineout/dakshin-spice.svg",
  },
];

export const DINEOUT_DAYS = ["Saturday", "Sunday"] as const;

export const DINEOUT_TIME_SLOTS = [
  "1:00 PM",
  "2:00 PM",
  "7:30 PM",
  "8:30 PM",
  "9:30 PM",
] as const;

export const DINEOUT_GROUP_SIZES = [2, 3, 4, 5, 6] as const;
