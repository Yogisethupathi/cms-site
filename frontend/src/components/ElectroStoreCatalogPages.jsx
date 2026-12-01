import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Clock,
  Headphones,
  Heart,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  Truck,
  Plus,
  Trash2,
  Pencil,
  ChevronDown,
} from "lucide-react";
import LazyLoader from "./LazyLoader.jsx";
import ProductDetailsModal from "./ProductDetailsModal.jsx";
import EcommerceProductModal from "./EcommerceProductModal.jsx";
import ProductPricingModal from "./ProductPricingModal.jsx";
import { fetchCategories, fetchProducts } from "@shared/utils/ecommerceApi.js";
import { addToCart } from "../utils/cartStore.js";
import { saveStorefrontAddress } from "../utils/storeCustomerSession.js";
import { toast } from "../utils/toast.js";
import { StyledEditable, plainNumber } from "./templateEditKit.jsx";

const GREEN = "#19e3a6";
const GREEN_D = "#0a8f6a";
const INK = "var(--theme-text-color, #111111)";
const FONT = "var(--theme-font, 'Inter', 'Figtree', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif)";
const money = (n) => `₹${plainNumber(n).toLocaleString("en-IN")}`;
const PHOTO = (id, w = 700) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

// Shared navigation bridge between blocks and ElectroStoreSiteHeader
const ELECTRO_NAV_EVENT = "electro:navigate-category";
let pendingElectroFilter = { pageName: null, subItem: "All", searchQuery: "" };

export function navigateElectroCategory({ pageName, subItem = "All", searchQuery = "" }) {
  pendingElectroFilter = { pageName, subItem, searchQuery };
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(ELECTRO_NAV_EVENT, {
        detail: { pageName, subItem, searchQuery },
      })
    );
  }
}

export function getPendingElectroFilter() {
  return pendingElectroFilter;
}

