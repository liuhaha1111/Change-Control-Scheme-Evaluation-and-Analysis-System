import { Product } from './types';

export const initialProducts: Product[] = [
  {
    id: "prod_1",
    name: "笔记本电脑 Pro",
    tree: {
      id: "root_1",
      name: "💻 笔记本电脑整机",
      price: 5999,
      quantity: 1,
      attributes: { "材质": "铝合金", "宽度(mm)": "310", "高度(mm)": "220", "颜色": "深空灰" },
      group: "module",
      children: [
        {
          id: "display",
          name: "🖥️ 显示模组总成",
          price: 1400,
          quantity: 1,
          attributes: { "型号": "CASE-01", "分辨率": "1920x1080", "触控": "不支持", "亮度": "250 cd/m²" },
          group: "module",
          children: [
            { id: "display_panel", name: "液晶面板", price: 950, quantity: 1, attributes: { "材质": "IPS", "尺寸": "14英寸", "分辨率": "1920x1080", "面板类型": "IPS" }, group: "component", children: [] },
            { id: "display_ic", name: "显示驱动IC", price: 200, quantity: 1, attributes: { "型号": "TD4302", "最大分辨率": "1920x1080" }, group: "component", children: [] }
          ]
        },
        {
          id: "audio",
          name: "🔊 声音模块",
          price: 200,
          quantity: 1,
          attributes: { "声道": "立体声", "功率": "2x2W" },
          group: "module",
          children: []
        },
        {
          id: "storage",
          name: "💾 存储模块",
          price: 480,
          quantity: 1,
          attributes: { "类型": "NVMe SSD", "容量": "512GB" },
          group: "module",
          children: []
        },
        {
          id: "battery",
          name: "⚡ 电池模组",
          price: 380,
          quantity: 1,
          attributes: { "材质": "锂聚合物", "容量": "42Wh", "续航": "6小时" },
          group: "module",
          children: []
        },
        {
          id: "motherboard",
          name: "主板",
          price: 1200,
          quantity: 1,
          attributes: { "芯片组": "Intel HM570" },
          group: "module",
          children: [
             { id: "cpu", name: "CPU", price: 1500, quantity: 1, attributes: { "型号": "i5-1240P" }, group: "component", children: [] },
             { id: "memory", name: "内存", price: 300, quantity: 1, attributes: { "容量": "8GB", "类型": "DDR4", "频率": "3200MHz" }, group: "component", children: [] },
             { id: "touchpad", name: "触摸板", price: 120, quantity: 1, attributes: { "接口": "I2C" }, group: "component", children: [] },
             { id: "keyboard", name: "键盘", price: 150, quantity: 1, attributes: { "接口": "USB" }, group: "component", children: [] },
             { id: "usb_port", name: "USB接口", price: 10, quantity: 2, attributes: { "类型": "USB 3.0" }, group: "interface", children: [] },
             { id: "hdmi_port", name: "HDMI接口", price: 15, quantity: 1, attributes: { "类型": "HDMI 2.0" }, group: "interface", children: [] }
          ]
        },
        { id: "charger", name: "充电器", price: 100, quantity: 1, attributes: { "功率": "65W", "接口": "USB-C" }, group: "component", children: [] },
        { id: "cable", name: "传输线", price: 50, quantity: 1, attributes: { "类型": "USB-C to C", "长度": "1.5m" }, group: "component", children: [] },
        { id: "optical", name: "光驱", price: 0, quantity: 0, attributes: { "类型": "无", "厚度": "无" }, group: "component", children: [] }
      ]
    },
    edges: [
      { id: "e1", from: "display", to: "motherboard", type: "assembly" },
      { id: "e2", from: "display", to: "motherboard", type: "electrical" },
      { id: "e3", from: "display_panel", to: "display", type: "assembly" },
      { id: "e4", from: "display_ic", to: "display", type: "assembly" },
      { id: "e5", from: "display_ic", to: "motherboard", type: "electrical" },
      { id: "e6", from: "cpu", to: "motherboard", type: "assembly" },
      { id: "e7", from: "memory", to: "motherboard", type: "assembly" },
      { id: "e8", from: "memory", to: "motherboard", type: "electrical" },
      { id: "e9", from: "storage", to: "motherboard", type: "data" },
      { id: "e10", from: "battery", to: "motherboard", type: "electrical" },
      { id: "e11", from: "charger", to: "battery", type: "electrical" },
      { id: "e12", from: "cable", to: "charger", type: "assembly" },
      { id: "e13", from: "audio", to: "motherboard", type: "electrical" },
      { id: "e14", from: "touchpad", to: "motherboard", type: "electrical" },
      { id: "e15", from: "keyboard", to: "motherboard", type: "data" },
      { id: "e16", from: "usb_port", to: "motherboard", type: "data" },
      { id: "e17", from: "hdmi_port", to: "motherboard", type: "electrical" }
    ]
  },
  {
    id: "prod_2",
    name: "轻薄办公本",
    tree: {
      id: "root_2",
      name: "💻 轻薄本整机",
      price: 3999,
      quantity: 1,
      attributes: { "材质": "镁合金", "宽度(mm)": "290", "高度(mm)": "200", "颜色": "银色" },
      group: "module",
      children: [
        {
          id: "t_display",
          name: "🖥️ 显示模组总成",
          price: 1100,
          quantity: 1,
          attributes: { "型号": "CASE-02", "分辨率": "1366x768", "触控": "不支持" },
          group: "module",
          children: [
            { id: "t_display_panel", name: "液晶面板", price: 700, quantity: 1, attributes: { "材质": "TN", "尺寸": "13.3英寸", "分辨率": "1366x768", "面板类型": "TN" }, group: "component", children: [] }
          ]
        },
        {
          id: "t_storage",
          name: "存储模块",
          price: 320,
          quantity: 1,
          attributes: { "类型": "SATA SSD", "容量": "256GB" },
          group: "module",
          children: []
        }
      ]
    },
    edges: [
      { id: "te1", from: "t_display", to: "root_2", type: "assembly" },
      { id: "te2", from: "t_storage", to: "root_2", type: "assembly" }
    ]
  }
];
