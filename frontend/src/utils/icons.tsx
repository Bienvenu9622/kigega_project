import React from 'react';
import { 
  MdDashboard, 
  MdReceipt, 
  MdBarChart, 
  MdSettings,
  MdRestaurant,
  MdDirectionsCar,
  MdHome,
  MdSportsEsports,
  MdSchool,
  MdShoppingBag,
  MdCategory,
  MdEdit,
  MdDelete,
  MdVisibility,
  MdVisibilityOff,
  MdAccountBalanceWallet,
  MdCalendarToday,
  MdAttachMoney,
  MdTrendingUp,
  MdPhone,
  MdLocalHospital,
  MdLogout,
  MdSearch,
  MdStar,
  MdChevronRight,
  MdPeople,
  MdMail,
  MdInfo,
  MdWarning,
  MdClose
} from 'react-icons/md';
import { 
  HiOutlineLocationMarker,
  HiLocationMarker
} from 'react-icons/hi';
import { 
  FaPlane,
  FaMapPin,
  FaSnapchat
} from 'react-icons/fa';
import { IconType, IconBaseProps } from 'react-icons';

// Wrapper component pour les icônes
export const IconWrapper: React.FC<{ icon: IconType; className?: string; style?: React.CSSProperties }> = ({ icon: Icon, className, style }) => {
  return React.createElement(Icon as React.ComponentType<any>, { className, style });
};

export const Icons = {
  // Navigation
  Dashboard: MdDashboard,
  Receipt: MdReceipt,
  BarChart: MdBarChart,
  Settings: MdSettings,
  Home: MdHome,
  LogOut: MdLogout,
  
  // Travel
  Plane: FaPlane,
  MapPin: FaMapPin,
  LocationMarker: HiOutlineLocationMarker,
  LocationMarkerFilled: HiLocationMarker,
  
  // UI
  Search: MdSearch,
  Star: MdStar,
  ChevronRight: MdChevronRight,
  Users: MdPeople,
  Mail: MdMail,
  Info: MdInfo,
  AlertCircle: MdWarning,
  X: MdClose,
  
  // Categories
  Restaurant: MdRestaurant,
  Car: MdDirectionsCar,
  Gamepad: MdSportsEsports,
  School: MdSchool,
  Shopping: MdShoppingBag,
  Category: MdCategory,
  Phone: MdPhone,
  Hospital: MdLocalHospital,
  
  // Actions
  Edit: MdEdit,
  Delete: MdDelete,
  Visibility: MdVisibility,
  VisibilityOff: MdVisibilityOff,
  
  // Finance
  Wallet: MdAccountBalanceWallet,
  Calendar: MdCalendarToday,
  Money: MdAttachMoney,
  Trending: MdTrendingUp,
  
  // Social Media
  Snapchat: FaSnapchat,
} as const;

export const getCategoryIcon = (categoryName: string): IconType => {
  const iconMap: Record<string, IconType> = {
    'Alimentation': Icons.Restaurant,
    'Transport': Icons.Car,
    'Logement': Icons.Home,
    'Loisirs': Icons.Gamepad,
    'Études': Icons.School,
    'Shopping': Icons.Shopping,
    'Communication': Icons.Phone,
    'Se faire soigner': Icons.Hospital,
    'Autre': Icons.Category,
  };
  
  return iconMap[categoryName] || Icons.Category;
};
