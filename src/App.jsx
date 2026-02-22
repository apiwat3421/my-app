import React, { useState, useEffect, useMemo } from 'react';
import { Package, Search, Plus, Minus, AlertCircle, BarChart3, List, ShoppingCart, Store, ChevronDown, Image as ImageIcon, Loader2, Wifi, WifiOff, Flame, Palette, Check, Settings, LayoutDashboard, Lock, Unlock, Key, Trash2, Warehouse, Printer } from 'lucide-react';

// --- Firebase Imports ---
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  updateDoc,
  deleteDoc, 
  onSnapshot, 
  query 
} from 'firebase/firestore';

// ==========================================
// 🔴 ส่วนที่ต้องแก้ไข: ใส่ค่า Config ของคุณเองตรงนี้
// ==========================================
const firebaseConfig = {
  // นำค่าจาก Firebase Console -> Project Settings -> General -> Your apps มาใส่แทนที่ตรงนี้
  apiKey: "AIzaSyBRMThev1FSdw4c9M33ZFZqaczTiaAAa5w",
  authDomain: "projecttest-f0629.firebaseapp.com",
  projectId: "projecttest-f0629",
  storageBucket: "projecttest-f0629.firebasestorage.app",
  messagingSenderId: "542739308338",
  appId: "1:542739308338:web:3925c3e0e7686d4c1dc12b"
};

// ตรวจสอบว่าได้ตั้งค่าหรือยัง
const isConfigured = firebaseConfig.apiKey !== "PASTE_YOUR_API_KEY_HERE";

// Initialize Firebase (Only if configured)
let app, auth, db;
if (isConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (error) {
    console.error("Firebase init error:", error);
  }
}

// ใช้ชื่อ App ID แบบตายตัวสำหรับ Production
const appId = 'my-stock-shop-prod';

// --- Theme Configuration ---
const THEMES = {
  red: {
    id: 'red',
    label: 'แดง (Original)',
    color: 'bg-red-600',
    header: 'bg-[#D32F2F]',
    headerSelect: 'bg-[#B71C1C]',
    textHead: 'text-red-800',
    textSub: 'text-red-600',
    bgSoft: 'bg-red-50',
    border: 'border-red-200',
    ring: 'focus:ring-red-500',
    focusBorder: 'focus:border-red-500',
    btn: 'bg-red-600 hover:bg-red-700',
    btnSoft: 'bg-red-50 hover:bg-red-100 text-red-600 border-red-100',
    navActive: 'text-red-600',
    iconLight: 'text-red-200',
    badge: 'bg-yellow-400 text-red-900'
  },
  blue: {
    id: 'blue',
    label: 'น้ำเงิน (Business)',
    color: 'bg-blue-600',
    header: 'bg-blue-700',
    headerSelect: 'bg-blue-800',
    textHead: 'text-blue-800',
    textSub: 'text-blue-600',
    bgSoft: 'bg-blue-50',
    border: 'border-blue-200',
    ring: 'focus:ring-blue-500',
    focusBorder: 'focus:border-blue-500',
    btn: 'bg-blue-600 hover:bg-blue-700',
    btnSoft: 'bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-100',
    navActive: 'text-blue-600',
    iconLight: 'text-blue-300',
    badge: 'bg-red-500 text-white'
  },
  green: {
    id: 'green',
    label: 'เขียว (Fresh)',
    color: 'bg-emerald-600',
    header: 'bg-emerald-700',
    headerSelect: 'bg-emerald-800',
    textHead: 'text-emerald-800',
    textSub: 'text-emerald-600',
    bgSoft: 'bg-emerald-50',
    border: 'border-emerald-200',
    ring: 'focus:ring-emerald-500',
    focusBorder: 'focus:border-emerald-500',
    btn: 'bg-emerald-600 hover:bg-emerald-700',
    btnSoft: 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border-emerald-100',
    navActive: 'text-emerald-600',
    iconLight: 'text-emerald-300',
    badge: 'bg-orange-500 text-white'
  },
  orange: {
    id: 'orange',
    label: 'ส้ม (Warm)',
    color: 'bg-orange-500',
    header: 'bg-orange-600',
    headerSelect: 'bg-orange-700',
    textHead: 'text-orange-800',
    textSub: 'text-orange-600',
    bgSoft: 'bg-orange-50',
    border: 'border-orange-200',
    ring: 'focus:ring-orange-500',
    focusBorder: 'focus:border-orange-500',
    btn: 'bg-orange-500 hover:bg-orange-600',
    btnSoft: 'bg-orange-50 hover:bg-orange-100 text-orange-600 border-orange-100',
    navActive: 'text-orange-600',
    iconLight: 'text-orange-200',
    badge: 'bg-red-600 text-white'
  },
  purple: {
    id: 'purple',
    label: 'ม่วง (Modern)',
    color: 'bg-purple-600',
    header: 'bg-purple-700',
    headerSelect: 'bg-purple-800',
    textHead: 'text-purple-800',
    textSub: 'text-purple-600',
    bgSoft: 'bg-purple-50',
    border: 'border-purple-200',
    ring: 'focus:ring-purple-500',
    focusBorder: 'focus:border-purple-500',
    btn: 'bg-purple-600 hover:bg-purple-700',
    btnSoft: 'bg-purple-50 hover:bg-purple-100 text-purple-600 border-purple-100',
    navActive: 'text-purple-600',
    iconLight: 'text-purple-300',
    badge: 'bg-yellow-400 text-purple-900'
  }
};

