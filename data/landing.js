import {
  BarChart3,
  Receipt,
  PieChart,
  CreditCard,
  Globe,
  Zap,
} from "lucide-react";

// Stats Data
export const statsData = [
  {
    value: "5 Lakh+",
    label: "Teen Users",
  },
  {
    value: "₹15K Cr+",
    label: "Tracked So Far",
  },
  {
    value: "99.9%",
    label: "Uptime",
  },
  {
    value: "4.9/5",
    label: "App Rating",
  },
];

// Features Data
export const featuresData = [
  {
    icon: <BarChart3 className="h-8 w-8 text-[#00e5ff]" />,
    title: "Smart Analytics",
    description:
      "See exactly where your money goes with AI-powered spending breakdowns and trends",
  },
  {
    icon: <Receipt className="h-8 w-8 text-[#00ff88]" />,
    title: "Receipt Scanner",
    description:
      "Snap a photo of any receipt and let AI extract all the details automatically",
  },
  {
    icon: <PieChart className="h-8 w-8 text-[#bf5af2]" />,
    title: "Budget Quests",
    description: "Set monthly budgets, track your progress, and level up your saving skills",
  },
  {
    icon: <CreditCard className="h-8 w-8 text-[#ff2d78]" />,
    title: "Multi-Account",
    description: "Manage all your accounts — savings, pocket money, and more — in one place",
  },
  {
    icon: <Globe className="h-8 w-8 text-[#ffb800]" />,
    title: "Learn & Earn",
    description: "Complete interactive finance lessons and earn XP to unlock new levels",
  },
  {
    icon: <Zap className="h-8 w-8 text-[#00e5ff]" />,
    title: "AI Insights",
    description: "Get personalized tips and nudges to build smarter money habits early",
  },
];

// How It Works Data
export const howItWorksData = [
  {
    icon: <CreditCard className="h-8 w-8 text-[#00e5ff]" />,
    title: "1. Sign Up in Seconds",
    description:
      "Create your account — it's free, fast, and no bank details needed to start",
  },
  {
    icon: <BarChart3 className="h-8 w-8 text-[#00ff88]" />,
    title: "2. Track Everything",
    description:
      "Log your spending and income — the AI auto-categorizes everything for you",
  },
  {
    icon: <PieChart className="h-8 w-8 text-[#bf5af2]" />,
    title: "3. Level Up",
    description:
      "Hit your budget goals, learn investing basics, and watch your financial skills grow",
  },
];

// Testimonials Data
export const testimonialsData = [
  {
    name: "Priya Sharma",
    role: "Commerce Student, 17",
    image: "https://randomuser.me/api/portraits/women/75.jpg",
    quote:
      "Fortified made me actually understand where my pocket money goes. The budget tracker is addictive — in a good way!",
  },
  {
    name: "Michael Joseph",
    role: "High School Senior, 18",
    image: "https://randomuser.me/api/portraits/men/75.jpg",
    quote:
      "The investment simulator taught me more about mutual funds than any textbook. Plus the XP system keeps me coming back.",
  },
  {
    name: "Aisha Khan",
    role: "College Freshman, 19",
    image: "https://randomuser.me/api/portraits/women/74.jpg",
    quote:
      "I started using Fortified to track my hostel expenses and now I'm actually saving money every month. Game changer!",
  },
];