export const point_labels = {
  'text-color': '#fff',
  'text-halo-color': 'black',     // 白色描边增强可读性
  'text-halo-width': 0.6,
  // "text-emissive-strength":1 //文字会像“自带光源”一样，不受环境光照影响，看起来更亮。
}
export function pointStyle(points_in_cluster = 'points_in_cluster', category = 'first_line') {
  return {
    'circle-radius': [
      'case',
      ['boolean', ['feature-state', 'hover'], false],
      30, // hover时半径
      // 8  // 默认半径
      ['interpolate',
        ['linear'],
        ['get', points_in_cluster], // 取属性point_count
        1, 10,
        20, 40,
        50, 70
        // 1, 8,      // 点数为1时半径10
        // 4, 16,     // 点数为10时半径20
        // 10, 25      // 点数为50时半径30
      ],
    ],
    'circle-color': [
      'match',
      ['get', category],
      'Green', ['interpolate', ['linear'], ['get', points_in_cluster],
        1, 'rgba(0, 150, 100, 0.85)',   // 亮绿
        50, 'rgba(0, 90, 60, 0.7)'     // 深绿
      ],
      'Orange', ['interpolate', ['linear'], ['get', points_in_cluster],
        1, 'rgba(255, 140, 60, 0.85)',  // 亮橙
        50, 'rgba(200, 100, 40, 0.7)'  // 深橙
      ],
      'Silver', ['interpolate', ['linear'], ['get', points_in_cluster],
        1, 'rgba(200, 200, 200, 0.85)', // 亮银
        50, 'rgba(150, 150, 150, 0.7)' // 深银
      ],
      'Blue', ['interpolate', ['linear'], ['get', points_in_cluster],
        1, 'rgba(100, 180, 255, 0.85)', // 亮蓝
        50, 'rgba(0, 80, 150, 0.7)'    // 深蓝
      ],
      'Yellow', ['interpolate', ['linear'], ['get', points_in_cluster],
        1, 'rgba(255, 210, 80, 0.85)',  // 亮黄
        50, 'rgba(180, 150, 0, 0.7)'   // 暗黄
      ],
      'Red', ['interpolate', ['linear'], ['get', points_in_cluster],
        1, 'rgba(255, 80, 100, 0.85)',  // 亮红
        50, 'rgba(150, 0, 30, 0.7)'    // 深红
      ],
      ['interpolate', ['linear'], ['get', points_in_cluster],
        1, 'rgba(160, 160, 160, 0.85)',           // 默认亮灰
        50, 'rgba(100, 100, 100, 0.7)'           // 默认深灰
      ]
    ],
    'circle-stroke-color': 'rgba(255, 255, 255, 0.2)',
    'circle-stroke-width': 1,
    'circle-blur': [
      'case',
      ['boolean', ['feature-state', 'hover'], false],
      0.6, // hover时模糊
      0.0  // 默认无模糊
    ],
    'circle-opacity': 1,
  }
}

export function pointLabelsLayout(points_in_cluster = 'points_in_cluster') {
  return {
    'text-field': ['get', points_in_cluster], // 直接显示 name 字段
    'text-size': 16,
    'text-anchor': 'center',       // 文字在圆圈中心
    'text-offset': [0, 0],         // 文字偏移
    'text-allow-overlap': true,     // 允许重叠（避免被隐藏）
    "text-font": ["literal", ["Times New Roman", "Arial Unicode MS Regular"]]
  }
}