import React, { useState } from 'react';
import { Product, ProductNode } from '../types';
import { Lightbulb, Send, History, AlertTriangle, CheckCircle2, Info, Layers } from 'lucide-react';

interface SchemeGeneratorProps {
  products: Product[];
}

interface Change {
  material: string;
  attr: string;
  oldVal: string;
  newVal: string;
}

interface Scheme {
  name: string;
  description: string;
  changes: Change[];
  riskLevel: '高' | '中' | '低';
  riskAnalysis: string;
}

interface HistoryItem {
  timestamp: string;
  requirement: string;
  product: string;
  schemes: Scheme[];
}

export function SchemeGenerator({ products }: SchemeGeneratorProps) {
  const [currentProductId, setCurrentProductId] = useState<string>(products[0]?.id || '');
  const [requirement, setRequirement] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [currentSchemes, setCurrentSchemes] = useState<Scheme[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const currentProduct = products.find(p => p.id === currentProductId);

  const generateSchemes = (req: string, product: Product): Scheme[] => {
    const lowerReq = req.toLowerCase();
    const schemes: Scheme[] = [];

    // 触屏需求
    if (lowerReq.includes("触屏") || lowerReq.includes("触摸")) {
      schemes.push({
        name: "方案A: 标准触控升级",
        description: "更换为触控显示屏，升级驱动IC，新增触控传感器。",
        changes: [
          { material: "显示模块", attr: "触控", oldVal: "不支持", newVal: "支持" },
          { material: "液晶面板", attr: "面板类型", oldVal: "IPS", newVal: "IPS+触控层" },
          { material: "显示驱动IC", attr: "型号", oldVal: "TD4302", newVal: "TD4302-TP" }
        ],
        riskLevel: "中",
        riskAnalysis: "显示模块与主板之间需新增I2C电信号交互用于传输触控坐标，同时触控层与驱动IC的配合需要固件适配。中风险：原有结构兼容性需验证，驱动稳定性存在一定风险。"
      });
      schemes.push({
        name: "方案B: 低成本触控改造",
        description: "仅更换触控屏，沿用原驱动IC（可能不支持多点触控）。",
        changes: [
          { material: "显示模块", attr: "触控", oldVal: "不支持", newVal: "支持(单点)" },
          { material: "液晶面板", attr: "面板类型", oldVal: "IPS", newVal: "IPS+触控层" }
        ],
        riskLevel: "高",
        riskAnalysis: "原驱动IC与触控层之间缺少专用信号通道，需通过软件模拟触控信号，可能导致延迟高、误触等问题。高风险：触控体验不佳，且可能引发系统不稳定。"
      });
      schemes.push({
        name: "方案C: 高端全贴合触控",
        description: "更换为全贴合触控屏，升级驱动IC并增加触控协处理器。",
        changes: [
          { material: "显示模块", attr: "触控", oldVal: "不支持", newVal: "支持(10点)" },
          { material: "液晶面板", attr: "面板类型", oldVal: "IPS", newVal: "全贴合IPS" },
          { material: "显示驱动IC", attr: "型号", oldVal: "TD4302", newVal: "TD4302-Pro" }
        ],
        riskLevel: "低",
        riskAnalysis: "新增触控协处理器与主板之间建立独立I2C总线，信号完整性和驱动经过充分验证。低风险：技术成熟，但需额外成本。"
      });
    }
    // 显示效果提升
    else if (lowerReq.includes("显示效果") || lowerReq.includes("分辨率") || lowerReq.includes("高清")) {
      schemes.push({
        name: "方案A: 2K高分屏升级",
        description: "更换为2K分辨率面板，升级驱动IC以支持更高带宽。",
        changes: [
          { material: "液晶面板", attr: "分辨率", oldVal: "1920x1080", newVal: "2560x1440" },
          { material: "显示驱动IC", attr: "最大分辨率", oldVal: "1920x1080", newVal: "2560x1440" },
          { material: "显示驱动IC", attr: "型号", oldVal: "TD4302", newVal: "TD4302-2K" }
        ],
        riskLevel: "中",
        riskAnalysis: "显示模块与主板之间的eDP信号链路需升级带宽，可能涉及排线更换。中风险：带宽提升后信号完整性需测试，可能存在兼容性问题。"
      });
      schemes.push({
        name: "方案B: OLED高对比度屏",
        description: "更换为OLED面板，色彩和对比度大幅提升。",
        changes: [
          { material: "液晶面板", attr: "面板类型", oldVal: "IPS", newVal: "OLED" },
          { material: "显示驱动IC", attr: "型号", oldVal: "TD4302", newVal: "OLED专用IC" },
          { material: "显示模块", attr: "亮度", oldVal: "250 cd/m²", newVal: "400 cd/m²" }
        ],
        riskLevel: "高",
        riskAnalysis: "OLED需要更高的供电电流和新的供电管理电路，主板需增加OLED驱动电源模块。高风险：供电架构变更可能影响整机散热和电池续航。"
      });
    }
    // 内存升级
    else if (lowerReq.includes("内存") || lowerReq.includes("ram")) {
      schemes.push({
        name: "方案A: 内存容量翻倍",
        description: "将内存从8GB升级至16GB，同型号DDR4。",
        changes: [
          { material: "内存", attr: "容量", oldVal: "8GB", newVal: "16GB" },
          { material: "内存", attr: "类型", oldVal: "DDR4", newVal: "DDR4" }
        ],
        riskLevel: "低",
        riskAnalysis: "仅替换内存颗粒，主板支持16GB容量，兼容性已验证。低风险：直接替换物料即可。"
      });
      schemes.push({
        name: "方案B: 升级至DDR5内存",
        description: "更换支持DDR5的新内存，性能大幅提升。",
        changes: [
          { material: "内存", attr: "容量", oldVal: "8GB", newVal: "16GB" },
          { material: "内存", attr: "类型", oldVal: "DDR4", newVal: "DDR5" },
          { material: "内存", attr: "频率", oldVal: "3200MHz", newVal: "4800MHz" }
        ],
        riskLevel: "高",
        riskAnalysis: "DDR5内存与主板之间需新增PMIC供电电路，且主板需重新设计内存控制器匹配。高风险：硬件改动大，需改版主板。"
      });
    }
    // 增强续航
    else if (lowerReq.includes("续航") || lowerReq.includes("电池")) {
      schemes.push({
        name: "方案A: 加大电池容量",
        description: "更换高密度电芯，容量提升至56Wh。",
        changes: [
          { material: "电池模组", attr: "容量", oldVal: "42Wh", newVal: "56Wh" },
          { material: "电池模组", attr: "续航", oldVal: "6小时", newVal: "8小时" }
        ],
        riskLevel: "中",
        riskAnalysis: "电池与主板之间充电管理IC需适配更高容量，可能调整充电曲线。中风险：需验证充电安全性和电池循环寿命。"
      });
      schemes.push({
        name: "方案B: 快充技术升级",
        description: "更换充电器和电池，支持65W快充。",
        changes: [
          { material: "充电器", attr: "功率", oldVal: "65W", newVal: "65W（快充协议）" },
          { material: "电池模组", attr: "容量", oldVal: "42Wh", newVal: "42Wh" },
          { material: "传输线", attr: "类型", oldVal: "USB-C to C", newVal: "USB-C to C（支持100W）" }
        ],
        riskLevel: "高",
        riskAnalysis: "充电器与电池之间需新增快充协议通信（如PD），主板充电IC需支持快充。高风险：充电系统重新设计，可能影响整机热管理。"
      });
    }
    // 内置光驱
    else if (lowerReq.includes("光盘") || lowerReq.includes("光驱") || lowerReq.includes("dvd")) {
      schemes.push({
        name: "方案A: 内置超薄光驱",
        description: "在机身内增加光驱模块，需修改内部结构。",
        changes: [
          { material: "光驱", attr: "类型", oldVal: "无", newVal: "DVD-RW" },
          { material: "光驱", attr: "厚度", oldVal: "无", newVal: "9.5mm" }
        ],
        riskLevel: "高",
        riskAnalysis: "光驱与主板之间需新增SATA数据接口和供电线路，且机身结构需重新开模。高风险：结构改动大，影响整机厚度和散热。"
      });
      schemes.push({
        name: "方案B: 外置光驱配件",
        description: "不内置，提供外置USB光驱作为可选配件。",
        changes: [],
        riskLevel: "低",
        riskAnalysis: "无硬件变更，仅增加外设配件。低风险：不影响原产品设计。"
      });
    }
    // 快速充电（单独识别）
    else if (lowerReq.includes("快充") || lowerReq.includes("快速充电")) {
      schemes.push({
        name: "方案A: PD快充升级",
        description: "更换充电器和电池，支持PD 65W快充。",
        changes: [
          { material: "充电器", attr: "功率", oldVal: "65W", newVal: "65W PD" },
          { material: "电池模组", attr: "容量", oldVal: "42Wh", newVal: "42Wh" },
          { material: "传输线", attr: "类型", oldVal: "USB-C to C", newVal: "USB-C to C（PD协议）" }
        ],
        riskLevel: "高",
        riskAnalysis: "主板充电IC需支持PD协议，电池需支持高倍率充电。高风险：充电管理系统重新设计，热管理要求提高。"
      });
      schemes.push({
        name: "方案B: 保留原充电器，优化充电算法",
        description: "通过软件优化充电曲线，提升充电效率。",
        changes: [],
        riskLevel: "中",
        riskAnalysis: "无硬件变更，但需更新固件调整充电策略。中风险：可能影响电池寿命，需充分验证。"
      });
    }
    // 通用默认方案
    if (schemes.length === 0) {
      schemes.push({
        name: "通用优化方案",
        description: "根据您的需求进行综合性能优化（示例）。",
        changes: [],
        riskLevel: "中",
        riskAnalysis: "未明确具体变更点，建议进一步细化需求。"
      });
    }

    return schemes;
  };

  const handleGenerate = () => {
    if (!requirement.trim() || !currentProduct) return;
    
    setIsGenerating(true);
    
    // Simulate API call/processing time
    setTimeout(() => {
      const schemes = generateSchemes(requirement, currentProduct);
      setCurrentSchemes(schemes);
      
      const newHistoryItem: HistoryItem = {
        timestamp: new Date().toLocaleString(),
        requirement,
        product: currentProduct.name,
        schemes
      };
      
      setHistory([newHistoryItem, ...history].slice(0, 10));
      setIsGenerating(false);
    }, 800);
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case '高': return 'bg-red-100 text-red-700 border-red-200';
      case '中': return 'bg-amber-100 text-amber-700 border-amber-200';
      case '低': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case '高': return <AlertTriangle className="w-4 h-4 mr-1" />;
      case '中': return <Info className="w-4 h-4 mr-1" />;
      case '低': return <CheckCircle2 className="w-4 h-4 mr-1" />;
      default: return null;
    }
  };

  return (
    <div className="flex h-full bg-slate-50 rounded-xl overflow-hidden gap-6">
      {/* 左侧输入与历史 */}
      <div className="w-1/3 flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white">
          <h3 className="font-semibold text-slate-800 flex items-center text-lg mb-4">
            <Lightbulb className="w-5 h-5 mr-2 text-amber-500" />
            变更需求输入
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">目标产品</label>
              <select 
                value={currentProductId}
                onChange={(e) => setCurrentProductId(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm"
              >
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">体验变更需求</label>
              <textarea 
                value={requirement}
                onChange={(e) => setRequirement(e.target.value)}
                rows={4}
                placeholder="例如：屏幕调整成触屏 / 提高电脑显示效果 / 内置光盘读取装置 / 增强续航 / 提升内存容量 / 快速充电"
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all shadow-sm resize-none"
              />
            </div>
            
            <button 
              onClick={handleGenerate}
              disabled={!requirement.trim() || isGenerating}
              className="w-full flex items-center justify-center py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition-all shadow-sm"
            >
              {isGenerating ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  正在分析生成...
                </span>
              ) : (
                <span className="flex items-center">
                  <Send className="w-4 h-4 mr-2" /> 生成变更方案
                </span>
              )}
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-5 bg-slate-50/50">
          <h3 className="font-semibold text-slate-800 flex items-center mb-4 text-sm">
            <History className="w-4 h-4 mr-2 text-slate-500" />
            历史变更方案
          </h3>
          
          {history.length > 0 ? (
            <div className="space-y-3">
              {history.map((item, idx) => (
                <div 
                  key={idx}
                  onClick={() => {
                    setRequirement(item.requirement);
                    setCurrentSchemes(item.schemes);
                    const prod = products.find(p => p.name === item.product);
                    if (prod) setCurrentProductId(prod.id);
                  }}
                  className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm cursor-pointer hover:border-blue-300 hover:shadow transition-all"
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-medium text-slate-800 text-sm">{item.product}</span>
                    <span className="text-xs text-slate-400">{item.timestamp.split(' ')[1]}</span>
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-2 mb-2">"{item.requirement}"</p>
                  <div className="flex items-center text-xs text-blue-600 font-medium bg-blue-50 w-fit px-2 py-0.5 rounded">
                    生成 {item.schemes.length} 套方案
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400 text-sm border border-dashed border-slate-200 rounded-lg bg-white">
              暂无历史记录
            </div>
          )}
        </div>
      </div>

      {/* 右侧结果展示 */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-5 border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white">
          <h3 className="font-semibold text-slate-800 text-lg">
            {currentSchemes.length > 0 ? `生成方案及物料变更对比 (${currentSchemes.length}套)` : '生成方案及物料变更对比'}
          </h3>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
          {currentSchemes.length > 0 ? (
            <div className="space-y-6">
              {currentSchemes.map((scheme, idx) => (
                <div key={idx} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-lg font-bold text-slate-800">{scheme.name}</h4>
                      <span className={`flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${getRiskColor(scheme.riskLevel)}`}>
                        {getRiskIcon(scheme.riskLevel)}
                        风险等级：{scheme.riskLevel}
                      </span>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">{scheme.description}</p>
                  </div>
                  
                  <div className="p-5 bg-slate-50/50 border-b border-slate-100">
                    <h5 className="font-semibold text-slate-700 mb-2 text-sm flex items-center">
                      <AlertTriangle className="w-4 h-4 mr-1.5 text-slate-500" />
                      风险分析
                    </h5>
                    <p className="text-sm text-slate-600 leading-relaxed bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                      {scheme.riskAnalysis}
                    </p>
                  </div>
                  
                  <div className="p-5">
                    <h5 className="font-semibold text-slate-700 mb-3 text-sm flex items-center">
                      <Layers className="w-4 h-4 mr-1.5 text-slate-500" />
                      物料清单变更对比表
                    </h5>
                    
                    {scheme.changes && scheme.changes.length > 0 ? (
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                              <th className="px-4 py-2.5 font-medium text-slate-600">物料名称</th>
                              <th className="px-4 py-2.5 font-medium text-slate-600">属性</th>
                              <th className="px-4 py-2.5 font-medium text-slate-600">原参数</th>
                              <th className="px-4 py-2.5 font-medium text-slate-600">修改后参数</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {scheme.changes.map((change, cIdx) => (
                              <tr key={cIdx} className="bg-white hover:bg-slate-50 transition-colors">
                                <td className="px-4 py-2.5 font-medium text-slate-700">{change.material}</td>
                                <td className="px-4 py-2.5 text-slate-600">{change.attr}</td>
                                <td className="px-4 py-2.5 text-slate-500 line-through decoration-slate-300">{change.oldVal}</td>
                                <td className="px-4 py-2.5 text-blue-600 font-medium">{change.newVal}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-sm text-slate-500 italic bg-slate-50 p-3 rounded-lg border border-slate-100">
                        无物料属性变更（可能为外设或软件方案）
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <Lightbulb className="w-10 h-10 text-slate-300" />
              </div>
              <p className="text-lg font-medium text-slate-500 mb-2">等待输入变更需求...</p>
              <p className="text-sm text-center max-w-sm">
                在左侧输入您的体验式变更需求，系统将自动分析并生成可行的变更方案及风险评估。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
