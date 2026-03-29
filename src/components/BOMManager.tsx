import React, { useState } from 'react';
import { Product, ProductNode } from '../types';
import { Plus, Trash2, Edit2, ChevronRight, ChevronDown, Save, Folder, FileText, Settings, Layers } from 'lucide-react';

interface BOMManagerProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

export function BOMManager({ products, setProducts }: BOMManagerProps) {
  const [currentProductId, setCurrentProductId] = useState<string>(products[0]?.id || '');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set([products[0]?.tree.id]));

  const currentProduct = products.find(p => p.id === currentProductId);
  
  const findNode = (root: ProductNode, id: string): ProductNode | null => {
    if (root.id === id) return root;
    for (const child of root.children) {
      const found = findNode(child, id);
      if (found) return found;
    }
    return null;
  };

  const selectedNode = currentProduct && selectedNodeId ? findNode(currentProduct.tree, selectedNodeId) : null;

  const handleAddProduct = () => {
    const name = prompt("请输入新产品名称", "新产品");
    if (!name) return;
    const newId = "prod_" + Date.now();
    const newProduct: Product = {
      id: newId,
      name,
      tree: {
        id: "root_" + Date.now(),
        name: `💻 ${name} 整机`,
        price: 0,
        quantity: 1,
        attributes: {},
        group: "module",
        children: []
      },
      edges: []
    };
    setProducts([...products, newProduct]);
    setCurrentProductId(newId);
    setSelectedNodeId(null);
  };

  const handleDeleteProduct = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (products.length === 1) {
      alert("至少保留一个产品");
      return;
    }
    if (confirm("删除产品会丢失所有数据，确定？")) {
      const newProducts = products.filter(p => p.id !== id);
      setProducts(newProducts);
      if (currentProductId === id) {
        setCurrentProductId(newProducts[0].id);
        setSelectedNodeId(null);
      }
    }
  };

  const handleEditProduct = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const product = products.find(p => p.id === id);
    if (!product) return;
    const newName = prompt("输入新产品名称", product.name);
    if (newName) {
      setProducts(products.map(p => p.id === id ? { ...p, name: newName } : p));
    }
  };

  const handleAddChild = (parentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentProduct) return;
    
    const newChild: ProductNode = {
      id: "node_" + Date.now(),
      name: "新部件",
      price: 0,
      quantity: 1,
      attributes: {},
      group: "component",
      children: []
    };

    const updateTree = (node: ProductNode): ProductNode => {
      if (node.id === parentId) {
        return { ...node, children: [...node.children, newChild] };
      }
      return { ...node, children: node.children.map(updateTree) };
    };

    setProducts(products.map(p => p.id === currentProductId ? { ...p, tree: updateTree(p.tree) } : p));
    setExpandedNodes(new Set(expandedNodes).add(parentId));
    setSelectedNodeId(newChild.id);
  };

  const handleDeleteNode = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentProduct) return;
    if (nodeId === currentProduct.tree.id) {
      alert("不能删除整机");
      return;
    }

    const updateTree = (node: ProductNode): ProductNode => {
      return {
        ...node,
        children: node.children.filter(c => c.id !== nodeId).map(updateTree)
      };
    };

    setProducts(products.map(p => p.id === currentProductId ? { ...p, tree: updateTree(p.tree) } : p));
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(null);
    }
  };

  const toggleExpand = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const renderTree = (node: ProductNode) => {
    const isExpanded = expandedNodes.has(node.id);
    const isSelected = selectedNodeId === node.id;
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node.id} className="ml-4">
        <div 
          className={`flex items-center justify-between py-2 px-3 my-1 rounded-lg border cursor-pointer transition-colors ${isSelected ? 'bg-blue-50 border-blue-300' : 'bg-white border-slate-200 hover:bg-slate-50'}`}
          onClick={() => setSelectedNodeId(node.id)}
        >
          <div className="flex items-center space-x-2 overflow-hidden">
            <button 
              onClick={(e) => hasChildren && toggleExpand(node.id, e)} 
              className={`p-0.5 rounded-md hover:bg-slate-200 ${!hasChildren && 'invisible'}`}
            >
              {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
            </button>
            {hasChildren ? <Folder className="w-4 h-4 text-blue-500 flex-shrink-0" /> : <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />}
            <span className="font-medium text-slate-700 truncate">{node.name}</span>
            <span className="text-xs text-slate-400 ml-2 flex-shrink-0">💰 {node.price}元 x{node.quantity}</span>
          </div>
          <div className="flex items-center space-x-1 flex-shrink-0">
            <button onClick={(e) => handleAddChild(node.id, e)} className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="添加子部件">
              <Plus className="w-4 h-4" />
            </button>
            {node.id !== currentProduct?.tree.id && (
              <button onClick={(e) => handleDeleteNode(node.id, e)} className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded" title="删除部件">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
        {isExpanded && hasChildren && (
          <div className="border-l border-slate-200 ml-3 pl-1">
            {node.children.map(renderTree)}
          </div>
        )}
      </div>
    );
  };

  const handleUpdateNode = (updates: Partial<ProductNode>) => {
    if (!currentProduct || !selectedNodeId) return;

    const updateTree = (node: ProductNode): ProductNode => {
      if (node.id === selectedNodeId) {
        return { ...node, ...updates };
      }
      return { ...node, children: node.children.map(updateTree) };
    };

    setProducts(products.map(p => p.id === currentProductId ? { ...p, tree: updateTree(p.tree) } : p));
  };

  const handleAddAttribute = () => {
    if (!selectedNode) return;
    const newKey = prompt("请输入属性名");
    if (newKey && !selectedNode.attributes[newKey]) {
      handleUpdateNode({ attributes: { ...selectedNode.attributes, [newKey]: "" } });
    }
  };

  const handleRemoveAttribute = (key: string) => {
    if (!selectedNode) return;
    const newAttrs = { ...selectedNode.attributes };
    delete newAttrs[key];
    handleUpdateNode({ attributes: newAttrs });
  };

  const handleAttributeChange = (key: string, value: string) => {
    if (!selectedNode) return;
    handleUpdateNode({ attributes: { ...selectedNode.attributes, [key]: value } });
  };

  return (
    <div className="flex h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* 左侧产品栏 */}
      <div className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800 flex items-center">
            <Folder className="w-4 h-4 mr-2 text-blue-600" />
            产品列表
          </h3>
          <button 
            onClick={handleAddProduct}
            className="mt-3 w-full flex items-center justify-center py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4 mr-1" /> 新建产品
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {products.map(prod => (
            <div 
              key={prod.id}
              onClick={() => { setCurrentProductId(prod.id); setSelectedNodeId(null); }}
              className={`flex items-center justify-between p-3 rounded-lg cursor-pointer border transition-colors ${prod.id === currentProductId ? 'bg-blue-50 border-blue-200 shadow-sm' : 'bg-white border-slate-200 hover:border-blue-300'}`}
            >
              <span className="font-medium text-slate-700 truncate pr-2">{prod.name}</span>
              <div className="flex space-x-1 flex-shrink-0">
                <button onClick={(e) => handleEditProduct(prod.id, e)} className="p-1 text-slate-400 hover:text-blue-600 rounded">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={(e) => handleDeleteProduct(prod.id, e)} className="p-1 text-slate-400 hover:text-red-600 rounded">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 物料树区域 */}
      <div className="flex-1 flex flex-col border-r border-slate-200 bg-slate-50/50">
        <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-white">
          <h3 className="font-semibold text-slate-800 flex items-center">
            <Layers className="w-4 h-4 mr-2 text-blue-600" />
            产品结构树
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {currentProduct && renderTree(currentProduct.tree)}
        </div>
      </div>

      {/* 详情编辑区域 */}
      <div className="w-96 flex flex-col bg-white">
        <div className="p-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800 flex items-center">
            <Settings className="w-4 h-4 mr-2 text-blue-600" />
            节点详情
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {selectedNode ? (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">名称</label>
                <input 
                  type="text" 
                  value={selectedNode.name}
                  onChange={(e) => handleUpdateNode({ name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
              </div>
              <div className="flex space-x-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-700 mb-1">价格 (元)</label>
                  <input 
                    type="number" 
                    value={selectedNode.price}
                    onChange={(e) => handleUpdateNode({ price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-700 mb-1">数量</label>
                  <input 
                    type="number" 
                    value={selectedNode.quantity}
                    onChange={(e) => handleUpdateNode({ quantity: parseInt(e.target.value) || 1 })}
                    min="1"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-slate-700">结构化属性</label>
                  <button 
                    onClick={handleAddAttribute}
                    className="text-xs flex items-center text-blue-600 hover:text-blue-700 font-medium bg-blue-50 px-2 py-1 rounded"
                  >
                    <Plus className="w-3 h-3 mr-1" /> 添加属性
                  </button>
                </div>
                
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 font-medium text-slate-600 w-2/5">属性名</th>
                        <th className="px-3 py-2 font-medium text-slate-600 w-2/5">属性值</th>
                        <th className="px-3 py-2 font-medium text-slate-600 w-1/5 text-center">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {Object.entries(selectedNode.attributes).map(([key, value]) => (
                        <tr key={key} className="bg-white">
                          <td className="px-3 py-2">
                            <input 
                              type="text" 
                              value={key}
                              readOnly
                              className="w-full bg-transparent outline-none text-slate-700 font-medium"
                            />
                          </td>
                          <td className="px-3 py-2">
                            <input 
                              type="text" 
                              value={value}
                              onChange={(e) => handleAttributeChange(key, e.target.value)}
                              className="w-full bg-transparent outline-none text-slate-700 border-b border-transparent focus:border-blue-400"
                              placeholder="输入值..."
                            />
                          </td>
                          <td className="px-3 py-2 text-center">
                            <button 
                              onClick={() => handleRemoveAttribute(key)}
                              className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4 mx-auto" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {Object.keys(selectedNode.attributes).length === 0 && (
                        <tr>
                          <td colSpan={3} className="px-3 py-6 text-center text-slate-400 text-sm">
                            暂无属性，点击右上角添加
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <Settings className="w-12 h-12 mb-3 text-slate-200" />
              <p>请从左侧选择物料节点查看详情</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
