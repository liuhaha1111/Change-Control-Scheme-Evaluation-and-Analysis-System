import React, { useState } from 'react';
import { BOMManager } from './components/BOMManager';
import { NetworkModeler } from './components/NetworkModeler';
import { SchemeGenerator } from './components/SchemeGenerator';
import { initialProducts } from './data';
import { Product } from './types';
import { Layers, Network, Lightbulb } from 'lucide-react';

export default function App() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [activeTab, setActiveTab] = useState<'bom' | 'network' | 'scheme'>('bom');

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900">
      <header className="bg-gradient-to-r from-slate-900 to-slate-800 text-white px-6 py-4 shadow-md flex items-center justify-between z-10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">变更控制方案评估分析系统</h1>
          <p className="text-slate-300 text-sm mt-1">
            {activeTab === 'bom' && '多产品切换 | 物料分级 | 结构化属性'}
            {activeTab === 'network' && '选择产品及模块 | 点击节点查看详情 | 添加/删除关系'}
            {activeTab === 'scheme' && '输入自然语言需求 | 基于关系网络推导变更 | 风险等级评估'}
          </p>
        </div>
        <div className="flex space-x-2 bg-slate-800/50 p-1 rounded-lg border border-slate-700">
          <button
            onClick={() => setActiveTab('bom')}
            className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'bom' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-700'}`}
          >
            <Layers className="w-4 h-4 mr-2" />
            产品设计信息管理
          </button>
          <button
            onClick={() => setActiveTab('network')}
            className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'network' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-700'}`}
          >
            <Network className="w-4 h-4 mr-2" />
            产品多维关联建模
          </button>
          <button
            onClick={() => setActiveTab('scheme')}
            className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'scheme' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:text-white hover:bg-slate-700'}`}
          >
            <Lightbulb className="w-4 h-4 mr-2" />
            产品变更方案生成与评估
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 overflow-hidden flex flex-col">
        {activeTab === 'bom' && <BOMManager products={products} setProducts={setProducts} />}
        {activeTab === 'network' && <NetworkModeler products={products} setProducts={setProducts} />}
        {activeTab === 'scheme' && <SchemeGenerator products={products} />}
      </main>
    </div>
  );
}
