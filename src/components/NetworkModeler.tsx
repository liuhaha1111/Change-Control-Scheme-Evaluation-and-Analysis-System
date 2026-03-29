import React, { useEffect, useRef, useState } from 'react';
import { Network } from 'vis-network';
import { Product, ProductNode, ProductEdge } from '../types';
import { RefreshCw, Trash2, Plus, Info, Network as NetworkIcon } from 'lucide-react';

interface NetworkModelerProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

export function NetworkModeler({ products, setProducts }: NetworkModelerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<Network | null>(null);
  
  const [currentProductId, setCurrentProductId] = useState<string>(products[0]?.id || '');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  
  const [targetNodeId, setTargetNodeId] = useState<string>('');
  const [relationType, setRelationType] = useState<ProductEdge['type']>('assembly');

  const currentProduct = products.find(p => p.id === currentProductId);

  // Flatten tree to get all nodes
  const getFlatNodes = (node: ProductNode): ProductNode[] => {
    let nodes = [node];
    for (const child of node.children) {
      nodes = nodes.concat(getFlatNodes(child));
    }
    return nodes;
  };

  const allNodes = currentProduct ? getFlatNodes(currentProduct.tree) : [];
  const selectedNode = allNodes.find(n => n.id === selectedNodeId);

  const getEdgeStyle = (type: string) => {
    if (type === "assembly") return { color: "#2b7a4b", dashes: false, label: "装配" };
    if (type === "electrical") return { color: "#d9534f", dashes: true, label: "电信号" };
    return { color: "#3b6ea0", dashes: false, label: "数据接口" };
  };

  const filterNetworkByModule = (moduleId: string, nodes: ProductNode[], edges: ProductEdge[]) => {
    if (!moduleId) return { nodes, edges };
    
    const connectedNodeIds = new Set([moduleId]);
    edges.forEach(edge => {
      if (edge.from === moduleId) connectedNodeIds.add(edge.to);
      if (edge.to === moduleId) connectedNodeIds.add(edge.from);
    });
    
    const filteredNodes = nodes.filter(n => connectedNodeIds.has(n.id));
    const filteredEdges = edges.filter(e => connectedNodeIds.has(e.from) && connectedNodeIds.has(e.to));
    return { nodes: filteredNodes, edges: filteredEdges };
  };

  useEffect(() => {
    if (!containerRef.current || !currentProduct) return;

    const { nodes: filteredNodes, edges: filteredEdges } = filterNetworkByModule(
      selectedModuleId, 
      allNodes, 
      currentProduct.edges
    );

    const visNodes = filteredNodes.map(n => ({
      id: n.id,
      label: n.name,
      group: n.group || 'component',
      shape: "box",
      margin: { top: 10, right: 10, bottom: 10, left: 10 },
      font: { size: 14 }
    }));

    const visEdges = filteredEdges.map(e => {
      const style = getEdgeStyle(e.type);
      return {
        id: e.id,
        from: e.from,
        to: e.to,
        label: style.label,
        color: style.color,
        dashes: style.dashes,
        arrows: "to",
        width: 2,
        font: { align: "middle", size: 11 }
      };
    });

    const data = { nodes: visNodes, edges: visEdges };
    const options = {
      nodes: { shape: "box", margin: { top: 10, right: 10, bottom: 10, left: 10 } },
      edges: { smooth: { enabled: true, type: "cubicBezier", roundness: 0.5 } },
      physics: { enabled: true, stabilization: true },
      interaction: { hover: true, tooltipDelay: 200 }
    };

    if (networkRef.current) {
      networkRef.current.destroy();
    }

    networkRef.current = new Network(containerRef.current, data, options);
    
    networkRef.current.on("click", function(params) {
      if (params.nodes.length > 0) {
        setSelectedNodeId(params.nodes[0] as string);
      } else {
        setSelectedNodeId(null);
      }
    });

    return () => {
      if (networkRef.current) {
        networkRef.current.destroy();
      }
    };
  }, [currentProductId, selectedModuleId, currentProduct?.edges, allNodes.length]);

  const handleAddRelation = () => {
    if (!currentProduct || !selectedNodeId || !targetNodeId) return;
    
    if (selectedNodeId === targetNodeId) {
      alert("不能添加自身关系");
      return;
    }

    const existing = currentProduct.edges.find(
      e => e.from === selectedNodeId && e.to === targetNodeId && e.type === relationType
    );
    
    if (existing) {
      alert("该关系已存在");
      return;
    }

    const newEdge: ProductEdge = {
      id: `${selectedNodeId}_${targetNodeId}_${relationType}_${Date.now()}`,
      from: selectedNodeId,
      to: targetNodeId,
      type: relationType
    };

    setProducts(products.map(p => 
      p.id === currentProductId ? { ...p, edges: [...p.edges, newEdge] } : p
    ));
    setTargetNodeId('');
  };

  const handleDeleteRelation = (edgeId: string) => {
    if (!currentProduct) return;
    setProducts(products.map(p => 
      p.id === currentProductId ? { ...p, edges: p.edges.filter(e => e.id !== edgeId) } : p
    ));
  };

  const relatedEdges = currentProduct ? currentProduct.edges.filter(e => e.from === selectedNodeId || e.to === selectedNodeId) : [];

  return (
    <div className="flex h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* 左侧筛选栏 */}
      <div className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col p-4">
        <h3 className="font-semibold text-slate-800 mb-2">📱 选择产品</h3>
        <select 
          value={currentProductId}
          onChange={(e) => { setCurrentProductId(e.target.value); setSelectedNodeId(null); setSelectedModuleId(''); }}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mb-4 bg-white"
        >
          {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>

        <h3 className="font-semibold text-slate-800 mb-2">🧩 选择模块（展示关联子网）</h3>
        <select 
          value={selectedModuleId}
          onChange={(e) => setSelectedModuleId(e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mb-4 bg-white"
        >
          <option value="">-- 显示全部网络 --</option>
          {allNodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
        </select>

        <button 
          onClick={() => {
            if (networkRef.current) {
              networkRef.current.fit();
            }
          }}
          className="w-full flex items-center justify-center py-2 px-4 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-medium transition-colors mb-6 shadow-sm"
        >
          <RefreshCw className="w-4 h-4 mr-2" /> 居中网络图
        </button>

        <div className="mt-auto">
          <h4 className="text-sm font-medium text-slate-500 mb-3">图例说明</h4>
          <div className="space-y-2 text-sm text-slate-600">
            <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-[#2b7a4b] mr-2"></span> 装配关系</div>
            <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-[#d9534f] mr-2"></span> 电信号流</div>
            <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-[#3b6ea0] mr-2"></span> 数据接口</div>
          </div>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100 text-xs text-blue-700 flex items-start">
            <Info className="w-4 h-4 mr-1.5 flex-shrink-0 mt-0.5" />
            <span>提示：点击节点查看详情，可添加/删除关系。</span>
          </div>
        </div>
      </div>

      {/* 中间图谱区域 */}
      <div className="flex-1 border-r border-slate-200 relative bg-slate-50/30">
        <div ref={containerRef} className="w-full h-full" />
      </div>

      {/* 右侧节点详情与关系管理 */}
      <div className="w-80 bg-slate-50 flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-white">
          <h3 className="font-semibold text-slate-800">节点详情与关系</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {selectedNode ? (
            <div className="space-y-6">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <h4 className="font-medium text-slate-800 mb-3 flex items-center border-b border-slate-100 pb-2">
                  <span className="w-1.5 h-4 bg-blue-500 rounded-full mr-2"></span>
                  基本信息
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">名称:</span> <span className="font-medium text-slate-700">{selectedNode.name}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">类型:</span> <span className="font-medium text-slate-700">{selectedNode.group || '通用'}</span></div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-slate-800 mb-3 flex items-center">
                  <span className="w-1.5 h-4 bg-indigo-500 rounded-full mr-2"></span>
                  关联关系 ({relatedEdges.length})
                </h4>
                
                {relatedEdges.length > 0 ? (
                  <div className="space-y-2">
                    {relatedEdges.map(edge => {
                      const isSource = edge.from === selectedNode.id;
                      const otherNodeId = isSource ? edge.to : edge.from;
                      const otherNode = allNodes.find(n => n.id === otherNodeId);
                      const otherName = otherNode ? otherNode.name : otherNodeId;
                      const direction = isSource ? '→' : '←';
                      const style = getEdgeStyle(edge.type);
                      
                      return (
                        <div key={edge.id} className="bg-white p-3 rounded-lg border border-slate-200 flex justify-between items-center shadow-sm">
                          <div className="flex items-center text-sm">
                            <span className="w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: style.color }}></span>
                            <span className="truncate max-w-[160px]" title={`${selectedNode.name} ${direction} ${otherName}`}>
                              {direction} {otherName} <span className="text-slate-400 text-xs">({style.label})</span>
                            </span>
                          </div>
                          <button 
                            onClick={() => handleDeleteRelation(edge.id)}
                            className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-red-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-4 text-sm text-slate-400 bg-white rounded-lg border border-slate-200 border-dashed">
                    暂无关联关系
                  </div>
                )}
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <h4 className="font-medium text-slate-800 mb-3 flex items-center">
                  <Plus className="w-4 h-4 mr-1 text-blue-600" />
                  添加新关系
                </h4>
                <div className="space-y-3">
                  <select 
                    value={targetNodeId}
                    onChange={(e) => setTargetNodeId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">-- 选择目标节点 --</option>
                    {allNodes.filter(n => n.id !== selectedNode.id).map(n => (
                      <option key={n.id} value={n.id}>{n.name}</option>
                    ))}
                  </select>
                  <select 
                    value={relationType}
                    onChange={(e) => setRelationType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="assembly">装配关系</option>
                    <option value="electrical">电信号流</option>
                    <option value="data">数据接口</option>
                  </select>
                  <button 
                    onClick={handleAddRelation}
                    disabled={!targetNodeId}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    添加关系
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <NetworkIcon className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-center">点击左侧图谱中的节点<br/>查看详情并管理关系</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