const INITIAL_MOCK_DATA = [
  { 
    id: 'item-001', 
    name: 'หมูสามชั้นสไลด์', 
    category: 'เนื้อสัตว์', 
    image: 'https://images.unsplash.com/photo-1606659771146-522f77c08362?auto=format&fit=crop&q=80&w=200',
    stockData: { 'b1': { current: 45, target: 100 }, 'b2': { current: 20, target: 50 } }
  },
  { 
    id: 'item-002', 
    name: 'น้ำจิ้มสุกี้ (ถุงใหญ่)', 
    category: 'เครื่องปรุง', 
    image: 'https://images.unsplash.com/photo-1626202157771-36dfb22aa982?auto=format&fit=crop&q=80&w=200',
    stockData: { 'b1': { current: 12, target: 50 }, 'b2': { current: 40, target: 40 } }
  },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inventory');
  const [selectedBranch, setSelectedBranch] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Theme & Config State
  const [currentTheme, setCurrentTheme] = useState('red');
  const [showThemePicker, setShowThemePicker] = useState(false);
  
  // Admin & Global Settings State
  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [config, setConfig] = useState({
    shopName: '100 ล้าน หมูกระทะ',
    logoUrl: '',
    adminPin: '123456',
    branches: [
      { id: 'b1', name: 'สาขาหลัก (Main)' },
      { id: 'b2', name: 'สาขา 2 (Second Branch)' }
    ]
  });
  const [branches, setBranches] = useState(config.branches);
  
  const t = THEMES[currentTheme];

  useEffect(() => {
    const savedTheme = localStorage.getItem('app_theme');
    if (savedTheme && THEMES[savedTheme]) {
      setCurrentTheme(savedTheme);
    }
    const savedAdmin = sessionStorage.getItem('app_isAdmin');
    if (savedAdmin === 'true') setIsAdmin(true);
  }, []);

  const changeTheme = (themeKey) => {
    setCurrentTheme(themeKey);
    localStorage.setItem('app_theme', themeKey);
    setShowThemePicker(false);
  };

  // Auth & Data Sync
  useEffect(() => {
    if (!isConfigured) return;

    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (err) {
        console.error("Auth failed", err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !isConfigured) return;
    
    // Load Settings/Config
    const configRef = doc(db, 'shops', appId, 'settings', 'config');
    const unsubConfig = onSnapshot(configRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setConfig(data);
        setBranches(data.branches || []);
        // Update selectedBranch if it was deleted
        if (selectedBranch !== 'all' && !(data.branches || []).find(b => b.id === selectedBranch)) {
          setSelectedBranch('all');
        }
      } else {
        // Create default config if not exists
        setDoc(configRef, config);
      }
    });

    // Load Inventory
    const q = query(collection(db, 'shops', appId, 'inventory'));
    const unsubInventory = onSnapshot(q, (snapshot) => {
      const fetchedItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setItems(fetchedItems);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching data:", error);
      setLoading(false);
    });

    return () => { unsubConfig(); unsubInventory(); };
  }, [user, selectedBranch]);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (pinInput === config.adminPin) {
      setIsAdmin(true);
      sessionStorage.setItem('app_isAdmin', 'true');
      setShowPinModal(false);
      setPinInput('');
    } else {
      alert('รหัส PIN ไม่ถูกต้อง!');
      setPinInput('');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('app_isAdmin');
    if (activeTab === 'dashboard' || activeTab === 'central') setActiveTab('inventory');
  };

  const saveConfig = async (newConfig) => {
    if (!isAdmin || !isConfigured) return;
    await setDoc(doc(db, 'shops', appId, 'settings', 'config'), newConfig);
    alert('บันทึกการตั้งค่าเรียบร้อยแล้ว!');
  };

  const addBranch = async (branchName) => {
    if (!branchName.trim()) return;
    const newBranch = { id: `b${Date.now()}`, name: branchName };
    const updatedBranches = [...branches, newBranch];
    await saveConfig({ ...config, branches: updatedBranches });
  };

  const deleteBranch = async (branchId) => {
    if (!window.confirm('แน่ใจหรือไม่ที่จะลบสาขานี้? สต๊อกในสาขานี้จะไม่ถูกนำมาคำนวณอีก')) return;
    const updatedBranches = branches.filter(b => b.id !== branchId);
    await saveConfig({ ...config, branches: updatedBranches });
  };

  const seedData = async () => {
    if (!user || !isConfigured) return;
    for (const item of INITIAL_MOCK_DATA) {
      await setDoc(doc(db, 'shops', appId, 'inventory', item.id), item);
    }
  };

  const updateStock = async (itemId, change) => {
    if (selectedBranch === 'all' || !user || !isConfigured) return;
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    const currentVal = item.stockData[selectedBranch]?.current || 0;
    const newAmount = Math.max(0, currentVal + change);
    const ref = doc(db, 'shops', appId, 'inventory', itemId);
    await updateDoc(ref, { [`stockData.${selectedBranch}.current`]: newAmount });
  };

  const handleStockInput = async (itemId, value) => {
    if (selectedBranch === 'all' || !user || !isConfigured) return;
    const val = parseInt(value) || 0;
    const ref = doc(db, 'shops', appId, 'inventory', itemId);
    await updateDoc(ref, { [`stockData.${selectedBranch}.current`]: Math.max(0, val) });
  };

  const addItem = async (newItemData) => {
     if (!user || !isConfigured) return;
     const newId = `item-${Date.now()}`;
     const newItem = {
        id: newId,
        name: newItemData.name,
        category: newItemData.category,
        image: newItemData.image,
        stockData: {
          central: { current: 0, target: 0 } // ส่วนเพิ่มสำหรับคลังกลาง
        }
     };
     branches.forEach(branch => {
        newItem.stockData[branch.id] = { current: 0, target: newItemData.target };
     });
     await setDoc(doc(db, 'shops', appId, 'inventory', newId), newItem);
     setActiveTab('inventory');
  };

  const updateTarget = async (itemId, branchId, newTarget) => {
    if (!isAdmin || !user || !isConfigured) return;
    const ref = doc(db, 'shops', appId, 'inventory', itemId);
    await updateDoc(ref, { [`stockData.${branchId}.target`]: Math.max(0, parseInt(newTarget) || 0) });
  };

  // --- ฟังก์ชันจัดการสต๊อกคลังกลางโดยเฉพาะ ---
  const updateCentralStock = async (itemId, change) => {
    if (!isAdmin || !user || !isConfigured) return;
    const item = items.find(i => i.id === itemId);
    if (!item) return;
    const currentVal = item.stockData?.central?.current || 0;
    const newAmount = Math.max(0, currentVal + change);
    const ref = doc(db, 'shops', appId, 'inventory', itemId);
    await updateDoc(ref, { 'stockData.central.current': newAmount });
  };

  const handleCentralStockInput = async (itemId, value) => {
    if (!isAdmin || !user || !isConfigured) return;
    const val = parseInt(value) || 0;
    const ref = doc(db, 'shops', appId, 'inventory', itemId);
    await updateDoc(ref, { 'stockData.central.current': Math.max(0, val) });
  };
  // ----------------------------------------

  const getDisplayData = (item) => {
    if (selectedBranch === 'all') {
      const totalCurrent = branches.reduce((sum, b) => sum + (item.stockData?.[b.id]?.current || 0), 0);
      const totalTarget = branches.reduce((sum, b) => sum + (item.stockData?.[b.id]?.target || 0), 0);
      return { current: totalCurrent, target: totalTarget };
    } else {
      return item.stockData?.[selectedBranch] || { current: 0, target: 0 };
    }
  };

  const restockList = useMemo(() => {
    const list = [];
    items.forEach(item => {
      if (selectedBranch === 'all') {
        branches.forEach(branch => {
          const data = item.stockData?.[branch.id] || { current: 0, target: 0 };
          if (data.target > 0 && data.current < data.target) {
            list.push({ ...item, branchName: branch.name, ...data, missing: data.target - data.current });
          }
        });
      } else {
        const data = item.stockData?.[selectedBranch] || { current: 0, target: 0 };
        if (data.target > 0 && data.current < data.target) {
          list.push({ ...item, branchName: branches.find(b => b.id === selectedBranch)?.name || '', ...data, missing: data.target - data.current });
        }
      }
    });
    return list;
  }, [items, selectedBranch, branches]);

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // คำนวณข้อมูลสำหรับหน้าคลังกลาง
  const centralDataList = useMemo(() => {
    if (!isAdmin) return [];
    return items.map(item => {
      // 1. คำนวณยอดรวมที่สาขาทั้งหมดกำลังขาด
      let totalBranchMissing = 0;
      branches.forEach(b => {
        const bData = item.stockData?.[b.id] || { current: 0, target: 0 };
        if (bData.target > bData.current) {
          totalBranchMissing += (bData.target - bData.current);
        }
      });

      // 2. ดึงข้อมูลคลังกลาง
      const central = item.stockData?.central || { current: 0, target: 0 };

      // 3. คำนวณว่า "ต้องสั่งซื้อของเข้าคลังกลางเพิ่มเท่าไหร่"
      // สูตร: (ยอดที่สาขาขาด + เป้าหมายที่คลังกลางต้องมี) - ของที่มีในคลังกลางตอนนี้
      const toOrder = Math.max(0, (totalBranchMissing + central.target) - central.current);

      return {
        ...item,
        centralCurrent: central.current,
        centralTarget: central.target,
        totalBranchMissing,
        toOrder
      };
    }).filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [items, branches, isAdmin, searchTerm]);

  // --- Render Unconfigured State ---
  if (!isConfigured) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white p-6 text-center">
        <Settings size={64} className="text-red-500 mb-6 animate-pulse" />
        <h1 className="text-2xl font-bold mb-2">ยังไม่ได้ตั้งค่า Firebase</h1>
        <p className="text-gray-400 mb-6 max-w-md">
          คุณต้องนำค่า API Key จาก Firebase Project ของคุณมาใส่ในโค้ด (บรรทัดที่ 26) ก่อนนำไปใช้งานบน Vercel
        </p>
        <div className="bg-gray-800 p-4 rounded-lg text-left text-sm font-mono overflow-auto max-w-full w-full">
          <p className="text-green-400 mb-2">// ตัวอย่างจุดที่ต้องแก้ในไฟล์ Code:</p>
          <span className="text-purple-400">const</span> <span className="text-blue-400">firebaseConfig</span> = {'{'}<br/>
          &nbsp;&nbsp;apiKey: <span className="text-yellow-300">"นำค่าจาก Firebase มาใส่ตรงนี้"</span>,<br/>
          &nbsp;&nbsp;authDomain: <span className="text-yellow-300">"..."</span>,<br/>
          &nbsp;&nbsp;...<br/>
          {'}'};
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center bg-gray-50 ${t.textSub}`}>
        <Loader2 size={48} className="animate-spin mb-4" />
        <p className="font-medium">กำลังเชื่อมต่อฐานข้อมูลร้านค้า...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans pb-24 transition-colors duration-300">
      {/* Header */}
      <header className={`${t.header} text-white p-4 shadow-lg sticky top-0 z-20 transition-colors duration-300`}>
        <div className="max-w-4xl mx-auto">
          {/* Top Row: Logo & Theme Toggle */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <div 
                className="h-14 w-14 bg-white rounded-full flex items-center justify-center overflow-hidden border-2 border-white/30 shadow-sm flex-shrink-0"
              >
                 <img 
                    src={config.logoUrl || `https://placehold.co/200x200/${currentTheme === 'red' ? 'D32F2F' : '333333'}/FFFFFF?text=Logo`} 
                    alt="Logo" 
                    className="w-full h-full object-cover" 
                 />
              </div>
              
              <div>
                <h1 className="text-xl font-bold flex items-center gap-2 leading-tight">
                  {config.shopName}
                </h1>
                <div className={`flex items-center gap-1 text-xs opacity-90 mt-1`}>
                  {user ? <Wifi size={12} className="text-green-300" /> : <WifiOff size={12} className="text-red-300" />}
                  {user ? 'ระบบออนไลน์' : 'กำลังเชื่อมต่อ...'}
                  <span className="mx-1">•</span>
                  {isAdmin ? (
                    <button onClick={handleAdminLogout} className="flex items-center gap-1 text-yellow-300 hover:text-white transition-colors"><Unlock size={12}/> Admin Mode</button>
                  ) : (
                    <button onClick={() => setShowPinModal(true)} className="flex items-center gap-1 hover:text-white transition-colors"><Lock size={12}/> Staff Mode</button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
               {/* Theme Picker Button */}
               <div className="relative">
                 <button 
                    onClick={() => setShowThemePicker(!showThemePicker)}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                 >
                    <Palette size={20} className="text-white" />
                 </button>
                 
                 {/* Theme Dropdown */}
                 {showThemePicker && (
                   <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-xl p-2 w-48 border border-gray-100 animate-in fade-in slide-in-from-top-2 z-50">
                     <p className="text-xs font-bold text-gray-400 px-2 py-1 mb-1">เลือกธีมสี</p>
                     {Object.values(THEMES).map((theme) => (
                       <button
                         key={theme.id}
                         onClick={() => changeTheme(theme.id)}
                         className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors ${currentTheme === theme.id ? 'bg-gray-50 font-bold text-gray-900' : 'text-gray-600'}`}
                       >
                         <div className={`w-4 h-4 rounded-full ${theme.color} shadow-sm`}></div>
                         {theme.label}
                         {currentTheme === theme.id && <Check size={14} className="ml-auto text-green-500" />}
                       </button>
                     ))}
                   </div>
                 )}
               </div>

                {/* Branch Selector */}
                <div className="relative">
                  <select 
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className={`appearance-none ${t.headerSelect} text-white pl-8 pr-8 py-1.5 rounded-full text-sm font-medium border border-white/20 focus:outline-none focus:ring-2 focus:ring-white/50 cursor-pointer shadow-sm transition-colors duration-300`}
                  >
                    <option value="all">🏢 ภาพรวมทุกสาขา</option>
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>📍 {b.name}</option>
                    ))}
                  </select>
                  <Store className={`absolute left-2.5 top-2 ${t.iconLight}`} size={14} />
                  <ChevronDown className={`absolute right-2.5 top-2 ${t.iconLight}`} size={14} />
                </div>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="flex gap-3 text-sm overflow-x-auto pb-1 pl-1">
             <div className="bg-white/10 px-3 py-1.5 rounded-lg whitespace-nowrap border border-white/10">
                รายการ: {items.length}
             </div>
             <div className={`${restockList.length > 0 ? t.badge : 'bg-green-500/80 text-white'} px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors shadow-sm`}>
                ต้องเติม: {restockList.length}
             </div>
          </div>
        </div>
      </header>

      {/* Overlay to close theme picker */}
      {showThemePicker && (
        <div className="fixed inset-0 z-10" onClick={() => setShowThemePicker(false)}></div>
      )}

      <main className="max-w-4xl mx-auto p-4">
        {items.length === 0 && (
          <div className="mb-6 p-6 bg-white rounded-xl shadow-sm text-center border-2 border-dashed border-gray-200">
            <Flame size={48} className={`mx-auto ${t.textSub} opacity-50 mb-2`} />
            <p className="text-gray-500 mb-4">ยังไม่มีสินค้าในระบบ</p>
            <button 
              onClick={seedData}
              className={`px-4 py-2 ${t.bgSoft} ${t.textSub} rounded-lg font-medium transition-colors`}
            >
              เพิ่มข้อมูลตัวอย่าง
            </button>
          </div>
        )}

        {/* Tab: Inventory */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            {selectedBranch === 'all' && (
              <div className={`${t.bgSoft} ${t.textHead} p-3 rounded-lg text-sm flex items-center gap-2 border ${t.border}`}>
                <BarChart3 size={18} />
                <span>คุณกำลังดู <b>ภาพรวมทั้งหมด</b> (แก้ไขไม่ได้) กรุณาเลือกสาขาเพื่อตัดสต๊อก</span>
              </div>
            )}

            <div className="relative">
              <input
                type="text"
                placeholder="ค้นหาวัตถุดิบ..."
                className={`w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 shadow-sm focus:ring-2 ${t.ring} ${t.focusBorder} outline-none transition-all`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-3.5 text-gray-400" size={20} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map(item => {
                const { current, target } = getDisplayData(item);
                const percentage = target > 0 ? Math.min(100, (current / target) * 100) : 0;
                const isLow = current < target;
                
                return (
                  <div key={item.id} className={`bg-white rounded-xl shadow-sm border-l-4 p-4 flex gap-4 ${isLow ? 'border-yellow-500' : 'border-green-500'}`}>
                    <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center relative">
                      {item.image ? (
                         <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                         <ImageIcon className="text-gray-300" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div className="min-w-0">
                          <h3 className="font-bold text-gray-900 truncate">{item.name}</h3>
                          <p className="text-xs text-gray-500">{item.category}</p>
                        </div>
                        {isLow && <AlertCircle size={16} className="text-yellow-500 flex-shrink-0" />}
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        {selectedBranch === 'all' ? (
                          <div className="w-full flex justify-between items-baseline">
                             <span className="text-2xl font-bold text-gray-800">{current}</span>
                             <span className="text-sm text-gray-400">/ {target}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 w-full">
                            <button 
                              onClick={() => updateStock(item.id, -1)}
                              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors active:scale-95 border ${t.btnSoft}`}
                            >
                              <Minus size={18} />
                            </button>
                            
                            <input 
                              type="number" 
                              className={`w-full text-center font-bold text-xl border-b border-gray-200 ${t.focusBorder} outline-none bg-transparent text-gray-800`}
                              value={current}
                              onChange={(e) => handleStockInput(item.id, e.target.value)}
                            />

                            <button 
                              onClick={() => updateStock(item.id, 1)}
                              className="w-9 h-9 rounded-full bg-green-50 hover:bg-green-100 text-green-600 flex items-center justify-center transition-colors active:scale-95 border border-green-100"
                            >
                              <Plus size={18} />
                            </button>
                          </div>
                        )}
                      </div>
                      
                      {isAdmin && selectedBranch !== 'all' && (
                        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                           <span className="text-gray-500">เป้าหมายสต๊อก:</span>
                           <input 
                             type="number"
                             className="w-16 border border-gray-300 rounded p-1 text-center outline-none focus:border-blue-500"
                             value={target}
                             onChange={(e) => updateTarget(item.id, selectedBranch, e.target.value)}
                           />
                        </div>
                      )}

                      <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-1.5 rounded-full transition-all duration-500 ${isLow ? 'bg-yellow-500' : 'bg-green-500'}`} 
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab: Restock */}
        {activeTab === 'restock' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden pb-4">
            <div className={`p-4 border-b ${t.border} ${t.bgSoft}`}>
              <h2 className={`text-lg font-bold ${t.textHead} flex items-center gap-2`}>
                <ShoppingCart size={20} /> รายการต้องเติมด่วน
              </h2>
              <p className={`text-sm ${t.textSub}`}>
                {selectedBranch === 'all' ? 'รวมรายการที่ขาดจากทุกสาขา' : `รายการที่ขาดเฉพาะ ${branches.find(b => b.id === selectedBranch)?.name || ''}`}
              </p>
            </div>
            
            {restockList.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-gray-600 text-sm">
                    <tr>
                      <th className="p-3 pl-4">วัตถุดิบ</th>
                      {selectedBranch === 'all' && <th className="p-3">สาขา</th>}
                      <th className="p-3 text-center">เหลือ</th>
                      <th className="p-3 text-center">เป้า</th>
                      <th className={`p-3 text-right pr-4 font-bold ${t.textSub}`}>ขาด</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {restockList.map((item, idx) => (
                      <tr key={`${item.id}-${item.branchName}-${idx}`} className={`hover:bg-gray-50`}>
                        <td className="p-3 pl-4">
                          <div className="font-medium text-gray-900">{item.name}</div>
                          <div className="text-xs text-gray-500">{item.category}</div>
                        </td>
                        {selectedBranch === 'all' && (
                           <td className="p-3"><span className="bg-gray-100 px-2 py-0.5 rounded text-xs">{item.branchName}</span></td>
                        )}
                        <td className="p-3 text-center text-gray-600">{item.current}</td>
                        <td className="p-3 text-center text-gray-600">{item.target}</td>
                        <td className={`p-3 text-right pr-4 font-bold ${t.textSub}`}>+{item.missing}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-10 text-center text-green-600">
                <Package size={48} className="opacity-50 mx-auto mb-2" />
                <p>ของครบพร้อมขาย!</p>
              </div>
            )}
            {restockList.length > 0 && (
               <div className="px-4 mt-4 text-right">
                  <button onClick={() => window.print()} className={`px-4 py-2 text-white rounded-lg text-sm shadow-sm ${t.btn}`}>
                    พิมพ์ใบสั่งของ
                  </button>
               </div>
            )}
          </div>
        )}

        {/* Tab: Add */}
        {activeTab === 'add' && <AddItemForm onAdd={addItem} themeClasses={t} />}

        {/* Tab: Central Warehouse (Admin Only) */}
        {activeTab === 'central' && isAdmin && (
          <div className="space-y-4">
            <div className={`bg-slate-800 p-4 rounded-xl shadow-sm text-white flex items-center justify-between`}>
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Warehouse size={24} className="text-blue-400" /> คลังสินค้าส่วนกลาง
                </h2>
                <p className="text-sm text-slate-300 mt-1">สต๊อกนี้แยกต่างหากจากสาขา และสาขาไม่สามารถมองเห็นได้</p>
              </div>
              <button onClick={() => window.print()} className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors text-white flex items-center gap-2">
                <Printer size={18} /> <span className="hidden sm:inline">พิมพ์ใบสั่งของ</span>
              </button>
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="ค้นหาวัตถุดิบในคลังกลาง..."
                className={`w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 shadow-sm focus:ring-2 ${t.ring} ${t.focusBorder} outline-none transition-all`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-3.5 text-gray-400" size={20} />
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">
                  <thead className="bg-slate-50 text-slate-700 text-sm border-b border-gray-200">
                    <tr>
                      <th className="p-3 pl-4 w-1/3">วัตถุดิบ</th>
                      <th className="p-3 text-center bg-blue-50/50">มีในคลัง</th>
                      <th className="p-3 text-center">สาขาเบิก</th>
                      <th className="p-3 text-center">สต๊อกเผื่อ (เป้า)</th>
                      <th className="p-3 text-center font-bold text-red-600 bg-red-50/50 pr-4">ต้องสั่งเพิ่ม</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {centralDataList.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="p-3 pl-4">
                          <div className="font-bold text-gray-900">{item.name}</div>
                          <div className="text-xs text-gray-500">{item.category}</div>
                        </td>
                        
                        {/* ของในคลังกลาง (แก้ไขได้) */}
                        <td className="p-2 bg-blue-50/20">
                          <div className="flex items-center justify-center gap-1">
                             <button onClick={() => updateCentralStock(item.id, -1)} className="w-7 h-7 rounded bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600"><Minus size={14} /></button>
                             <input 
                               type="number" 
                               value={item.centralCurrent}
                               onChange={(e) => handleCentralStockInput(item.id, e.target.value)}
                               className="w-14 text-center font-bold text-blue-700 bg-transparent border-b border-blue-200 focus:border-blue-500 outline-none"
                             />
                             <button onClick={() => updateCentralStock(item.id, 1)} className="w-7 h-7 rounded bg-blue-100 hover:bg-blue-200 flex items-center justify-center text-blue-700"><Plus size={14} /></button>
                          </div>
                        </td>

                        {/* สาขากำลังขาด (รอเบิก) */}
                        <td className="p-3 text-center">
                          <span className={item.totalBranchMissing > 0 ? "text-orange-600 font-bold bg-orange-50 px-2 py-1 rounded" : "text-gray-400"}>
                            {item.totalBranchMissing > 0 ? item.totalBranchMissing : '-'}
                          </span>
                        </td>

                        {/* เป้าหมายส่วนกลาง (Safety Stock) */}
                        <td className="p-3 text-center">
                          <input 
                            type="number" 
                            value={item.centralTarget}
                            onChange={(e) => updateTarget(item.id, 'central', e.target.value)}
                            className="w-12 text-center text-gray-600 border border-gray-200 rounded p-1 text-xs outline-none focus:border-slate-500"
                            title="จำนวนที่คลังกลางควรมีเผื่อไว้เสมอ"
                          />
                        </td>

                        {/* ยอดสั่งซื้อสุทธิ */}
                        <td className={`p-3 text-center pr-4 font-bold text-lg bg-red-50/20 ${item.toOrder > 0 ? 'text-red-600' : 'text-green-500'}`}>
                          {item.toOrder > 0 ? `+${item.toOrder}` : <Check size={20} className="mx-auto" />}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Dashboard (Admin Only) */}
        {activeTab === 'dashboard' && isAdmin && (
          <div className="space-y-6">
            <div className={`bg-white p-6 rounded-xl shadow-sm border ${t.border}`}>
              <h2 className={`text-xl font-bold mb-4 flex items-center gap-2 ${t.textHead}`}>
                <Store size={24} /> จัดการสาขา
              </h2>
              <div className="space-y-3 mb-6">
                {branches.map(branch => (
                  <div key={branch.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div>
                      <span className="font-bold text-gray-800">{branch.name}</span>
                      <span className="text-xs text-gray-400 ml-2">({branch.id})</span>
                    </div>
                    <button 
                      onClick={() => deleteBranch(branch.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      disabled={branches.length <= 1}
                      title={branches.length <= 1 ? "ต้องมีอย่างน้อย 1 สาขา" : "ลบสาขา"}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={(e) => { e.preventDefault(); addBranch(e.target.branchName.value); e.target.reset(); }} className="flex gap-2">
                <input 
                  name="branchName"
                  type="text" 
                  required
                  placeholder="ชื่อสาขาใหม่..." 
                  className={`flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 ${t.ring} outline-none`}
                />
                <button type="submit" className={`px-4 py-2 text-white rounded-lg font-bold flex items-center gap-1 ${t.btn}`}>
                  <Plus size={18} /> เพิ่ม
                </button>
              </form>
            </div>

            <div className={`bg-white p-6 rounded-xl shadow-sm border ${t.border}`}>
               <h2 className={`text-xl font-bold mb-4 flex items-center gap-2 ${t.textHead}`}>
                <Settings size={24} /> ตั้งค่าระบบ (บันทึกบน Cloud)
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อร้านค้า</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={config.shopName}
                      onChange={(e) => setConfig({...config, shopName: e.target.value})}
                      className={`flex-1 p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 ${t.ring}`}
                    />
                    <button onClick={() => saveConfig(config)} className={`px-4 py-2 text-white rounded-lg ${t.btn}`}>บันทึก</button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ลิงก์โลโก้ (URL)</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={config.logoUrl}
                      onChange={(e) => setConfig({...config, logoUrl: e.target.value})}
                      placeholder="https://..."
                      className={`flex-1 p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 ${t.ring}`}
                    />
                    <button onClick={() => saveConfig(config)} className={`px-4 py-2 text-white rounded-lg ${t.btn}`}>บันทึก</button>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-100">
                  <label className="block text-sm font-medium text-gray-700 mb-1">รหัส PIN สำหรับ Admin (ตัวเลข)</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={config.adminPin}
                      onChange={(e) => setConfig({...config, adminPin: e.target.value})}
                      className={`w-32 p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 ${t.ring}`}
                    />
                    <button onClick={() => saveConfig(config)} className={`px-4 py-2 text-white rounded-lg ${t.btn}`}>เปลี่ยน PIN</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* PIN Login Modal */}
      {showPinModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl relative overflow-hidden">
            <div className={`absolute top-0 left-0 right-0 h-2 ${t.color}`}></div>
            <div className="text-center mb-6 mt-2">
               <div className={`w-16 h-16 rounded-full ${t.bgSoft} flex items-center justify-center mx-auto mb-3`}>
                  <Key size={32} className={t.textSub} />
               </div>
               <h3 className="text-xl font-bold text-gray-900">เข้าสู่โหมดผู้ดูแล (Admin)</h3>
               <p className="text-sm text-gray-500 mt-1">กรุณากรอกรหัส PIN</p>
               <p className="text-xs text-orange-500 mt-1">(ค่าเริ่มต้นคือ 123456)</p>
            </div>
            
            <form onSubmit={handleAdminLogin}>
              <input 
                type="password"
                pattern="[0-9]*"
                inputMode="numeric"
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className={`w-full text-center text-3xl tracking-[0.5em] p-3 border-2 border-gray-200 rounded-xl outline-none focus:border-transparent focus:ring-4 ${t.ring} font-mono mb-6 transition-all`}
                placeholder="••••••"
              />
              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="flex-1 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold transition-colors"
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit"
                  className={`flex-1 py-3 text-white rounded-xl font-bold shadow-md transition-colors ${t.btn}`}
                >
                  ยืนยัน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around py-2 px-2 pb-safe z-30 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <NavButton active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} icon={<List size={24} />} label="เช็คของ" themeClasses={t} />
        <NavButton active={activeTab === 'restock'} onClick={() => setActiveTab('restock')} icon={<ShoppingCart size={24} />} label="เติมของ" badge={restockList.length} themeClasses={t} />
        {isAdmin && <NavButton active={activeTab === 'central'} onClick={() => setActiveTab('central')} icon={<Warehouse size={24} />} label="คลังกลาง" themeClasses={t} />}
        {isAdmin && <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard size={24} />} label="ตั้งค่า" themeClasses={t} />}
        <NavButton active={activeTab === 'add'} onClick={() => setActiveTab('add')} icon={<Plus size={24} />} label="เพิ่มรายการ" themeClasses={t} />
      </nav>
    </div>
  );
}

const NavButton = ({ active, onClick, icon, label, badge, themeClasses }) => (
  <button onClick={onClick} className={`flex flex-col items-center justify-center w-full py-1 rounded-lg relative ${active ? `${themeClasses.navActive} font-bold` : 'text-gray-400 hover:text-gray-600'}`}>
    <div className="relative">
      {icon}
      {badge > 0 && <span className={`absolute -top-2 -right-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white shadow-sm ${themeClasses.badge}`}>{badge}</span>}
    </div>
    <span className="text-xs mt-1">{label}</span>
  </button>
);

const AddItemForm = ({ onAdd, themeClasses }) => {
  const [formData, setFormData] = useState({ name: '', category: '', target: 10, image: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) return;
    setIsSubmitting(true);
    await onAdd(formData);
    setIsSubmitting(false);
  };

  const t = themeClasses;

  return (
    <div className={`bg-white p-6 rounded-xl shadow-sm border ${t.border}`}>
      <h2 className={`text-lg font-bold mb-4 flex items-center gap-2 ${t.textHead}`}>
        <Plus size={20} className={t.textSub} /> เพิ่มวัตถุดิบ/สินค้าใหม่
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อวัตถุดิบ</label>
          <input required type="text" className={`w-full p-2 border border-gray-300 rounded-lg focus:ring-2 ${t.ring} ${t.focusBorder} outline-none`} 
            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="เช่น หมูหมัก, ผักกาดขาว" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">หมวดหมู่</label>
          <input type="text" className={`w-full p-2 border border-gray-300 rounded-lg focus:ring-2 ${t.ring} ${t.focusBorder} outline-none`} 
            value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="เช่น เนื้อสัตว์, ผักสด" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">เป้าหมายสต๊อก (ต่อสาขา)</label>
          <input type="number" className={`w-full p-2 border border-gray-300 rounded-lg focus:ring-2 ${t.ring} ${t.focusBorder} outline-none`} 
            value={formData.target} onChange={e => setFormData({...formData, target: parseInt(e.target.value) || 0})} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ลิงก์รูปภาพ (URL)</label>
          <input type="text" className={`w-full p-2 border border-gray-300 rounded-lg focus:ring-2 ${t.ring} ${t.focusBorder} outline-none`} 
            value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} placeholder="https://..." />
        </div>
        <button type="submit" disabled={isSubmitting} className={`w-full text-white py-3 rounded-lg font-bold mt-4 disabled:bg-gray-400 shadow-md ${t.btn}`}>
          {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
        </button>
      </form>
    </div>
  );
};