import React, { useState, useEffect } from 'react';
import { Calculator, DollarSign, TrendingUp, Package, Globe, Percent, RefreshCw, ArrowRight, Target, Info, ShoppingCart, Sparkles, Lightbulb, BarChart3 } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';

const InputField = ({ label, value, onChange, prefix, suffix, step = "1", tooltip, disabled, helperText }: any) => (
  <div className="flex flex-col gap-1.5 mb-4">
    <div className="flex justify-between items-center">
      <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
        {label}
        {tooltip && (
          <span className="text-gray-400 hover:text-gray-600 cursor-help" title={tooltip}>
            <Info size={14} />
          </span>
        )}
      </label>
    </div>
    <div className="relative">
      {prefix && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <span className="text-gray-500 sm:text-sm font-medium">{prefix}</span>
        </div>
      )}
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        step={step}
        disabled={disabled}
        className={`block w-full rounded-lg border-gray-200 px-3 py-2.5 text-gray-900 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none sm:text-sm border transition-colors ${prefix ? 'pl-9' : ''} ${suffix ? 'pr-9' : ''} ${disabled ? 'bg-gray-100 opacity-70 cursor-not-allowed' : 'bg-gray-50'}`}
      />
      {suffix && (
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <span className="text-gray-500 sm:text-sm font-medium">{suffix}</span>
        </div>
      )}
    </div>
    {helperText && (
      <div className="text-xs text-gray-500 mt-0.5">{helperText}</div>
    )}
  </div>
);

const SectionCard = ({ title, icon: Icon, children }: any) => (
  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
    <div className="px-5 py-4 border-b border-gray-50 bg-gray-50/50 flex items-center gap-2">
      <div className="p-1.5 bg-white rounded-md shadow-sm border border-gray-100">
        <Icon size={16} className="text-blue-600" />
      </div>
      <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
    </div>
    <div className="p-5">
      {children}
    </div>
  </div>
);

const FBE_FEE_CONFIG = [
  // Envelope Small
  {
    maxL: 20, maxW: 15, maxH: 1, maxWeight: 7000,
    weightTiers: [
      { max: 50, fee: 3.30 },
      { max: 100, fee: 3.40 },
      { max: 250, fee: 3.60 },
      { max: 500, fee: 3.80 },
      { max: 1000, fee: 4.00 },
      { max: 1500, fee: 4.20 },
      { max: 2000, fee: 4.40 }
    ],
    baseWeightForExtra: 2000, baseFeeForExtra: 4.40, extraWeightStep: 1000, extraWeightFee: 0.5
  },
  // Envelope Medium
  {
    maxL: 25, maxW: 18, maxH: 2, maxWeight: 9000,
    weightTiers: [
      { max: 100, fee: 3.60 },
      { max: 250, fee: 3.80 },
      { max: 500, fee: 4.00 },
      { max: 1000, fee: 4.20 },
      { max: 2000, fee: 4.50 }
    ],
    baseWeightForExtra: 2000, baseFeeForExtra: 4.50, extraWeightStep: 1000, extraWeightFee: 0.5
  },
  // Envelope Large
  {
    maxL: 33, maxW: 23, maxH: 2.5, maxWeight: 12000,
    weightTiers: [
      { max: 100, fee: 3.80 },
      { max: 250, fee: 4.00 },
      { max: 500, fee: 4.20 },
      { max: 1000, fee: 4.40 },
      { max: 1500, fee: 4.50 },
      { max: 2000, fee: 4.60 }
    ],
    baseWeightForExtra: 2000, baseFeeForExtra: 4.60, extraWeightStep: 1000, extraWeightFee: 0.5
  },
  // Envelope Extra Large
  {
    maxL: 33, maxW: 23, maxH: 5, maxWeight: 12000,
    weightTiers: [
      { max: 250, fee: 4.10 },
      { max: 500, fee: 4.30 },
      { max: 1000, fee: 4.50 },
      { max: 1500, fee: 4.75 },
      { max: 2000, fee: 5.00 }
    ],
    baseWeightForExtra: 2000, baseFeeForExtra: 5.00, extraWeightStep: 1000, extraWeightFee: 0.5
  },
  // Parcel Small 1
  {
    maxL: 25, maxW: 15, maxH: 10, maxWeight: 12000,
    weightTiers: [
      { max: 250, fee: 4.50 },
      { max: 500, fee: 4.70 },
      { max: 1000, fee: 4.90 },
      { max: 2000, fee: 5.20 }
    ],
    baseWeightForExtra: 2000, baseFeeForExtra: 5.20, extraWeightStep: 1000, extraWeightFee: 0.5
  },
  // Parcel Small 2
  {
    maxL: 34, maxW: 17, maxH: 12, maxWeight: 12000,
    weightTiers: [
      { max: 250, fee: 5.00 },
      { max: 500, fee: 5.20 },
      { max: 1000, fee: 5.40 },
      { max: 1500, fee: 5.60 },
      { max: 2000, fee: 5.80 }
    ],
    baseWeightForExtra: 2000, baseFeeForExtra: 5.80, extraWeightStep: 1000, extraWeightFee: 0.5
  },
  // Parcel Medium 1
  {
    maxL: 40, maxW: 25, maxH: 18, maxWeight: 15000,
    weightTiers: [
      { max: 250, fee: 5.20 },
      { max: 500, fee: 5.40 },
      { max: 1000, fee: 5.60 },
      { max: 1500, fee: 5.80 },
      { max: 2000, fee: 6.00 }
    ],
    baseWeightForExtra: 2000, baseFeeForExtra: 6.00, extraWeightStep: 1000, extraWeightFee: 0.5
  },
  // Parcel Medium 2
  {
    maxL: 45, maxW: 34, maxH: 26, maxWeight: 17000,
    weightTiers: [
      { max: 250, fee: 5.50 },
      { max: 500, fee: 5.70 },
      { max: 1000, fee: 5.90 },
      { max: 1500, fee: 6.10 },
      { max: 2000, fee: 6.30 }
    ],
    baseWeightForExtra: 2000, baseFeeForExtra: 6.30, extraWeightStep: 1000, extraWeightFee: 0.5
  },
  // Parcel Large 1
  {
    maxL: 50, maxW: 40, maxH: 35, maxWeight: 25000,
    weightTiers: [
      { max: 1000, fee: 6.50 },
      { max: 2000, fee: 6.80 },
      { max: 3000, fee: 7.10 }
    ],
    baseWeightForExtra: 3000, baseFeeForExtra: 7.10, extraWeightStep: 1000, extraWeightFee: 0.5
  },
  // Parcel Large 2
  {
    maxL: 61, maxW: 46, maxH: 46, maxWeight: 42000,
    weightTiers: [
      { max: 1000, fee: 7.00 },
      { max: 1250, fee: 7.20 },
      { max: 1500, fee: 7.40 },
      { max: 1750, fee: 7.60 },
      { max: 2000, fee: 7.80 },
      { max: 3000, fee: 8.30 }
    ],
    baseWeightForExtra: 3000, baseFeeForExtra: 8.30, extraWeightStep: 1000, extraWeightFee: 0.5
  },
  // Parcel Extra Large 1
  {
    maxL: 90, maxW: 50, maxH: 50, maxWeight: 50000,
    weightTiers: [
      { max: 1000, fee: 7.80 },
      { max: 2000, fee: 8.50 },
      { max: 3000, fee: 9.20 }
    ],
    baseWeightForExtra: 3000, baseFeeForExtra: 9.20, extraWeightStep: 1000, extraWeightFee: 0.8
  },
  // Parcel Extra Large 2
  {
    maxL: 120, maxW: 60, maxH: 60, maxWeight: 62000,
    weightTiers: [
      { max: 1000, fee: 8.50 },
      { max: 2000, fee: 9.50 },
      { max: 3000, fee: 10.50 }
    ],
    baseWeightForExtra: 3000, baseFeeForExtra: 10.50, extraWeightStep: 1000, extraWeightFee: 1.0
  },
  // Bulky
  {
    maxL: 120, maxW: 80, maxH: 80, maxWeight: 65000,
    weightTiers: [
      { max: 5000, fee: 15.00 },
      { max: 10000, fee: 20.00 }
    ],
    baseWeightForExtra: 10000, baseFeeForExtra: 20.00, extraWeightStep: 1000, extraWeightFee: 1.0
  }
];