export const ELECTRO_CATEGORY_CONFIG = {
  "Televisions & Accessories": {
    pageName: "Televisions",
    tagline: "4K QLEDs, Cinema OLEDs, Dolby Atmos Soundbars & Home Projectors",
    subItems: ["Smart TVs", "OLED & QLED TVs", "Soundbars", "Streaming Devices", "Projectors"],
    products: [
      { id: "tv-1", sub: "Smart TVs", brand: "SONICA", name: '43" Full HD Smart LED TV', price: 20990, old: 32999, rating: 4.4, image: PHOTO("photo-1593784991095-a205069470b6") },
      { id: "tv-2", sub: "OLED & QLED TVs", brand: "LUMINA", name: '55" 4K QLED Dolby Vision TV', price: 54990, old: 79990, rating: 4.7, image: PHOTO("photo-1593359677879-a4bb92f829d1") },
      { id: "tv-3", sub: "OLED & QLED TVs", brand: "BRAVIA", name: '65" 4K HDR Cognitive OLED TV', price: 149990, old: 199990, rating: 4.8, image: PHOTO("photo-1593784991095-a205069470b6") },
      { id: "tv-4", sub: "Soundbars", brand: "VOLTIX", name: "Soundbar 1300 Dolby Atmos 7.1.2ch", price: 39990, old: 54990, rating: 4.6, image: PHOTO("photo-1545454675-3531b543be5d") },
      { id: "tv-5", sub: "Streaming Devices", brand: "STREAMX", name: "4K Ultra-HD Wi-Fi 6 Streaming Stick", price: 4499, old: 6999, rating: 4.5, image: PHOTO("photo-1526170375885-4d8ecf77b99f") },
      { id: "tv-6", sub: "Projectors", brand: "CINEBEAM", name: "1080p Auto-Focus Smart Portable Projector", price: 24990, old: 34990, rating: 4.3, image: PHOTO("photo-1517604931442-7e0c8ed2963c") },
      { id: "tv-7", sub: "Smart TVs", brand: "VOLTIX", name: '50" 4K Ultra HD Frameless Google TV', price: 28990, old: 41990, rating: 4.5, image: PHOTO("photo-1593359677879-a4bb92f829d1") },
      { id: "tv-8", sub: "Soundbars", brand: "SONICA", name: "3.1ch Cinematic Soundbar with Wireless Subwoofer", price: 18990, old: 26990, rating: 4.4, image: PHOTO("photo-1545454675-3531b543be5d") },
      { id: "tv-9", sub: "OLED & QLED TVs", brand: "BRAVIA", name: '75" 4K Quantum Mini-LED Cinema Display', price: 219990, old: 289990, rating: 4.9, image: PHOTO("photo-1593784991095-a205069470b6") },
      { id: "tv-10", sub: "Streaming Devices", brand: "STREAMX", name: "Pro 4K HDR Media Streamer with Voice Remote", price: 5999, old: 8999, rating: 4.6, image: PHOTO("photo-1526170375885-4d8ecf77b99f") },
      { id: "tv-11", sub: "Projectors", brand: "CINEBEAM", name: "Ultra Short Throw 4K Laser Cinema Projector", price: 129990, old: 169990, rating: 4.8, image: PHOTO("photo-1517604931442-7e0c8ed2963c") },
      { id: "tv-12", sub: "Smart TVs", brand: "LUMINA", name: '32" HD Ready Smart Android LED TV', price: 11990, old: 17990, rating: 4.3, image: PHOTO("photo-1593359677879-a4bb92f829d1") },
    ],
  },
  "Home Appliances": {
    pageName: "Home Appliances",
    tagline: "Energy-efficient Washing Machines, Refrigerators, ACs & Air Purifiers",
    subItems: ["Washing Machines", "Refrigerators", "Air Conditioners", "Microwave Ovens", "Air Purifiers", "Water Purifiers"],
    products: [
      { id: "ha-1", sub: "Washing Machines", brand: "FROSTPRO", name: "8kg AI Direct-Drive Front Load Washer", price: 34990, old: 46990, rating: 4.6, image: PHOTO("photo-1626806787461-102c1bfaaea1") },
      { id: "ha-2", sub: "Refrigerators", brand: "COOLTECH", name: "340L Convertible 5-in-1 Frost Free Fridge", price: 37490, old: 48990, rating: 4.5, image: PHOTO("photo-1584568694244-14fbdf83bd30") },
      { id: "ha-3", sub: "Air Conditioners", brand: "AEROBREEZE", name: "1.5 Ton 5-Star Inverter Split AC", price: 38990, old: 52990, rating: 4.5, image: PHOTO("photo-1585338107529-13afc5f02586") },
      { id: "ha-4", sub: "Microwave Ovens", brand: "CHEFWAVE", name: "28L Charcoal Convection Microwave Oven", price: 11490, old: 16990, rating: 4.4, image: PHOTO("photo-1574269909862-7e1d70bb8078") },
      { id: "ha-5", sub: "Air Purifiers", brand: "AEROCLEAN", name: "6 Series HEPA H13 Smart Air Purifier", price: 17990, old: 24999, rating: 4.7, image: PHOTO("photo-1585771724684-38269d6639fd") },
      { id: "ha-6", sub: "Water Purifiers", brand: "AQUAPURE", name: "RO + UV + Copper Mineral Water Purifier", price: 14490, old: 19990, rating: 4.5, image: PHOTO("photo-1564419320461-6870880221ad") },
      { id: "ha-7", sub: "Washing Machines", brand: "VOLTIX", name: "7.5kg Fully Automatic Top Load Washer", price: 18990, old: 25990, rating: 4.4, image: PHOTO("photo-1626806787461-102c1bfaaea1") },
      { id: "ha-8", sub: "Refrigerators", brand: "FROSTPRO", name: "560L Side-by-Side Inverter Refrigerator", price: 58990, old: 78990, rating: 4.7, image: PHOTO("photo-1584568694244-14fbdf83bd30") },
      { id: "ha-9", sub: "Air Conditioners", brand: "COOLTECH", name: "2.0 Ton 3-Star Smart Dual Inverter AC", price: 44990, old: 61990, rating: 4.5, image: PHOTO("photo-1585338107529-13afc5f02586") },
      { id: "ha-10", sub: "Microwave Ovens", brand: "CHEFWAVE", name: "20L Solo Microwave Oven with Defrost", price: 6490, old: 8990, rating: 4.3, image: PHOTO("photo-1574269909862-7e1d70bb8078") },
      { id: "ha-11", sub: "Air Purifiers", brand: "AEROBREEZE", name: "Plasma Ion Smart Room Air Purifier", price: 12990, old: 18990, rating: 4.5, image: PHOTO("photo-1585771724684-38269d6639fd") },
      { id: "ha-12", sub: "Water Purifiers", brand: "AQUAPURE", name: "Active Copper RO+UV Under-Sink Purifier", price: 16990, old: 22990, rating: 4.6, image: PHOTO("photo-1564419320461-6870880221ad") },
    ],
  },
  "Phones & Wearables": {
    pageName: "Phones & Wearables",
    tagline: "Flagship 5G Smartphones, AMOLED Smartwatches & Everyday Accessories",
    subItems: ["Smartphones", "Smartwatches", "Fitness Bands", "Phone Cases", "Chargers & Cables"],
    products: [
      { id: "ph-1", sub: "Smartphones", brand: "NOVA", name: "Flagship 5G Pro 256GB (Titanium)", price: 79990, old: 94990, rating: 4.7, image: PHOTO("photo-1511707171634-5f897ff02aa9") },
      { id: "ph-2", sub: "Smartphones", brand: "PIXELX", name: "5G Camera Edition 128GB", price: 44990, old: 54990, rating: 4.5, image: PHOTO("photo-1592750475338-74b7b21085ab") },
      { id: "ph-3", sub: "Smartwatches", brand: "PULSE", name: "Smartwatch with AMOLED Display & GPS", price: 3499, old: 7999, rating: 4.3, image: PHOTO("photo-1546868871-7041f2a55e12") },
      { id: "ph-4", sub: "Fitness Bands", brand: "FITLY", name: "Air Fitness Activity Tracker Band", price: 2999, old: 4999, rating: 4.4, image: PHOTO("photo-1575311373937-040b8e1fd5b6") },
      { id: "ph-5", sub: "Phone Cases", brand: "SHIELD", name: "MagSafe Aramid Armor Slim Case", price: 1499, old: 2499, rating: 4.5, image: PHOTO("photo-1601784551446-20c9e07cdbdb") },
      { id: "ph-6", sub: "Chargers & Cables", brand: "GANPOWER", name: "65W GaN 3-Port Fast PD Charger + Cable", price: 2299, old: 3999, rating: 4.6, image: PHOTO("photo-1583863788434-e58a36330cf0") },
      { id: "ph-7", sub: "Smartphones", brand: "NOVA", name: "Flagship 5G Ultra 512GB (Phantom Black)", price: 92990, old: 109990, rating: 4.8, image: PHOTO("photo-1511707171634-5f897ff02aa9") },
      { id: "ph-8", sub: "Smartwatches", brand: "PULSE", name: "Rugged Outdoor GPS Adventure Watch", price: 8990, old: 14999, rating: 4.6, image: PHOTO("photo-1546868871-7041f2a55e12") },
      { id: "ph-9", sub: "Fitness Bands", brand: "FITLY", name: "Slim Touch OLED Fitness Tracker with SpO2", price: 1999, old: 3499, rating: 4.3, image: PHOTO("photo-1575311373937-040b8e1fd5b6") },
      { id: "ph-10", sub: "Phone Cases", brand: "SHIELD", name: "Carbon Shield Drop-Proof Bumper Case", price: 999, old: 1799, rating: 4.5, image: PHOTO("photo-1601784551446-20c9e07cdbdb") },
      { id: "ph-11", sub: "Chargers & Cables", brand: "GANPOWER", name: "100W 4-Port GaN Desktop Charging Hub", price: 3499, old: 5499, rating: 4.7, image: PHOTO("photo-1583863788434-e58a36330cf0") },
      { id: "ph-12", sub: "Smartphones", brand: "PIXELX", name: "5G Lite 128GB with 90Hz Display", price: 24990, old: 31990, rating: 4.4, image: PHOTO("photo-1592750475338-74b7b21085ab") },
    ],
  },
  "Computers & Tablets": {
    pageName: "Computers & Tablets",
    tagline: "Thin & Light Laptops, Creator Workstations, 4K Monitors & Tablets",
    subItems: ["Laptops", "Desktops", "Tablets", "Monitors", "Printers"],
    products: [
      { id: "pc-1", sub: "Laptops", brand: "ZENBOOK", name: '14" Thin & Light Laptop 16GB / 512GB', price: 52990, old: 71990, rating: 4.5, image: PHOTO("photo-1496181133206-80ce9b88a853") },
      { id: "pc-2", sub: "Laptops", brand: "PROBOOK", name: '16" Creator Studio Laptop M3 / 36GB', price: 149900, old: 179900, rating: 4.8, image: PHOTO("photo-1517336714731-489689fd1ca8") },
      { id: "pc-3", sub: "Desktops", brand: "WORKCORE", name: "All-in-One 24\" FHD Desktop 16GB/1TB", price: 58990, old: 69990, rating: 4.4, image: PHOTO("photo-1527443224154-c4a3942d3acf") },
      { id: "pc-4", sub: "Tablets", brand: "SLATE", name: '11" 120Hz OLED Stylus Tablet 256GB', price: 39990, old: 49990, rating: 4.6, image: PHOTO("photo-1544244015-0df4b3ffc6b0") },
      { id: "pc-5", sub: "Monitors", brand: "VIEWPRO", name: '27" 4K IPS USB-C Ergo Monitor', price: 24990, old: 34990, rating: 4.6, image: PHOTO("photo-1527443224154-c4a3942d3acf") },
      { id: "pc-6", sub: "Printers", brand: "INKJET", name: "Wireless Smart Tank All-in-One Printer", price: 12990, old: 16990, rating: 4.3, image: PHOTO("photo-1612815154858-60aa4c59eaa6") },
      { id: "pc-7", sub: "Laptops", brand: "ZENBOOK", name: '15.6" Gaming Laptop RTX 4060 / 16GB / 1TB', price: 84990, old: 109990, rating: 4.7, image: PHOTO("photo-1496181133206-80ce9b88a853") },
      { id: "pc-8", sub: "Desktops", brand: "WORKCORE", name: "Compact Mini PC Ryzen 7 / 32GB / 1TB", price: 42990, old: 54990, rating: 4.5, image: PHOTO("photo-1527443224154-c4a3942d3acf") },
      { id: "pc-9", sub: "Tablets", brand: "SLATE", name: '10.4" Family Entertainment Tablet 64GB', price: 18990, old: 24990, rating: 4.4, image: PHOTO("photo-1544244015-0df4b3ffc6b0") },
      { id: "pc-10", sub: "Monitors", brand: "VIEWPRO", name: '34" Curved WQHD 165Hz Gaming Monitor', price: 36990, old: 49990, rating: 4.7, image: PHOTO("photo-1527443224154-c4a3942d3acf") },
      { id: "pc-11", sub: "Printers", brand: "INKJET", name: "High-Speed Duplex Wireless Laser Printer", price: 19990, old: 26990, rating: 4.5, image: PHOTO("photo-1612815154858-60aa4c59eaa6") },
      { id: "pc-12", sub: "Laptops", brand: "PROBOOK", name: '13.3" Ultra-Portable Touchscreen 2-in-1', price: 69990, old: 89990, rating: 4.6, image: PHOTO("photo-1517336714731-489689fd1ca8") },
    ],
  },
  "Kitchen Appliances": {
    pageName: "Kitchen Appliances",
    tagline: "Smart Air Fryers, Espresso Makers, Induction Cooktops & Mixer Grinders",
    subItems: ["Mixer Grinders", "Air Fryers", "Induction Cooktops", "Coffee Makers"],
    products: [
      { id: "kt-1", sub: "Mixer Grinders", brand: "CHEFPRO", name: "1000W Heavy-Duty Copper Mixer Grinder", price: 4990, old: 7990, rating: 4.5, image: PHOTO("photo-1570222094114-d054a817e56b") },
      { id: "kt-2", sub: "Air Fryers", brand: "CRISPAIR", name: "6.5L Digital Rapid-Air Fryer", price: 6490, old: 10990, rating: 4.6, image: PHOTO("photo-1626074353765-517a681e40be") },
      { id: "kt-3", sub: "Induction Cooktops", brand: "HEATWAVE", name: "2100W Feather-Touch Crystal Induction", price: 2990, old: 4990, rating: 4.4, image: PHOTO("photo-1556910103-1c02745aae4d") },
      { id: "kt-4", sub: "Coffee Makers", brand: "BARISTA", name: "15-Bar Espresso & Cappuccino Maker", price: 13990, old: 19990, rating: 4.7, image: PHOTO("photo-1517668808822-9ebb02f2a0e6") },
      { id: "kt-5", sub: "Mixer Grinders", brand: "CHEFPRO", name: "750W 3-Jar Bullet Mixer & Smoothie Maker", price: 3490, old: 5490, rating: 4.4, image: PHOTO("photo-1570222094114-d054a817e56b") },
      { id: "kt-6", sub: "Air Fryers", brand: "CRISPAIR", name: "Dual-Basket 9L Family Air Fryer", price: 9990, old: 14990, rating: 4.7, image: PHOTO("photo-1626074353765-517a681e40be") },
      { id: "kt-7", sub: "Induction Cooktops", brand: "HEATWAVE", name: "Slim Smart Induction Cooktop 1800W", price: 2490, old: 3990, rating: 4.3, image: PHOTO("photo-1556910103-1c02745aae4d") },
      { id: "kt-8", sub: "Coffee Makers", brand: "BARISTA", name: "Automatic Bean-to-Cup Coffee Center", price: 29990, old: 39990, rating: 4.8, image: PHOTO("photo-1517668808822-9ebb02f2a0e6") },
      { id: "kt-9", sub: "Air Fryers", brand: "VOLTIX", name: "4.5L Digital Compact Air Fryer", price: 4990, old: 7990, rating: 4.5, image: PHOTO("photo-1626074353765-517a681e40be") },
      { id: "kt-10", sub: "Mixer Grinders", brand: "VOLTIX", name: "1200W Commercial Heavy Blender", price: 7990, old: 11990, rating: 4.6, image: PHOTO("photo-1570222094114-d054a817e56b") },
    ],
  },
  Audio: {
    pageName: "Audio",
    tagline: "ANC Headphones, Hi-Res Earbuds, Bluetooth Speakers & Party Systems",
    subItems: ["Headphones", "Earbuds", "Bluetooth Speakers", "Party Speakers"],
    products: [
      { id: "au-1", sub: "Headphones", brand: "SONICA", name: "Wireless Over-Ear ANC Headphones", price: 4999, old: 9990, rating: 4.5, image: PHOTO("photo-1505740420928-5e560c06d30e") },
      { id: "au-2", sub: "Earbuds", brand: "SONICA", name: "Momentum 5 True Wireless ANC Earbuds", price: 3990, old: 7990, rating: 4.4, image: PHOTO("photo-1590658268037-6bf12165a8df") },
      { id: "au-3", sub: "Bluetooth Speakers", brand: "PULSE", name: "360° Waterproof Portable Speaker 40W", price: 5499, old: 8999, rating: 4.6, image: PHOTO("photo-1608043152269-423dbba4e7e1") },
      { id: "au-4", sub: "Party Speakers", brand: "VOLTIX", name: "PARTY BOX 720 Wireless DJ Speaker", price: 29990, old: 39990, rating: 4.7, image: PHOTO("photo-1545454675-3531b543be5d") },
      { id: "au-5", sub: "Party Speakers", brand: "VOLTIX", name: "Portable Party Speaker 100W with Lights", price: 8999, old: 14999, rating: 4.4, image: PHOTO("photo-1608043152269-423dbba4e7e1") },
      { id: "au-6", sub: "Headphones", brand: "VOLTIX", name: "Studio Pro Hi-Res Wireless Headphones", price: 6990, old: 11990, rating: 4.6, image: PHOTO("photo-1505740420928-5e560c06d30e") },
      { id: "au-7", sub: "Earbuds", brand: "PULSE", name: "Sport Hook Waterproof Earbuds", price: 2990, old: 4990, rating: 4.3, image: PHOTO("photo-1590658268037-6bf12165a8df") },
      { id: "au-8", sub: "Bluetooth Speakers", brand: "SONICA", name: "Heavy Bass Outdoor Cylinder Speaker 60W", price: 7990, old: 12990, rating: 4.5, image: PHOTO("photo-1608043152269-423dbba4e7e1") },
      { id: "au-9", sub: "Party Speakers", brand: "VOLTIX", name: "Dual-Woofer 300W Trolley Party Speaker with Mic", price: 18990, old: 27990, rating: 4.6, image: PHOTO("photo-1545454675-3531b543be5d") },
      { id: "au-10", sub: "Earbuds", brand: "SONICA", name: "Hybrid ANC Gaming Earbuds Ultra-Low Latency", price: 4490, old: 7490, rating: 4.5, image: PHOTO("photo-1590658268037-6bf12165a8df") },
      { id: "au-11", sub: "Headphones", brand: "PULSE", name: "Lightweight On-Ear Foldable Headphones", price: 1990, old: 3290, rating: 4.2, image: PHOTO("photo-1505740420928-5e560c06d30e") },
    ],
  },
  "Cameras & Gaming": {
    pageName: "Cameras & Gaming",
    tagline: "Mirrorless Cameras, 4K Action Cams, Next-Gen Consoles & Controllers",
    subItems: ["Cameras", "Action Cameras", "Gaming Consoles", "Gaming Accessories"],
    products: [
      { id: "cg-1", sub: "Cameras", brand: "PIXELCAM", name: "Mirrorless Camera 24MP with Kit Lens", price: 54990, old: 64990, rating: 4.6, image: PHOTO("photo-1526170375885-4d8ecf77b99f") },
      { id: "cg-2", sub: "Action Cameras", brand: "HERO", name: "5.3K Waterproof Stabilized Action Cam", price: 32990, old: 41990, rating: 4.7, image: PHOTO("photo-1502920917128-1aa500764cbd") },
      { id: "cg-3", sub: "Gaming Consoles", brand: "PLAYBOX", name: "Next-Gen 4K 1TB SSD Gaming Console", price: 49990, old: 54990, rating: 4.8, image: PHOTO("photo-1606144042614-b2417e99c4e3") },
      { id: "cg-4", sub: "Gaming Accessories", brand: "PROGEAR", name: "Haptic Wireless Controller + Charging Dock", price: 5990, old: 7990, rating: 4.5, image: PHOTO("photo-1592840496694-26d035b52b48") },
      { id: "cg-5", sub: "Cameras", brand: "PIXELCAM", name: "Full-Frame 33MP Cinema Camera Body", price: 129990, old: 154990, rating: 4.9, image: PHOTO("photo-1526170375885-4d8ecf77b99f") },
      { id: "cg-6", sub: "Action Cameras", brand: "HERO", name: "4K Pocket Gimbal Camera with AI Tracking", price: 26990, old: 34990, rating: 4.6, image: PHOTO("photo-1502920917128-1aa500764cbd") },
      { id: "cg-7", sub: "Gaming Consoles", brand: "PLAYBOX", name: "Handheld Gaming Console 7\" OLED 512GB", price: 38990, old: 46990, rating: 4.7, image: PHOTO("photo-1606144042614-b2417e99c4e3") },
      { id: "cg-8", sub: "Gaming Accessories", brand: "PROGEAR", name: "RGB Mechanical Gaming Keyboard & Mouse Combo", price: 4490, old: 6990, rating: 4.5, image: PHOTO("photo-1592840496694-26d035b52b48") },
      { id: "cg-9", sub: "Gaming Accessories", brand: "VOLTIX", name: "7.1 Surround Sound RGB Gaming Headset", price: 2990, old: 4990, rating: 4.4, image: PHOTO("photo-1505740420928-5e560c06d30e") },
      { id: "cg-10", sub: "Action Cameras", brand: "VOLTIX", name: "4K 60FPS Underwater Dual-Screen Action Cam", price: 14990, old: 21990, rating: 4.5, image: PHOTO("photo-1502920917128-1aa500764cbd") },
    ],
  },
  "Deals & Offers": {
    pageName: "Deals & Offers",
    tagline: "Flash Deals of the Day, 0% No Cost EMI Specials & Exchange Savings",
    subItems: ["Deals of the Day", "No Cost EMI Store", "Exchange Offers", "Clearance"],
    products: [
      { id: "dl-1", sub: "Deals of the Day", brand: "SONICA", name: '43" Full HD Smart LED TV', price: 20990, old: 32999, rating: 4.4, image: PHOTO("photo-1593784991095-a205069470b6") },
      { id: "dl-2", sub: "Deals of the Day", brand: "SONICA", name: "Wireless Over-Ear Headphones", price: 4999, old: 9990, rating: 4.3, image: PHOTO("photo-1505740420928-5e560c06d30e") },
      { id: "dl-3", sub: "No Cost EMI Store", brand: "ZENBOOK", name: '14" Thin & Light Laptop 16GB / 512GB', price: 52990, old: 71990, rating: 4.5, image: PHOTO("photo-1496181133206-80ce9b88a853") },
      { id: "dl-4", sub: "Exchange Offers", brand: "NOVA", name: "Flagship 5G Pro 256GB (Up to ₹25k Exchange)", price: 69990, old: 94990, rating: 4.7, image: PHOTO("photo-1511707171634-5f897ff02aa9") },
      { id: "dl-5", sub: "Clearance", brand: "PULSE", name: "Smartwatch with AMOLED Display", price: 3499, old: 7999, rating: 4.2, image: PHOTO("photo-1546868871-7041f2a55e12") },
      { id: "dl-6", sub: "Clearance", brand: "VOLTIX", name: "Portable Party Speaker 100W", price: 8999, old: 14999, rating: 4.4, image: PHOTO("photo-1608043152269-423dbba4e7e1") },
      { id: "dl-7", sub: "Deals of the Day", brand: "LUMINA", name: '55" 4K QLED Dolby Vision TV', price: 49990, old: 79990, rating: 4.7, image: PHOTO("photo-1593359677879-a4bb92f829d1") },
      { id: "dl-8", sub: "No Cost EMI Store", brand: "FROSTPRO", name: "8kg AI Front Load Washer", price: 31990, old: 46990, rating: 4.6, image: PHOTO("photo-1626806787461-102c1bfaaea1") },
      { id: "dl-9", sub: "Exchange Offers", brand: "ZENBOOK", name: '15.6" Gaming Laptop RTX 4060', price: 76990, old: 109990, rating: 4.7, image: PHOTO("photo-1496181133206-80ce9b88a853") },
      { id: "dl-10", sub: "Clearance", brand: "CHEFWAVE", name: "28L Convection Microwave Oven", price: 8990, old: 16990, rating: 4.4, image: PHOTO("photo-1574269909862-7e1d70bb8078") },
      { id: "dl-11", sub: "Deals of the Day", brand: "PROGEAR", name: "Haptic Wireless Controller", price: 3990, old: 7990, rating: 4.6, image: PHOTO("photo-1592840496694-26d035b52b48") },
      { id: "dl-12", sub: "Clearance", brand: "VOLTIX", name: "Soundbar 1300 Dolby Atmos", price: 29990, old: 54990, rating: 4.6, image: PHOTO("photo-1545454675-3531b543be5d") },
    ],
  },
};

