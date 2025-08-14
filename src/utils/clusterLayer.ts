import { point_labels, pointStyle, pointLabelsLayout } from '../style/clusterStyles'
export function useClusterLayer(map: mapboxgl.Map) {
  const pointLayerStyle = pointStyle()
  const point_labels_layout = pointLabelsLayout()
  const point_labels_paint = point_labels
  //渲染数据
  // ====== 添加聚类图层的方法 ======
  function addLayer(sourceId: string, tmsSource: string, tmsLayerName: string) {
    map.addSource(`${sourceId}`, {
      'scheme': 'tms',
      'type': 'vector',
      'tiles': [`${tmsSource}`],
    })
    // 聚类圆圈
    map.addLayer({
      "id": `${tmsLayerName}`,
      'type': 'circle',
      'source': `${sourceId}`,
      "source-layer": `${tmsLayerName}`,
      "layout": {},
      'paint': pointLayerStyle,
    })
    // 移除旧的文字层再添加新的
    if (map.getLayer('point-labels')) map.removeLayer('point-labels')
    map.addLayer({
      id: 'point-labels',
      type: 'symbol',
      'source': `${sourceId}`, // 你的数据源 id
      "source-layer": `${tmsLayerName}`, // 瓦片中的图层名
      layout: point_labels_layout,
      paint: point_labels_paint,
      //'points_in_cluster'是要素属性中的字段，用于记录聚类中的点数
      filter: ['!=', ['get', 'points_in_cluster'], 1]//过滤属性值是1的
    });
  }
  function removeLayer(sourceId: string, tmsLayerName: string) {
    //移除原本存在的点文字图层
    map.removeLayer('point-labels')
    map.removeLayer(tmsLayerName)
    map.removeSource(sourceId)
  }

  return { addLayer, removeLayer }
}