const OVERSIZED_CONFIG = {
  baseWeight: 10000,
  baseFee: 25.00,
  extraWeightStep: 1000,
  extraWeightFee: 1.0,
  roundingThreshold: 60000,
  roundingStep: 5000
};

const calculateFbeFee = (actualWeight: string, length: string, width: string, height: string): number => {
  const vActualWeight = parseFloat(actualWeight);
  const vLength = parseFloat(length);
  const vWidth = parseFloat(width);
  const vHeight = parseFloat(height);
  
  // Input validation
  if (
    isNaN(vActualWeight) || vActualWeight <= 0 ||
    isNaN(vLength) || vLength <= 0 ||
    isNaN(vWidth) || vWidth <= 0 ||
    isNaN(vHeight) || vHeight <= 0
  ) {
    console.warn("calculateFbeFee: Invalid or zero dimensions/weight provided. Returning fee 0.", { actualWeight, length, width, height });
    return 0;
  }
  
  // Sort dimensions descending (L x W x H)
  const d = [vLength, vWidth, vHeight].sort((a, b) => b - a);
  const l = d[0], w = d[1], h = d[2];
  const w_g = vActualWeight * 1000;
  
  console.debug(`calculateFbeFee: Processing item with L:${l} W:${w} H:${h} Weight(g):${w_g}`);

  // Find matching tier in config
  const matchedTier = FBE_FEE_CONFIG.find(
    tier => l <= tier.maxL && w <= tier.maxW && h <= tier.maxH && w_g <= tier.maxWeight
  );

  if (matchedTier) {
    console.debug(`calculateFbeFee: Matched tier (Max L:${matchedTier.maxL}, W:${matchedTier.maxW}, H:${matchedTier.maxH}, Weight:${matchedTier.maxWeight})`);
    // Check weight tiers
    for (const wt of matchedTier.weightTiers) {
      if (w_g <= wt.max) {
        console.debug(`calculateFbeFee: Applied standard weight tier (Max ${wt.max}g). Fee: ${wt.fee}`);
        return wt.fee;
      }
    }
    // If exceeds all defined weight tiers, calculate extra weight fee
    const extraFee = matchedTier.baseFeeForExtra + Math.ceil((w_g - matchedTier.baseWeightForExtra) / matchedTier.extraWeightStep) * matchedTier.extraWeightFee;
    console.debug(`calculateFbeFee: Applied extra weight calculation for tier. Fee: ${extraFee}`);
    return extraFee;
  }

  // Fallback for oversized items
  console.debug("calculateFbeFee: No standard tier matched. Applying oversized fallback logic.");
  let calcWeight = w_g;
  if (calcWeight > OVERSIZED_CONFIG.roundingThreshold) {
    calcWeight = Math.ceil(calcWeight / OVERSIZED_CONFIG.roundingStep) * OVERSIZED_CONFIG.roundingStep;
    console.debug(`calculateFbeFee: Oversized weight exceeded threshold, rounded to ${calcWeight}g`);
  }
  if (calcWeight <= OVERSIZED_CONFIG.baseWeight) {
    console.debug(`calculateFbeFee: Oversized item within base weight. Fee: ${OVERSIZED_CONFIG.baseFee}`);
    return OVERSIZED_CONFIG.baseFee;
  }
  const oversizedFee = OVERSIZED_CONFIG.baseFee + Math.ceil((calcWeight - OVERSIZED_CONFIG.baseWeight) / OVERSIZED_CONFIG.extraWeightStep) * OVERSIZED_CONFIG.extraWeightFee;
  console.debug(`calculateFbeFee: Oversized item with extra weight. Fee: ${oversizedFee}`);
  return oversizedFee;
};

