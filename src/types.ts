export interface ProductNode {
  id: string;
  name: string;
  price: number;
  quantity: number;
  attributes: Record<string, string>;
  group: string;
  children: ProductNode[];
}

export interface ProductEdge {
  id: string;
  from: string;
  to: string;
  type: 'assembly' | 'electrical' | 'data';
}

export interface Product {
  id: string;
  name: string;
  tree: ProductNode;
  edges: ProductEdge[];
}