export function ElectroStoreCatalogBlock({ block, onUpdate, previewMode, siteId }) {
  const categoryKey = block.category && ELECTRO_CATEGORY_CONFIG[block.category]
    ? block.category
    : "Deals & Offers";
  const cfg = ELECTRO_CATEGORY_CONFIG[categoryKey];

  const [dbProducts, setDbProducts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const sid = siteId || "electro-store";
    fetchCategories(sid).then((cats) => {
      if (active && Array.isArray(cats)) setDbCategories(cats);
    });
    const load = () => {
      fetchProducts({ siteId: sid }).then((prods) => {
        if (active && Array.isArray(prods)) setDbProducts(prods);
      });
    };
    load();
    window.addEventListener("mq:products-updated", load);
    return () => {
      active = false;
      window.removeEventListener("mq:products-updated", load);
    };
  }, [siteId]);

  const currentDbCat = dbCategories.find(
    (c) => c.name?.toLowerCase() === categoryKey.toLowerCase()
  );
  const effectiveSubItems = currentDbCat?.subcategories?.length
    ? currentDbCat.subcategories.map((s) => (typeof s === "string" ? s : s.name))
    : cfg.subItems;

  const [selectedSub, setSelectedSub] = useState(() => {
    const pending = getPendingElectroFilter();
    if (
      pending?.subItem &&
      pending.subItem !== "All" &&
      effectiveSubItems.some((s) => s.toLowerCase() === pending.subItem.toLowerCase())
    ) {
      return pending.subItem;
    }
    return "All";
  });
  const [searchQuery, setSearchQuery] = useState(() => getPendingElectroFilter()?.searchQuery || "");
  const [sortBy, setSortBy] = useState("featured");
  const [wish, setWish] = useState({});
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const onNav = (e) => {
      const detail = e.detail || {};
      if (detail.subItem && effectiveSubItems.some((s) => s.toLowerCase() === detail.subItem.toLowerCase())) {
        setSelectedSub(detail.subItem);
      } else if (detail.subItem === "All") {
        setSelectedSub("All");
      }
      if (typeof detail.searchQuery === "string") {
        setSearchQuery(detail.searchQuery);
      }
    };
    window.addEventListener(ELECTRO_NAV_EVENT, onNav);
    return () => window.removeEventListener(ELECTRO_NAV_EVENT, onNav);
  }, [effectiveSubItems]);

  const products = useMemo(() => {
    const baseList = Array.isArray(block.products) && block.products.length > 0
      ? block.products
      : (cfg.products || []).slice();

    const matchingDb = dbProducts.filter(
      (p) => !categoryKey || (p.category && p.category.toLowerCase() === categoryKey.toLowerCase())
    ).map((p) => ({
      id: p._id || p.id,
      sub: p.subcategory || p.category || "General",
      brand: p.brand || "VOLTIX",
      name: p.name,
      price: p.price,
      old: p.mrp || p.compareAtPrice || 0,
      rating: p.rating || 4.5,
      image: p.image || PHOTO("photo-1593784991095-a205069470b6"),
      images: p.images && p.images.length ? p.images : (p.image ? [p.image] : []),
      description: p.description,
      stock: p.stock,
      inStock: p.inStock,
    }));

    const seenKeys = new Set(baseList.map((p) => String(p.id || p._id || p.name).toLowerCase()));
    const additionalFromDb = matchingDb.filter(
      (p) => !seenKeys.has(String(p.id || p._id || p.name).toLowerCase())
    );

    let list = [...additionalFromDb, ...baseList];

    if (selectedSub !== "All") {
      list = list.filter((p) => (p.sub || "").toLowerCase() === selectedSub.toLowerCase());
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          (p.sub && p.sub.toLowerCase().includes(q))
      );
    }
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [block.products, dbProducts, cfg.products, categoryKey, selectedSub, searchQuery, sortBy]);

  const [visibleCount, setVisibleCount] = useState(6);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    setVisibleCount(6);
  }, [categoryKey, selectedSub, searchQuery, sortBy]);

  const visibleProducts = useMemo(() => {
    return products.slice(0, visibleCount);
  }, [products, visibleCount]);

  const hasMore = visibleCount < products.length;

  const handleLoadMore = () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + 6);
      setIsLoadingMore(false);
    }, 850);
  };

  const handleStartEdit = (p) => {
    const raw = dbProducts.find((db) => (db._id || db.id) === p.id);
    setEditingProduct(raw || p);
    setIsAddModalOpen(true);
  };

  const handleProductSaved = (newProd) => {
    const newId = newProd._id || newProd.id;
    const formatted = {
      id: newId || `electro-cat-${Date.now()}`,
      sub: newProd.subcategory || (selectedSub !== "All" ? selectedSub : (effectiveSubItems[0] || "General")),
      brand: newProd.brand || "VOLTIX",
      name: newProd.name,
      price: Number(newProd.price) || 0,
      old: Number(newProd.mrp || newProd.old || newProd.compareAtPrice) || 0,
      rating: Number(newProd.rating) || 4.5,
      image: newProd.image || PHOTO("photo-1593784991095-a205069470b6"),
      images: Array.isArray(newProd.images) && newProd.images.length ? newProd.images : [newProd.image || PHOTO("photo-1593784991095-a205069470b6")],
      description: newProd.description || "",
      stock: Number(newProd.stock) || 15,
      inStock: newProd.inStock !== false,
      category: newProd.category || categoryKey,
      promotions: newProd.promotions,
      dealDetails: newProd.dealDetails,
      promotionalBadge: newProd.promotionalBadge,
      displayPriority: newProd.displayPriority,
    };

    setDbProducts((prev) => {
      const exists = prev.some((p) => (p._id || p.id) === newId);
      if (exists) {
        return prev.map((p) => ((p._id || p.id) === newId ? newProd : p));
      }
      return [newProd, ...prev];
    });

    onUpdate?.((b) => {
      const currentList = Array.isArray(b.products) && b.products.length > 0
        ? b.products
        : (cfg.products || []).slice();
      const exists = currentList.some((p) => (p._id || p.id) === newId);
      const updatedList = exists
        ? currentList.map((p) => ((p._id || p.id) === newId ? formatted : p))
        : [formatted, ...currentList];
      return {
        ...b,
        products: updatedList,
      };
    });

    setEditingProduct(null);
  };

  const handleDeleteProduct = (prodId) => {
    setDbProducts((prev) => prev.filter((p) => (p._id || p.id) !== prodId));
    onUpdate?.((b) => {
      const currentList = Array.isArray(b.products) && b.products.length > 0
        ? b.products
        : (cfg.products || []).slice();
      return {
        ...b,
        products: currentList.filter((p) => (p._id || p.id) !== prodId),
      };
    });
    toast.success("Product removed from category");
  };

  const handleAdd = (p, e) => {
    e?.stopPropagation?.();
    addToCart(siteId || "electro-store", {
      id: `electro-cat-${p.id}`,
      name: p.name,
      price: money(p.price),
      image: p.image || "",
    });
    setAddedId(p.id);
    toast.success(`${p.name} added to cart`);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <section className="w-full" style={{ background: "#f8fafc", color: INK, fontFamily: FONT }}>
      {/* Category Header Banner */}
      <div className="w-full bg-[#101010] text-white border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-[4%] py-8 sm:py-10">
          <div className="flex items-center justify-between gap-3 mb-3">
            <button
              type="button"
              onClick={() => navigateElectroCategory({ pageName: "Home", subItem: "All" })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#19e3a6] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </button>

            {!previewMode && (
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#04130d] shadow-xs hover:brightness-105 cursor-pointer"
                style={{ background: GREEN }}
                title="Add new product to this category"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Product</span>
              </button>
            )}
          </div>

          <StyledEditable
            tag="h1"
            value={block.title || categoryKey}
            onChange={(v) => onUpdate?.((b) => ({ ...b, title: v }))}
            previewMode={previewMode}
            className="block text-[26px] sm:text-[36px] font-bold tracking-tight text-white"
          />
          <StyledEditable
            tag="p"
            value={block.subtitle || cfg.tagline}
            onChange={(v) => onUpdate?.((b) => ({ ...b, subtitle: v }))}
            previewMode={previewMode}
            className="block mt-1.5 text-sm text-gray-300 max-w-2xl"
          />

          {/* Sub-category filter pills */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {["All", ...effectiveSubItems].map((sub) => {
              const active = selectedSub.toLowerCase() === sub.toLowerCase();
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSub(sub)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? "text-[#04130d] shadow-md"
                      : "bg-white/10 text-gray-200 hover:bg-white/20"
                  }`}
                  style={active ? { background: GREEN } : undefined}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filter Toolbar + Product Grid */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-[4%] py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="text-xs font-semibold text-gray-600">
            Showing <span className="text-gray-900 font-bold">{Math.min(visibleCount, products.length)}</span>{" "}
            {products.length > visibleCount && (
              <>of <span className="text-gray-900 font-bold">{products.length}</span> </>
            )}
            {products.length === 1 ? "product" : "products"} in{" "}
            <span className="text-[#0a8f6a] font-bold">{selectedSub === "All" ? categoryKey : selectedSub}</span>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative flex items-center bg-white border border-gray-200 rounded-lg px-2.5 h-9 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-gray-400 mr-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter products..."
                className="text-xs text-gray-900 outline-none bg-transparent w-full"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-lg px-2.5 h-9">
              <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="text-xs font-medium text-gray-800 bg-transparent outline-none cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center">
            <p className="text-sm font-semibold text-gray-800">No products matched your current filter.</p>
            <div className="mt-3 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedSub("All");
                  setSearchQuery("");
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
                style={{ background: GREEN, color: "#04130d" }}
              >
                Reset Filters
              </button>
              {!previewMode && (
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-slate-900 text-white cursor-pointer"
                >
                  + Add First Product
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleProducts.map((p) => {
              const off = p.old > p.price ? Math.round(((p.old - p.price) / p.old) * 100) : 0;
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedProduct(p)}
                  className="ev-card rounded-xl bg-white border border-black/10 overflow-hidden flex flex-col cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="relative h-[210px] bg-gray-50 overflow-hidden">
                    <img
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      className="ev-zoom w-full h-full object-cover"
                    />
                    {off > 0 && (
                      <span
                        className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[11px] font-bold text-black"
                        style={{ background: GREEN }}
                      >
                        {off}% off
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label="Wishlist"
                      onClick={(e) => {
                        e.stopPropagation();
                        setWish((w) => ({ ...w, [p.id]: !w[p.id] }));
                      }}
                      className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center cursor-pointer z-10"
                    >
                      <Heart
                        className="w-4 h-4"
                        style={wish[p.id] ? { fill: "#ff4d6d", color: "#ff4d6d" } : { color: "#fff" }}
                      />
                    </button>
                    {!previewMode && (
                      <button
                        type="button"
                        aria-label="Edit product"
                        title="Edit product details & promotions"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartEdit(p);
                        }}
                        className="absolute top-2.5 right-22 w-8 h-8 rounded-full bg-white/95 shadow-md flex items-center justify-center text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer z-10 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                    {!previewMode && (
                      <button
                        type="button"
                        aria-label="Delete product"
                        title="Delete product"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteProduct(p.id);
                        }}
                        className="absolute top-2.5 right-12 w-8 h-8 rounded-full bg-white/95 shadow-md flex items-center justify-center text-rose-600 hover:bg-rose-50 cursor-pointer z-10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold uppercase tracking-wider text-gray-500">
                      <span>{p.brand}</span>
                      <span className="text-[#0a8f6a]">{p.sub}</span>
                    </div>
                    <h3 className="mt-1 text-[14.5px] font-semibold text-gray-900 leading-snug min-h-[40px]">
                      {p.name}
                    </h3>
                    <div className="mt-1.5 flex items-center gap-1 text-xs text-gray-600">
                      <Star className="w-3.5 h-3.5" style={{ fill: "#facc15", color: "#facc15" }} />
                      <span className="font-semibold text-gray-800">{p.rating}</span>
                      <span className="text-gray-400">· Free Express Delivery</span>
                    </div>
                    <div className="mt-2.5 flex items-baseline gap-2">
                      <span className="text-[19px] font-extrabold text-gray-900">{money(p.price)}</span>
                      {p.old > p.price && (
                        <span className="text-xs text-gray-400 line-through">{money(p.old)}</span>
                      )}
                    </div>
                    <div className="mt-1 text-[11px] text-[#0a8f6a] font-medium">
                      No Cost EMI from {money(Math.round(p.price / 6))}/mo
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleAdd(p, e)}
                      className="ev-btn mt-4 w-full py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{ background: GREEN, color: "#04130d" }}
                    >
                      {addedId === p.id ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Added to Cart</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Add to cart</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Load More Option with Lazy Loader */}
          <div className="mt-10 mb-4 flex flex-col items-center justify-center w-full">
            {isLoadingMore && (
              <div className="w-full flex justify-center py-4">
                <LazyLoader
                  fullScreen={false}
                  message="Loading more products..."
                  subtitle={`Fetching additional ${selectedSub === "All" ? categoryKey : selectedSub} models & deals...`}
                  hamsterSize="10px"
                />
              </div>
            )}

            {!isLoadingMore && hasMore && (
              <div className="flex flex-col items-center gap-3">
                <div className="text-xs text-gray-500 font-medium">
                  Showing <span className="font-bold text-gray-900">{Math.min(visibleCount, products.length)}</span> of{" "}
                  <span className="font-bold text-gray-900">{products.length}</span> products
                </div>
                <div className="w-56 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      background: GREEN_D,
                      width: `${Math.min(100, Math.round((Math.min(visibleCount, products.length) / products.length) * 100))}%`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleLoadMore}
                  className="mt-2 inline-flex items-center gap-2 px-8 py-3 rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer"
                  style={{ background: GREEN, color: "#04130d" }}
                >
                  <span>Load More Products</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            )}

            {!isLoadingMore && !hasMore && products.length > 6 && (
              <div className="py-4 text-center text-xs text-gray-400 font-medium flex items-center justify-center gap-3">
                <span className="w-12 h-px bg-gray-300" />
                <span>You've reached the end of {selectedSub === "All" ? categoryKey : selectedSub} ({products.length} products)</span>
                <span className="w-12 h-px bg-gray-300" />
              </div>
            )}
          </div>
        </>
      )}
    </div>

      <ProductDetailsModal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
        siteId={siteId || "electro-store"}
        accentColor={GREEN_D}
        onEditProduct={!previewMode ? handleStartEdit : undefined}
      />

      <EcommerceProductModal
        isOpen={isAddModalOpen}
        product={editingProduct}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingProduct(null);
        }}
        siteId={siteId || "electro-store"}
        accentColor={GREEN_D}
        defaultCategory={categoryKey}
        defaultSubcategory={selectedSub !== "All" ? selectedSub : (effectiveSubItems[0] || "")}
        defaultBrand="VOLTIX"
        categoryList={Object.keys(ELECTRO_CATEGORY_CONFIG)}
        subcategoryList={effectiveSubItems}
        onProductSaved={handleProductSaved}
        onLimitReached={() => {
          setIsPricingModalOpen(true);
        }}
      />

      <ProductPricingModal
        isOpen={isPricingModalOpen}
        onClose={() => setIsPricingModalOpen(false)}
        siteId={siteId || "electro-store"}
      />
    </section>
  );
}

const FLAGSHIP_STORES = [
  {
    id: "str-mum",
    name: "Voltix Flagship — Linking Road, Bandra",
    city: "Mumbai",
    state: "Maharashtra",
    postalCode: "400050",
    street: "Plot 42, Linking Road, Bandra West",
    hours: "10:00 AM – 10:00 PM Daily",
    phone: "+91 22 4890 1122",
    services: ["Same-Day Pickup", "E-Waste Dropoff", "ProtectPlus Service Desk"],
  },
  {
    id: "str-blr",
    name: "Voltix Experience Hub — Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    postalCode: "560038",
    street: "100 Feet Road, HAL 2nd Stage, Indiranagar",
    hours: "10:00 AM – 9:30 PM Daily",
    phone: "+91 80 4123 7788",
    services: ["Live Audio Studio", "Gaming Zone", "Express Repairs"],
  },
  {
    id: "str-del",
    name: "Voltix Superstore — Connaught Place",
    city: "New Delhi",
    state: "Delhi",
    postalCode: "110001",
    street: "Block B, Inner Circle, Connaught Place",
    hours: "10:30 AM – 9:30 PM Daily",
    phone: "+91 11 4560 9900",
    services: ["Appliance Demo Zone", "Instant Exchange", "E-Waste Dropoff"],
  },
  {
    id: "str-hyd",
    name: "Voltix Megastore — Jubilee Hills",
    city: "Hyderabad",
    state: "Telangana",
    postalCode: "500033",
    street: "Road No. 36, Jubilee Hills",
    hours: "10:00 AM – 10:00 PM Daily",
    phone: "+91 40 4820 3344",
    services: ["Home Theater Suite", "Same-Day Delivery", "Corporate Desk"],
  },
];

export function ElectroStoreSupportBlock() {
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Order Tracking & Delivery");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSelectPickupStore = (store) => {
    saveStorefrontAddress({
      label: `Store Pickup: ${store.city}`,
      street: store.street,
      city: store.city,
      state: store.state,
      postalCode: store.postalCode,
      phone: store.phone,
      isDefault: true,
    });
    setSelectedStoreId(store.id);
    toast.success(`Preferred store set to ${store.name}`);
  };

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Please enter your name and email address.");
      return;
    }
    setSubmitted(true);
    toast.success("Support request logged! Our specialist will reach out within 2 hours.");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <section className="w-full" style={{ background: "#f8fafc", color: INK, fontFamily: FONT }}>
      <div className="w-full bg-[#101010] text-white border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-[4%] py-8 sm:py-10">
          <button
            type="button"
            onClick={() => navigateElectroCategory({ pageName: "Home", subItem: "All" })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#19e3a6] hover:underline mb-3 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          <h1 className="text-[26px] sm:text-[36px] font-bold tracking-tight">
            Store Locator, Warranty & Support
          </h1>
          <p className="mt-1.5 text-sm text-gray-300 max-w-2xl">
            Visit an experience hub for same-day pickup and e-waste recycling, track orders, or reach ProtectPlus care.
          </p>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-[4%] py-8 space-y-10">
        {/* Quick Help Actions */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            {
              title: "Track Your Order",
              desc: "View live shipment status, download GST invoices & manage deliveries.",
              cta: "Open Customer Portal",
              Icon: Truck,
              action: () => {
                if (typeof window !== "undefined") window.location.hash = "#store-user";
              },
            },
            {
              title: "ProtectPlus Warranty & Returns",
              desc: "Register devices, check warranty validity, or initiate quick returns.",
              cta: "Manage Devices",
              Icon: ShieldCheck,
              action: () => {
                if (typeof window !== "undefined") window.location.hash = "#store-user";
              },
            },
            {
              title: "24/7 Expert Helpline",
              desc: "Talk to a certified product technician for installation or repairs.",
              cta: "Browse Deals",
              Icon: Headphones,
              action: () => navigateElectroCategory({ pageName: "Deals & Offers", subItem: "All" }),
            },
          ].map((card) => (
            <div key={card.title} className="bg-white rounded-2xl border border-black/10 p-5 flex flex-col justify-between shadow-xs">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#101010] text-[#19e3a6] flex items-center justify-center mb-3">
                  <card.Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-gray-900">{card.title}</h3>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">{card.desc}</p>
              </div>
              <button
                type="button"
                onClick={card.action}
                className="ev-btn mt-4 px-4 py-2 rounded-lg text-xs font-bold self-start cursor-pointer"
                style={{ background: GREEN, color: "#04130d" }}
              >
                {card.cta}
              </button>
            </div>
          ))}
        </div>

        {/* Store Locator Grid */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Nearest Flagship Stores & E-Waste Dropoff Centers</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {FLAGSHIP_STORES.map((st) => (
              <div key={st.id} className="bg-white rounded-2xl border border-black/10 p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm text-gray-900">{st.name}</h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Open Now
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#0a8f6a] shrink-0" />
                    <span>{st.street}, {st.city} ({st.postalCode})</span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-gray-500">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {st.hours}</span>
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {st.phone}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {st.services.map((srv) => (
                      <span key={srv} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                        {srv}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectPickupStore(st)}
                  className="ev-btn mt-1 px-4 py-2 rounded-lg text-xs font-bold self-start cursor-pointer"
                  style={{
                    background: selectedStoreId === st.id ? "#101010" : GREEN,
                    color: selectedStoreId === st.id ? GREEN : "#04130d",
                  }}
                >
                  {selectedStoreId === st.id ? "✓ Selected for Pickup & Delivery" : "Set as Preferred Store"}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Contact & Support Form */}
        <div className="bg-white rounded-2xl border border-black/10 p-6 max-w-2xl">
          <h2 className="text-lg font-bold text-gray-900">Contact Voltix Support</h2>
          <p className="text-xs text-gray-600 mt-1">Need help with an order, installation, or warranty claim? Send us a message.</p>
          {submitted ? (
            <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              Thank you! Your ticket has been submitted. Our customer care team will contact you shortly.
            </div>
          ) : (
            <form onSubmit={handleSupportSubmit} className="mt-4 space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Full Name"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 outline-none focus:border-[#0a8f6a]"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 outline-none focus:border-[#0a8f6a]"
                />
              </div>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 outline-none focus:border-[#0a8f6a] bg-white"
              >
                <option>Order Tracking & Delivery</option>
                <option>ProtectPlus Warranty & Repair</option>
                <option>Store Pickup & E-Waste Dropoff</option>
                <option>Corporate & Bulk Orders</option>
              </select>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe how we can help..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 outline-none focus:border-[#0a8f6a]"
              />
              <button
                type="submit"
                className="ev-btn px-5 py-2.5 rounded-lg text-xs font-bold cursor-pointer"
                style={{ background: GREEN, color: "#04130d" }}
              >
                Submit Support Request
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