export default function App() {
  // Inputs (stored as strings to allow easy typing of decimals)
  const [productCostCny, setProductCostCny] = useState("30");
  const [packagingCostCny, setPackagingCostCny] = useState("1");
  const [otherCostCny, setOtherCostCny] = useState("0");
  
  // Shipping Inputs
  const [shippingMethod, setShippingMethod] = useState("air");
  const [actualWeight, setActualWeight] = useState("0.5");
  const [length, setLength] = useState("10");
  const [width, setWidth] = useState("10");
  const [height, setHeight] = useState("10");
  const [airFreightRate, setAirFreightRate] = useState("60");
  const [landFreightRate, setLandFreightRate] = useState("20");
  const [volumetricDivisor, setVolumetricDivisor] = useState("6000");
  
  const [cnyPerRon, setCnyPerRon] = useState("1.55");
  const [isFetchingRate, setIsFetchingRate] = useState(false);
  
  const fetchExchangeRate = async () => {
    setIsFetchingRate(true);
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/RON');
      const data = await response.json();
      if (data && data.rates && data.rates.CNY) {
        setCnyPerRon(data.rates.CNY.toFixed(4));
      }
    } catch (error) {
      console.error("Failed to fetch exchange rate:", error);
    } finally {
      setIsFetchingRate(false);
    }
  };

  // Auto-calculate FBE Fee based on actual weight and dimensions
  useEffect(() => {
    const fee = calculateFbeFee(actualWeight, length, width, height);
    setLastMileDeliveryRon(fee.toFixed(2));
  }, [actualWeight, length, width, height]);
  
  const [targetPriceRon, setTargetPriceRon] = useState("100");
  const [commissionRate, setCommissionRate] = useState("15");
  const [adsRate, setAdsRate] = useState("5");
  const [vatRate, setVatRate] = useState("20");
  const [lastMileDeliveryRon, setLastMileDeliveryRon] = useState("15");
  const [storageDays, setStorageDays] = useState("30");
  const [storageSeason, setStorageSeason] = useState("jan-sept");
  const [fbeStorageFeeRon, setFbeStorageFeeRon] = useState("0");
  const [isGenius, setIsGenius] = useState(true);
  const [geniusOrderValueRon, setGeniusOrderValueRon] = useState("100");

  // Auto-calculate FBE Storage Fee
  useEffect(() => {
    const days = parseInt(storageDays) || 0;
    const vLength = parseFloat(length) || 0;
    const vWidth = parseFloat(width) || 0;
    const vHeight = parseFloat(height) || 0;
    const volumeM3 = (vLength * vWidth * vHeight) / 1000000;
    
    let totalFee = 0;
    const isPeak = storageSeason === 'oct-dec';
    
    for (let i = 1; i <= days; i++) {
      let dailyRate = 0;
      if (i <= 30) dailyRate = 0;
      else if (i <= 60) dailyRate = isPeak ? 2.00 : 1.50;
      else if (i <= 90) dailyRate = isPeak ? 2.50 : 2.00;
      else if (i <= 180) dailyRate = isPeak ? 3.00 : 2.50;
      else if (i <= 270) dailyRate = isPeak ? 5.00 : 4.50;
      else if (i <= 365) dailyRate = isPeak ? 6.00 : 5.50;
      else if (i <= 455) dailyRate = isPeak ? 8.00 : 7.00;
      else dailyRate = isPeak ? 8.00 : 7.00;
      
      totalFee += dailyRate * volumeM3;
    }
    
    setFbeStorageFeeRon(totalFee.toFixed(2));
  }, [storageDays, storageSeason, length, width, height]);

  const [targetProfitMargin, setTargetProfitMargin] = useState("20");
  const [targetProfitGoalRon, setTargetProfitGoalRon] = useState("30");
  const [productCategory, setProductCategory] = useState("3C电子 (Electronics)");
  const [competitorPrice, setCompetitorPrice] = useState("");
  const [aiAdvice, setAiAdvice] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Parse values
  const vProductCost = parseFloat(productCostCny) || 0;
  const vPackagingCost = parseFloat(packagingCostCny) || 0;
  const vOtherCost = parseFloat(otherCostCny) || 0;
  
  const vActualWeight = parseFloat(actualWeight) || 0;
  const vLength = parseFloat(length) || 0;
  const vWidth = parseFloat(width) || 0;
  const vHeight = parseFloat(height) || 0;
  const vAirRate = parseFloat(airFreightRate) || 0;
  const vLandRate = parseFloat(landFreightRate) || 0;
  const vDivisor = parseFloat(volumetricDivisor) || 6000;
  
  const vCnyPerRon = parseFloat(cnyPerRon) || 1;
  const vTargetPrice = parseFloat(targetPriceRon) || 0;
  const vCommissionRate = parseFloat(commissionRate) || 0;
  const vAdsRate = parseFloat(adsRate) || 0;
  const vVatRate = parseFloat(vatRate) || 0;
  const vLastMileDelivery = parseFloat(lastMileDeliveryRon) || 0;
  const vFbeStorageFee = parseFloat(fbeStorageFeeRon) || 0;
  const vGeniusOrderValue = parseFloat(geniusOrderValueRon) || 0;
  const vTargetProfitMargin = parseFloat(targetProfitMargin) || 0;
  const vTargetProfitGoalRon = parseFloat(targetProfitGoalRon) || 0;

  // Shipping Calculations
  const volumetricWeight = (vLength * vWidth * vHeight) / vDivisor;
  const chargeableWeight = Math.max(vActualWeight, volumetricWeight);
  const calculatedShippingCny = chargeableWeight * (shippingMethod === 'air' ? vAirRate : vLandRate);

  // Calculations
  const totalCostCny = vProductCost + calculatedShippingCny + vPackagingCost + vOtherCost;
  const totalCostRon = totalCostCny / vCnyPerRon;

  const priceExclVatRon = vTargetPrice / (1 + vVatRate / 100);
  const vatAmountRon = vTargetPrice - priceExclVatRon;
  const commissionRon = priceExclVatRon * (vCommissionRate / 100);
  const adsCostRon = vTargetPrice * (vAdsRate / 100);
  
  let geniusFeeRon = 0;
  if (isGenius) {
    if (vGeniusOrderValue < 40) geniusFeeRon = 3;
    else if (vGeniusOrderValue < 50) geniusFeeRon = 4;
    else if (vGeniusOrderValue < 75) geniusFeeRon = 5;
    else geniusFeeRon = 8;
  }

  const totalDeductionsRon = vatAmountRon + commissionRon + adsCostRon + vLastMileDelivery + vFbeStorageFee + geniusFeeRon;
  
  const netProfitRon = vTargetPrice - totalCostRon - totalDeductionsRon;
  const netProfitCny = netProfitRon * vCnyPerRon;
  const profitMargin = vTargetPrice > 0 ? (netProfitRon / vTargetPrice) * 100 : 0;
  const roi = totalCostRon > 0 ? (netProfitRon / totalCostRon) * 100 : 0;

  // Reverse calculation for target pricing
  const calculatePriceForMargin = (targetMarginPercent: number) => {
    const v = vVatRate / 100;
    const c = vCommissionRate / 100;
    const a = vAdsRate / 100;
    const m = targetMarginPercent / 100;
    // Since Commission = (Price / (1 + v)) * c
    // Price = Fixed + [Price - Price/(1+v)] + [Price/(1+v) * c] + Price*a + Price*m
    // Price * [ (1 - c) / (1 + v) - a - m ] = Fixed
    const denominator = ((1 - c) / (1 + v)) - a - m;
    return denominator > 0 ? (totalCostRon + vLastMileDelivery + vFbeStorageFee + geniusFeeRon) / denominator : 0;
  };

  const calculatePriceForFixedProfit = (targetProfit: number) => {
    const v = vVatRate / 100;
    const c = vCommissionRate / 100;
    const a = vAdsRate / 100;
    const denominator = ((1 - c) / (1 + v)) - a;
    return denominator > 0 ? (totalCostRon + vLastMileDelivery + vFbeStorageFee + geniusFeeRon + targetProfit) / denominator : 0;
  };

  const suggestedPriceRon = calculatePriceForMargin(vTargetProfitMargin);
  const suggestedPriceForGoalRon = calculatePriceForFixedProfit(vTargetProfitGoalRon);
  const aggressivePriceRon = calculatePriceForMargin(Math.max(5, vTargetProfitMargin - 10));
  const premiumPriceRon = calculatePriceForMargin(vTargetProfitMargin + 10);

  const chartData = [
    { name: '成本 (Cost)', value: totalCostRon, color: '#3b82f6' },
    { name: '佣金 (Commission)', value: commissionRon, color: '#a855f7' },
    { name: '广告 (Ads)', value: adsCostRon, color: '#ec4899' },
    { name: '增值税 (VAT)', value: vatAmountRon, color: '#f59e0b' },
    { name: 'FBE 履约费', value: vLastMileDelivery, color: '#f97316' },
    { name: 'FBE 仓储费', value: vFbeStorageFee, color: '#14b8a6' },
    ...(isGenius ? [{ name: 'Genius 贡献费', value: geniusFeeRon, color: '#6366f1' }] : []),
    ...(netProfitRon > 0 ? [{ name: '利润 (Profit)', value: netProfitRon, color: '#10b981' }] : [])
  ].filter(item => item.value > 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900 text-white text-xs rounded py-1 px-2 shadow-lg border border-gray-700">
          <p className="font-medium">{`${payload[0].name} : ${payload[0].value.toFixed(2)} RON`}</p>
          <p className="text-gray-300">{`占比: ${((payload[0].value / vTargetPrice) * 100).toFixed(1)}%`}</p>
        </div>
      );
    }
    return null;
  };

  const generatePricingStrategy = async () => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `You are an expert e-commerce consultant for eMAG Romania.
      A cross-border seller from China is selling a product.
      - Category: ${productCategory}
      - Total Landed Cost: ${totalCostRon.toFixed(2)} RON
      - Target Profit Margin: ${vTargetProfitMargin}%
      - Calculated Target Price: ${suggestedPriceRon.toFixed(2)} RON
      - Competitor Price Range: ${competitorPrice ? competitorPrice + ' RON' : 'Unknown'}

      Provide a concise, intelligent pricing strategy in Chinese (max 150 words).
      Include:
      1. Recommended pricing tier (Penetration/Aggressive, Match/Competitive, or Premium) based on the data.
      2. 2 actionable tips for the Romanian market (e.g., eMAG Genius, psychological pricing like .99, bundling, perceived value).
      Format with clear bullet points. Do not use markdown headers, just bold text.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      setAiAdvice(response.text || "No advice generated.");
    } catch (error) {
      console.error("AI Generation Error:", error);
      setAiAdvice("无法生成建议，请检查 API 密钥或稍后再试。(Failed to generate advice)");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-900 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Calculator size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">eMAG Romania</h1>
              <p className="text-xs text-gray-500 font-medium">Profit & Pricing Calculator</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-sm font-medium text-gray-500">
            <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
              <RefreshCw size={14} className="text-gray-400" />
              <span>1 RON = {vCnyPerRon.toFixed(2)} CNY</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-5 space-y-6">
            
            <SectionCard title="采购与物流成本 (CNY)" icon={Package}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                <InputField label="商品采购价" value={productCostCny} onChange={setProductCostCny} prefix="¥" tooltip="Product Cost" helperText={`≈ ${(vProductCost / vCnyPerRon).toFixed(2)} RON`} />
                <InputField label="包装费" value={packagingCostCny} onChange={setPackagingCostCny} prefix="¥" tooltip="Packaging Cost" helperText={`≈ ${(vPackagingCost / vCnyPerRon).toFixed(2)} RON`} />
                <div className="sm:col-span-2">
                  <InputField label="其他成本" value={otherCostCny} onChange={setOtherCostCny} prefix="¥" tooltip="Other Costs (e.g., labeling, prep)" helperText={`≈ ${(vOtherCost / vCnyPerRon).toFixed(2)} RON`} />
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100">
                <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-1">国际运费计算 (International Shipping)</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 mb-2">
                  <div className="flex flex-col gap-1.5 mb-4">
                    <label className="text-sm font-medium text-gray-700">运输方式 (Method)</label>
                    <div className="flex bg-gray-100 p-1 rounded-lg">
                      <button onClick={() => setShippingMethod('air')} className={`flex-1 text-sm py-1.5 rounded-md transition-colors ${shippingMethod === 'air' ? 'bg-white shadow-sm font-medium text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>空运</button>
                      <button onClick={() => setShippingMethod('land')} className={`flex-1 text-sm py-1.5 rounded-md transition-colors ${shippingMethod === 'land' ? 'bg-white shadow-sm font-medium text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>陆运</button>
                    </div>
                  </div>
                  <InputField label="体积重基数" value={volumetricDivisor} onChange={setVolumetricDivisor} tooltip="Volumetric Divisor (通常为 6000)" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <InputField label="空运单价 (¥/kg)" value={airFreightRate} onChange={setAirFreightRate} prefix="¥" />
                  <InputField label="陆运单价 (¥/kg)" value={landFreightRate} onChange={setLandFreightRate} prefix="¥" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <InputField label="实重 (Actual Weight)" value={actualWeight} onChange={setActualWeight} suffix="kg" />
                  <div className="flex flex-col gap-1.5 mb-4">
                    <label className="text-sm font-medium text-gray-700">尺寸 (L x W x H cm)</label>
                    <div className="flex items-center gap-1">
                      <input type="number" value={length} onChange={e=>setLength(e.target.value)} className="w-full rounded-lg border-gray-200 bg-gray-50 px-1 py-2.5 text-center text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none border" placeholder="长" />
                      <span className="text-gray-400 text-xs">×</span>
                      <input type="number" value={width} onChange={e=>setWidth(e.target.value)} className="w-full rounded-lg border-gray-200 bg-gray-50 px-1 py-2.5 text-center text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none border" placeholder="宽" />
                      <span className="text-gray-400 text-xs">×</span>
                      <input type="number" value={height} onChange={e=>setHeight(e.target.value)} className="w-full rounded-lg border-gray-200 bg-gray-50 px-1 py-2.5 text-center text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none border" placeholder="高" />
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-3 flex justify-between items-center border border-blue-100">
                  <div className="text-xs text-blue-800">
                    <div>体积重: {volumetricWeight.toFixed(2)} kg</div>
                    <div>计费重: <span className="font-bold">{chargeableWeight.toFixed(2)} kg</span></div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-blue-600 mb-0.5">计算运费</div>
                    <div className="text-lg font-bold text-blue-900">¥{calculatedShippingCny.toFixed(2)}</div>
                    <div className="text-xs text-blue-700 mt-0.5">≈ {(calculatedShippingCny / vCnyPerRon).toFixed(2)} RON</div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                <span className="text-sm font-medium text-gray-500">总成本 (Total Cost)</span>
                <div className="text-right">
                  <span className="text-lg font-bold text-gray-900">¥{totalCostCny.toFixed(2)}</span>
                  <span className="text-xs text-gray-500 ml-2">≈ {totalCostRon.toFixed(2)} RON</span>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="eMAG 平台费用 (RON)" icon={Globe}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                <div className="sm:col-span-2">
                  <InputField label="目标售价 (含税)" value={targetPriceRon} onChange={setTargetPriceRon} suffix="RON" tooltip="Target Selling Price (incl. VAT)" />
                </div>
                <div className="sm:col-span-2">
                  <InputField label="税前售价 (不含税)" value={priceExclVatRon.toFixed(2)} onChange={() => {}} suffix="RON" tooltip="Price excluding VAT" disabled={true} />
                </div>
                <InputField label="平台佣金率" value={commissionRate} onChange={setCommissionRate} suffix="%" tooltip="Commission Rate" helperText={`实际扣费: ${commissionRon.toFixed(2)} RON`} />
                <InputField label="广告费率" value={adsRate} onChange={setAdsRate} suffix="%" tooltip="Advertising Cost Percentage (eMAG Ads)" helperText={`实际扣费: ${adsCostRon.toFixed(2)} RON`} />
                <InputField label="增值税率 (VAT)" value={vatRate} onChange={setVatRate} suffix="%" tooltip="Fixed at 20%" disabled={true} helperText={`实际扣费: ${vatAmountRon.toFixed(2)} RON`} />
                <InputField label="FBE 履约费" value={lastMileDeliveryRon} onChange={setLastMileDeliveryRon} suffix="RON" tooltip="FBE Fulfillment Fee (Auto-calculated based on weight, can be manually edited)" />
                
                <div className="sm:col-span-2 mt-2 pt-4 border-t border-gray-100">
                  <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-1">FBE 仓储费 (Storage Fee)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                    <InputField label="预计仓储天数" value={storageDays} onChange={setStorageDays} suffix="天" tooltip="Estimated days in FBE warehouse" />
                    <div className="flex flex-col gap-1.5 mb-4">
                      <label className="text-sm font-medium text-gray-700">入仓季节 (Season)</label>
                      <select 
                        value={storageSeason}
                        onChange={(e) => setStorageSeason(e.target.value)}
                        className="block w-full rounded-lg border-gray-200 bg-gray-50 px-3 py-2.5 text-gray-900 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none sm:text-sm border transition-colors"
                      >
                        <option value="jan-sept">淡季 (1月-9月)</option>
                        <option value="oct-dec">旺季 (10月-12月)</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <InputField label="FBE 仓储费" value={fbeStorageFeeRon} onChange={setFbeStorageFeeRon} suffix="RON" tooltip="Auto-calculated based on volume and days" />
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2 mt-2 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-gray-700 flex items-center gap-1">Genius 贡献费 (Genius Fee)</h3>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={isGenius} 
                        onChange={(e) => setIsGenius(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-600">参与 Genius 项目</span>
                    </label>
                  </div>
                  {isGenius && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <InputField label="预计订单中 Genius 产品总价" value={geniusOrderValueRon} onChange={setGeniusOrderValueRon} suffix="RON" tooltip="Total price of Genius products in the order (incl. VAT)" />
                      <div className="flex flex-col gap-1.5 mb-4">
                        <label className="text-sm font-medium text-gray-700">Genius 贡献费</label>
                        <div className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-gray-900 sm:text-sm">
                          {geniusFeeRon.toFixed(2)} RON
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </SectionCard>

            <SectionCard title="汇率设置" icon={RefreshCw}>
              <div className="flex flex-col sm:flex-row sm:items-start gap-3 -mb-2">
                <div className="w-full sm:flex-1">
                  <InputField label="1 RON 兑换 CNY" value={cnyPerRon} onChange={setCnyPerRon} step="0.0001" tooltip="Exchange Rate (RON to CNY)" />
                </div>
                <div className="sm:pt-6 w-full sm:w-auto mb-4 sm:mb-0">
                  <button
                    onClick={fetchExchangeRate}
                    disabled={isFetchingRate}
                    className="w-full sm:w-auto px-4 py-2.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 h-[42px]"
                  >
                    <RefreshCw size={16} className={isFetchingRate ? "animate-spin" : ""} />
                    <span className="text-sm font-medium">获取实时汇率</span>
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-500">默认固定汇率为 1.55，您也可以手动修改或点击获取实时汇率。</p>
            </SectionCard>

            <SectionCard title="市场与竞品信息 (Market Context)" icon={BarChart3}>
              <div className="flex flex-col gap-1.5 mb-4">
                <label className="text-sm font-medium text-gray-700">产品类目 (Category)</label>
                <select 
                  value={productCategory}
                  onChange={(e) => setProductCategory(e.target.value)}
                  className="block w-full rounded-lg border-gray-200 bg-gray-50 px-3 py-2.5 text-gray-900 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none sm:text-sm border transition-colors"
                >
                  <option value="3C电子 (Electronics)">3C电子 (Electronics)</option>
                  <option value="家居园艺 (Home & Garden)">家居园艺 (Home & Garden)</option>
                  <option value="美妆个护 (Beauty & Health)">美妆个护 (Beauty & Health)</option>
                  <option value="母婴玩具 (Toys & Baby)">母婴玩具 (Toys & Baby)</option>
                  <option value="运动户外 (Sports & Outdoors)">运动户外 (Sports & Outdoors)</option>
                  <option value="汽车配件 (Auto Parts)">汽车配件 (Auto Parts)</option>
                  <option value="其他 (Other)">其他 (Other)</option>
                </select>
              </div>
              <InputField label="竞品售价参考 (可选)" value={competitorPrice} onChange={setCompetitorPrice} suffix="RON" tooltip="Competitor Price Range" />
            </SectionCard>

          </div>

          {/* Right Column: Outputs */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Profit Analysis */}
            <div className="bg-gray-900 rounded-3xl shadow-xl overflow-hidden text-white">
              <div className="px-6 sm:px-8 py-6 border-b border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/20 rounded-xl">
                    <TrendingUp size={20} className="text-blue-400" />
                  </div>
                  <h2 className="text-lg font-semibold">利润分析 (Profit Analysis)</h2>
                </div>
              </div>
              
              <div className="p-6 sm:p-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mb-8">
                  <div>
                    <p className="text-sm font-medium text-gray-400 mb-1">净利润 (Net Profit)</p>
                    <div className="flex items-baseline gap-2">
                      <span className={`text-4xl font-bold tracking-tight ${netProfitRon >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {netProfitRon >= 0 ? '+' : ''}{netProfitRon.toFixed(2)}
                      </span>
                      <span className="text-lg text-gray-500 font-medium">RON</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">≈ ¥{netProfitCny.toFixed(2)} CNY</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-gray-400 mb-1">利润率 (Margin)</p>
                    <div className="flex items-baseline gap-2">
                      <span className={`text-4xl font-bold tracking-tight ${profitMargin >= 0 ? 'text-white' : 'text-red-400'}`}>
                        {profitMargin.toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">ROI: {roi.toFixed(1)}%</p>
                  </div>
                </div>

                {/* Breakdown Chart */}
                <div className="space-y-4 pt-4 border-t border-gray-800">
                  <div className="flex justify-between text-xs font-medium text-gray-400">
                    <span>售价构成 (Price Breakdown)</span>
                    <span>{vTargetPrice.toFixed(2)} RON</span>
                  </div>
                  
                  {vTargetPrice > 0 && (
                    <>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={chartData}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={2}
                              dataKey="value"
                            >
                              {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <RechartsTooltip content={<CustomTooltip />} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-6 pt-2">
                        {chartData.map((item, index) => (
                          <div key={index} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                              <span className="text-gray-400">{item.name}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-gray-300 font-medium">{item.value.toFixed(2)} RON</span>
                              <span className="text-gray-500 text-xs w-10 text-right">{((item.value / vTargetPrice) * 100).toFixed(1)}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Target Pricing Calculator */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 sm:px-8 py-6 border-b border-gray-50 flex items-center gap-3">
                <div className="p-2 bg-indigo-50 rounded-xl">
                  <Target size={20} className="text-indigo-600" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">反向定价计算 (Target Pricing)</h2>
              </div>
              
              <div className="p-6 sm:p-8 space-y-8">
                {/* Margin Goal */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-4">按目标利润率计算 (By Margin %)</p>
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="w-full sm:w-1/3">
                      <InputField 
                        label="目标利润率" 
                        value={targetProfitMargin} 
                        onChange={setTargetProfitMargin} 
                        suffix="%" 
                        step="1"
                      />
                    </div>
                    
                    <div className="hidden sm:flex items-center justify-center text-gray-300 pt-2">
                      <ArrowRight size={24} />
                    </div>
                    
                    <div className="w-full sm:flex-1 bg-indigo-50 rounded-2xl p-5 border border-indigo-100/50">
                      <p className="text-sm font-medium text-indigo-800 mb-1">建议售价 (含税)</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-indigo-900 tracking-tight">
                          {suggestedPriceRon > 0 ? suggestedPriceRon.toFixed(2) : "---"}
                        </span>
                        <span className="text-sm font-medium text-indigo-700">RON</span>
                      </div>
                      {suggestedPriceRon > 0 && (
                        <button 
                          onClick={() => setTargetPriceRon(suggestedPriceRon.toFixed(2))}
                          className="mt-3 text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors"
                        >
                          <ShoppingCart size={12} />
                          应用此售价
                        </button>
                      )}
                    </div>
                  </div>
                  {suggestedPriceRon <= 0 && vTargetProfitMargin > 0 && (
                    <div className="mt-2 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">
                      无法达到该利润率。请检查您的成本、佣金率或增值税是否过高。
                    </div>
                  )}
                </div>

                <div className="h-px bg-gray-100 w-full"></div>

                {/* Fixed Profit Goal */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-4">按目标利润额计算 (By Fixed Profit RON)</p>
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="w-full sm:w-1/3">
                      <InputField 
                        label="目标利润额" 
                        value={targetProfitGoalRon} 
                        onChange={setTargetProfitGoalRon} 
                        suffix="RON" 
                        step="1"
                      />
                    </div>
                    
                    <div className="hidden sm:flex items-center justify-center text-gray-300 pt-2">
                      <ArrowRight size={24} />
                    </div>
                    
                    <div className="w-full sm:flex-1 bg-emerald-50 rounded-2xl p-5 border border-emerald-100/50">
                      <p className="text-sm font-medium text-emerald-800 mb-1">建议售价 (含税)</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold text-emerald-900 tracking-tight">
                          {suggestedPriceForGoalRon > 0 ? suggestedPriceForGoalRon.toFixed(2) : "---"}
                        </span>
                        <span className="text-sm font-medium text-emerald-700">RON</span>
                      </div>
                      {suggestedPriceForGoalRon > 0 && (
                        <button 
                          onClick={() => setTargetPriceRon(suggestedPriceForGoalRon.toFixed(2))}
                          className="mt-3 text-xs font-medium text-emerald-600 hover:text-emerald-800 flex items-center gap-1 transition-colors"
                        >
                          <ShoppingCart size={12} />
                          应用此售价
                        </button>
                      )}
                    </div>
                  </div>
                  {suggestedPriceForGoalRon <= 0 && vTargetProfitGoalRon > 0 && (
                    <div className="mt-2 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">
                      无法达到该利润额。请检查您的成本、佣金率或增值税是否过高。
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Intelligent Pricing Strategy */}
            <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-3xl shadow-xl overflow-hidden text-white">
              <div className="px-6 sm:px-8 py-6 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/10 rounded-xl">
                    <Lightbulb size={20} className="text-yellow-300" />
                  </div>
                  <h2 className="text-lg font-semibold">智能定价策略 (Pricing Strategy)</h2>
                </div>
              </div>
              
              <div className="p-6 sm:p-8">
                {/* Pricing Tiers */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  <div className="bg-white/5 rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer" onClick={() => setTargetPriceRon(aggressivePriceRon.toFixed(2))}>
                    <div className="text-xs font-medium text-emerald-400 mb-1">激进/引流 (Aggressive)</div>
                    <div className="text-2xl font-bold">{aggressivePriceRon > 0 ? aggressivePriceRon.toFixed(2) : "---"}</div>
                    <div className="text-xs text-gray-400 mt-1">利润率: {Math.max(5, vTargetProfitMargin - 10)}%</div>
                  </div>
                  <div className="bg-white/10 rounded-2xl p-4 border border-indigo-400/30 hover:bg-white/20 transition-colors cursor-pointer relative" onClick={() => setTargetPriceRon(suggestedPriceRon.toFixed(2))}>
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-indigo-500 text-[10px] font-bold px-2 py-0.5 rounded-full">推荐 (Target)</div>
                    <div className="text-xs font-medium text-indigo-300 mb-1">稳健/对标 (Competitive)</div>
                    <div className="text-2xl font-bold">{suggestedPriceRon > 0 ? suggestedPriceRon.toFixed(2) : "---"}</div>
                    <div className="text-xs text-gray-400 mt-1">利润率: {vTargetProfitMargin}%</div>
                  </div>
                  <div className="bg-white/5 rounded-2xl p-4 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer" onClick={() => setTargetPriceRon(premiumPriceRon.toFixed(2))}>
                    <div className="text-xs font-medium text-purple-400 mb-1">溢价/利润 (Premium)</div>
                    <div className="text-2xl font-bold">{premiumPriceRon > 0 ? premiumPriceRon.toFixed(2) : "---"}</div>
                    <div className="text-xs text-gray-400 mt-1">利润率: {vTargetProfitMargin + 10}%</div>
                  </div>
                </div>

                {/* AI Insights */}
                <div className="bg-black/20 rounded-2xl p-5 border border-white/5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-purple-200">
                      <Sparkles size={16} className="text-purple-400" />
                      AI 市场洞察与建议
                    </div>
                    <button 
                      onClick={generatePricingStrategy}
                      disabled={isGenerating || totalCostRon <= 0}
                      className="px-4 py-1.5 bg-purple-500 hover:bg-purple-600 disabled:bg-purple-500/50 disabled:cursor-not-allowed text-white text-xs font-medium rounded-full transition-colors flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      {isGenerating ? (
                        <><RefreshCw size={12} className="animate-spin" /> 生成中...</>
                      ) : (
                        <><Sparkles size={12} /> 获取 AI 建议</>
                      )}
                    </button>
                  </div>
                  
                  <div className="text-sm text-gray-300 leading-relaxed min-h-[60px]">
                    {aiAdvice ? (
                      <div className="whitespace-pre-line">{aiAdvice}</div>
                    ) : (
                      <div className="text-gray-500 italic flex items-center justify-center h-full">
                        点击上方按钮，基于当前成本、类目和竞品数据生成智能定价策略。
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
